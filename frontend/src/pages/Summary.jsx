import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { extractDocuments, summarizeDocument } from '../services/api'
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
} from 'docx'


function Summary() {
  const location = useLocation()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  // Lưu nội dung tài liệu gốc để chuyển sang trang Quiz
  const [documentText, setDocumentText] = useState('')
  const [selectedFiles, setSelectedFiles] = useState([])
  const [summaryLength, setSummaryLength] = useState('medium')
  const [loading, setLoading] = useState(false)
  const [summary, setSummary] = useState('')
  const [error, setError] = useState('')

  // Khôi phục bản tóm tắt khi chọn lịch sử từ Sidebar
  useEffect(() => {
    const historyItem = location.state?.historyItem

    if (historyItem?.summary) {
      setSummary(historyItem.summary)
      setSelectedFiles([])
      setError('')
    }
  }, [location.state])

  const handleFileChange = (event) => {
    const newFiles = Array.from(event.target.files || [])
    const allowedTypes = ['.pdf', '.docx', '.txt']

    const validFiles = []
    const errors = []

    newFiles.forEach((file) => {
      const extension = file.name
        .substring(file.name.lastIndexOf('.'))
        .toLowerCase()

      if (!allowedTypes.includes(extension)) {
        errors.push(`${file.name}: Định dạng không hỗ trợ`)
      } else if (file.size > 20 * 1024 * 1024) {
        errors.push(`${file.name}: Vượt quá 20MB`)
      } else {
        validFiles.push(file)
      }
    })

    setSelectedFiles((previousFiles) => {
      const combined = [...previousFiles]

      validFiles.forEach((file) => {
        const alreadyExists = combined.some(
          (item) =>
            item.name === file.name &&
            item.size === file.size &&
            item.lastModified === file.lastModified
        )

        if (!alreadyExists && combined.length < 10) {
          combined.push(file)
        }
      })

      if (combined.length < previousFiles.length + validFiles.length) {
        errors.push('Chỉ được tải tối đa 10 tài liệu.')
      }

      return combined
    })

    if (errors.length > 0) {
      alert(errors.join('\n'))
    }

    setSummary('')
    setError('')
    event.target.value = ''
  }

  const formatSize = (bytes) => {
    return bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  const removeFile = (index) => {
    setSelectedFiles((previousFiles) =>
      previousFiles.filter((_, i) => i !== index)
    )
    setSummary('')
    setError('')
  }

  const handleSummarize = async () => {
    if (selectedFiles.length === 0 || loading) return

    setLoading(true)
    setSummary('')
    setError('')

    try {
      // Bước 1: Đọc nội dung các tài liệu
      const documentData = await extractDocuments(selectedFiles)

      // Lưu nội dung gốc để sử dụng khi tạo trắc nghiệm
      setDocumentText(documentData.combined_text)
      // Bước 2: Gửi nội dung đến AI để tóm tắt
      const title =
        selectedFiles.length === 1
          ? selectedFiles[0].name
          : `${selectedFiles[0].name} và ${selectedFiles.length - 1} tài liệu khác`

      const fileNames = selectedFiles.map((file) => file.name)

      const result = await summarizeDocument(
        documentData.combined_text,
        summaryLength,
        title,
        fileNames
      )

      // Bước 3: Hiển thị kết quả
      setSummary(result.summary)
      window.dispatchEvent(new Event('studyai:summary-saved'))

    } catch (err) {
      setError(err.message || 'Đã xảy ra lỗi khi xử lý tài liệu.')
    } finally {
      setLoading(false)
    }
  }
  const handleDownloadWord = async () => {
    try {
      const document = new Document({
        sections: [
          {
            children: [
              new Paragraph({
                text: 'TÓM TẮT TÀI LIỆU - STUDYAI',
                heading: HeadingLevel.TITLE,
                spacing: { after: 300 },
              }),
              ...convertSummaryToWord(summary),
            ],
          },
        ],
      })

      const blob = await Packer.toBlob(document)
      const url = URL.createObjectURL(blob)

      const link = window.document.createElement('a')
      link.href = url
      link.download = 'StudyAI-TomTat.docx'
      link.click()

      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Lỗi xuất Word:', error)
      alert('Không thể xuất file Word. Vui lòng thử lại!')
    }
  }

  const options = [
    {
      value: 'short',
      title: 'Ngắn',
      description: 'Tập trung vào những ý chính.',
    },
    {
      value: 'medium',
      title: 'Vừa',
      description: 'Tóm tắt các nội dung trọng tâm.',
    },
    {
      value: 'long',
      title: 'Dài',
      description: 'Trình bày đầy đủ và chi tiết hơn.',
    },
  ]
  const handleGoToQuiz = () => {
    if (!documentText) {
      setError('Không tìm thấy nội dung tài liệu gốc. Vui lòng tải tài liệu mới.')
      return
    }

    navigate('/quiz', {
      state: { documentText }
    })
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Page heading */}
      <div>
        <p className="mb-2 text-sm font-semibold tracking-wide text-blue-600">
          TÀI LIỆU HỌC TẬP
        </p>

        <h2 className="text-3xl font-bold tracking-tight text-slate-800">
          Tóm tắt tài liệu
        </h2>

        <p className="mt-3 leading-7 text-slate-500">
          Tải lên một hoặc nhiều tài liệu để hệ thống tổng hợp
          thành nội dung tóm tắt phục vụ việc học tập.
        </p>
      </div>

      {/* Upload section */}
      <section>
        <div className="mb-4">
          <h3 className="font-semibold text-slate-800">
            01. Tài liệu nguồn
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Chọn tối đa 10 file PDF, DOCX hoặc TXT.
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current.click()}
          disabled={loading}
          className="w-full rounded-lg border border-dashed border-blue-300 bg-blue-50/40 px-5 py-9 text-center transition hover:border-blue-500 hover:bg-blue-50 disabled:cursor-not-allowed"
        >
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="25"
              height="25"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 16V4" />
              <path d="m7 9 5-5 5 5" />
              <path d="M20 16.5v2A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5v-2" />
            </svg>
          </div>

          <p className="font-semibold text-slate-700">
            Nhấn để chọn tài liệu
          </p>

          <p className="mt-2 text-sm text-slate-500">
            Có thể chọn nhiều file cùng lúc hoặc tải thêm sau đó.
          </p>

          <p className="mt-1 text-xs text-slate-400">
            PDF, DOCX, TXT · Tối đa 20MB mỗi file
          </p>
        </button>

        {/* Selected files */}
        {selectedFiles.length > 0 && (
          <div className="mt-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-700">
                Tài liệu đã chọn ({selectedFiles.length}/10)
              </p>

              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setSelectedFiles([])
                  setSummary('')
                  setError('')
                }}
                className="text-sm text-slate-500 hover:text-red-600 disabled:opacity-50"
              >
                Xóa tất cả
              </button>
            </div>

            <div className="space-y-2">
              {selectedFiles.map((file, index) => (
                <div
                  key={`${file.name}-${file.size}-${file.lastModified}`}
                  className="flex items-center justify-between gap-3 border-b border-slate-200 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="21"
                        height="21"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <path d="M14 2v6h6" />
                        <path d="M8 13h8M8 17h8" />
                      </svg>
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {file.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {formatSize(file.size)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => removeFile(index)}
                    className="shrink-0 text-sm text-slate-400 hover:text-red-600 disabled:opacity-50"
                  >
                    Xóa
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="border-t border-slate-200" />

      {/* Summary length */}
      <section>
        <div className="mb-4">
          <h3 className="font-semibold text-slate-800">
            02. Độ dài bản tóm tắt
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Chọn mức độ chi tiết mong muốn.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {options.map((option) => (
            <button
              type="button"
              key={option.value}
              disabled={loading}
              onClick={() => setSummaryLength(option.value)}
              className={`rounded-lg border p-4 text-left transition ${summaryLength === option.value
                ? 'border-blue-500 bg-blue-50'
                : 'border-slate-200 hover:border-blue-300'
                }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800">
                  {option.title}
                </span>

                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full border ${summaryLength === option.value
                    ? 'border-blue-600 bg-blue-600'
                    : 'border-slate-300'
                    }`}
                >
                  {summaryLength === option.value && (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                {option.description}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Action */}
      <div className="flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center">
        <p className="text-xs text-slate-400">
          {selectedFiles.length} tài liệu đã sẵn sàng.
        </p>

        <button
          type="button"
          disabled={selectedFiles.length === 0 || loading}
          onClick={handleSummarize}
          className="w-full rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 sm:w-auto"
        >
          {loading ? 'Đang đọc và tóm tắt...' : 'Tóm tắt tài liệu'}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Summary result */}
      {summary && (
        <section className="border-t border-slate-200 pt-6">
          <h3 className="mb-4 text-xl font-bold text-slate-800">
            03. Kết quả tóm tắt
          </h3>

          <div className="rounded-lg border border-slate-200 bg-white p-5 text-sm leading-7 text-slate-700">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => (
                  <h1 className="mb-4 mt-6 text-2xl font-bold text-slate-800">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="mb-3 mt-6 text-xl font-bold text-slate-800">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="mb-2 mt-5 text-lg font-semibold text-slate-800">
                    {children}
                  </h3>
                ),
                p: ({ children }) => (
                  <p className="mb-3 leading-7">{children}</p>
                ),
                ul: ({ children }) => (
                  <ul className="mb-4 list-disc space-y-1 pl-6">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="mb-4 list-decimal space-y-1 pl-6">
                    {children}
                  </ol>
                ),
                li: ({ children }) => (
                  <li className="pl-1">{children}</li>
                ),
                strong: ({ children }) => (
                  <strong className="font-bold text-slate-800">
                    {children}
                  </strong>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="my-4 border-l-4 border-blue-300 pl-4 text-slate-600">
                    {children}
                  </blockquote>
                ),
                table: ({ children }) => (
                  <div className="my-4 overflow-x-auto">
                    <table className="w-full border-collapse border border-slate-200 text-sm">
                      {children}
                    </table>
                  </div>
                ),
                th: ({ children }) => (
                  <th className="border border-slate-200 bg-blue-50 px-3 py-2 text-left font-semibold">
                    {children}
                  </th>
                ),
                td: ({ children }) => (
                  <td className="border border-slate-200 px-3 py-2">
                    {children}
                  </td>
                ),
                code: ({ children, className }) => (
                  <code className={`${className || ''} rounded bg-slate-100 px-1.5 py-0.5 font-mono text-blue-700`}>
                    {children}
                  </code>
                ),
                pre: ({ children }) => (
                  <pre className="my-4 overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm text-white">
                    {children}
                  </pre>
                ),
              }}
            >
              {summary}

            </ReactMarkdown>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownloadWord}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Tải xuống Word (.docx)
            </button>

            <button
              type="button"
              onClick={handleGoToQuiz}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Tạo trắc nghiệm
            </button>
          </div>
        </section>
      )}
    </div>
  )
}
// Chuyển nội dung Markdown thành các đoạn văn trong Word
function convertSummaryToWord(content) {
  const lines = content.split('\n')
  const paragraphs = []

  lines.forEach((line) => {
    const trimmed = line.trim()

    if (!trimmed || trimmed === '---') return

    // Tiêu đề Markdown
    if (trimmed.startsWith('#')) {
      const level = trimmed.match(/^#+/)[0].length
      const text = trimmed.replace(/^#+\s*/, '')

      paragraphs.push(
        new Paragraph({
          text,
          heading:
            level === 1
              ? HeadingLevel.HEADING_1
              : level === 2
                ? HeadingLevel.HEADING_2
                : HeadingLevel.HEADING_3,
          spacing: { before: 240, after: 120 },
        })
      )
      return
    }

    // Tiêu đề đánh số như 1. TỔNG QUAN hoặc 1.1. Định nghĩa
    const numberedHeading = trimmed.match(
      /^(\d+(?:\.\d+)*\.)\s+(.+)$/
    )

    if (
      numberedHeading &&
      !trimmed.includes('`') &&
      (
        numberedHeading[2] === numberedHeading[2].toUpperCase() ||
        numberedHeading[1].split('.').length > 2
      )
    ) {
      paragraphs.push(
        new Paragraph({
          text: trimmed,
          heading:
            numberedHeading[1].split('.').length > 2
              ? HeadingLevel.HEADING_2
              : HeadingLevel.HEADING_1,
          spacing: { before: 240, after: 120 },
        })
      )
      return
    }

    // Danh sách gạch đầu dòng
    if (/^[-*]\s+/.test(trimmed)) {
      const text = trimmed.replace(/^[-*]\s+/, '')

      paragraphs.push(
        new Paragraph({
          children: [new TextRun(text)],
          bullet: { level: 0 },
          spacing: { after: 80 },
        })
      )
      return
    }

    // Nội dung thông thường và chữ in đậm
    const parts = trimmed.split(/(\*\*.*?\*\*)/g)

    const runs = parts.filter(Boolean).map((part) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return new TextRun({
          text: part.slice(2, -2),
          bold: true,
        })
      }

      return new TextRun(part)
    })

    paragraphs.push(
      new Paragraph({
        children: runs,
        spacing: { after: 120 },
      })
    )
  })

  return paragraphs
}
export default Summary

import { useNavigate, useLocation } from 'react-router-dom'
import { useRef, useState } from 'react'
import { extractDocuments, generateQuiz } from '../services/api'

function Quiz() {
  const fileInputRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()

  // Nhận nội dung tài liệu từ trang Summary
  const documentText = location.state?.documentText || ''
  const isPreloaded = Boolean(documentText)
  const [selectedFiles, setSelectedFiles] = useState([])
  const [number, setNumber] = useState(10)
  const [difficulty, setDifficulty] = useState('medium')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [questions, setQuestions] = useState([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)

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
        const exists = combined.some(
          (item) =>
            item.name === file.name &&
            item.size === file.size &&
            item.lastModified === file.lastModified
        )

        if (!exists && combined.length < 10) {
          combined.push(file)
        } else if (!exists) {
          errors.push('Chỉ được tải tối đa 10 tài liệu.')
        }
      })

      return combined
    })

    if (errors.length > 0) alert(errors.join('\n'))

    setQuestions([])
    setError('')
    event.target.value = ''
  }

  const removeFile = (index) => {
    setSelectedFiles((files) => files.filter((_, i) => i !== index))
    setQuestions([])
    setError('')
  }

  const handleGenerateQuiz = async () => {
    if (loading) return

    setLoading(true)
    setError('')
    setQuestions([])

    try {
      // Ưu tiên dùng nội dung đã nhận từ trang Summary
      let text = documentText

      // Nếu vào Quiz trực tiếp thì mới đọc file tải lên
      if (!text && selectedFiles.length > 0) {
        const documentData = await extractDocuments(selectedFiles)
        text = documentData.combined_text
      }

      if (!text) {
        setError('Vui lòng chọn tài liệu để tạo câu hỏi.')
        return
      }

      const result = await generateQuiz(text, number, difficulty)

      setQuestions(result.questions)
      setCurrentQuestion(0)
      setAnswers({})
      setSubmitted(false)

    } catch (err) {
      setError(err.message || 'Không thể tạo đề ôn tập.')
    } finally {
      setLoading(false)
    }
  }
  const handleSelectAnswer = (option) => {
    if (submitted) return

    setAnswers((previous) => ({
      ...previous,
      [currentQuestion]: option,
    }))
  }

  const handleNextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((previous) => previous + 1)
    }
  }

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((previous) => previous - 1)
    }
  }
  const handleSubmit = () => {
    setSubmitted(true)

    const score = questions.reduce((total, question, index) => {
      return total + (answers[index] === question.answer ? 1 : 0)
    }, 0)

    navigate('/result', {
      state: {
        questions,
        answers,
        score,
      },
    })
  }

  const score = questions.reduce((total, question, index) => {
    return total + (answers[index] === question.answer ? 1 : 0)
  }, 0)
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <p className="mb-2 text-sm font-semibold tracking-wide text-blue-600">
          LUYỆN TẬP KIẾN THỨC
        </p>

        <h2 className="text-3xl font-bold tracking-tight text-slate-800">
          Ôn tập trắc nghiệm
        </h2>

        <p className="mt-3 leading-7 text-slate-500">
          Tải tài liệu học tập để StudyAI tạo câu hỏi giúp bạn
          ôn luyện và kiểm tra kiến thức.
        </p>
      </div>
      {!isPreloaded && (
        <section>
          <h3 className="mb-2 font-semibold text-slate-800">
            01. Tài liệu ôn tập
          </h3>

          <p className="mb-4 text-sm text-slate-500">
            Chọn tối đa 10 file PDF, DOCX hoặc TXT.
          </p>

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
            className="w-full rounded-lg border border-dashed border-blue-300 bg-blue-50/40 px-5 py-9 text-center transition hover:border-blue-500 hover:bg-blue-50 disabled:opacity-50"
          >
            <p className="font-semibold text-slate-700">
              Nhấn để chọn tài liệu
            </p>
            <p className="mt-2 text-sm text-slate-500">
              PDF, DOCX, TXT · Tối đa 20MB mỗi file
            </p>
          </button>

          {selectedFiles.length > 0 && (
            <div className="mt-5 space-y-2">
              {selectedFiles.map((file, index) => (
                <div
                  key={`${file.name}-${file.size}-${file.lastModified}`}
                  className="flex items-center justify-between border-b border-slate-200 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">
                      {file.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => removeFile(index)}
                    className="text-sm text-slate-400 hover:text-red-600"
                  >
                    Xóa
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <div className="border-t border-slate-200" />

      <section>
        <h3 className="mb-4 font-semibold text-slate-800">
          02. Cấu hình đề ôn tập
        </h3>

        <div className="mb-5">
          <p className="mb-3 text-sm font-medium text-slate-700">
            Số lượng câu hỏi
          </p>

          <div className="flex flex-wrap gap-3">
            {[5, 10, 15, 20].map((value) => (
              <button
                key={value}
                type="button"
                disabled={loading}
                onClick={() => setNumber(value)}
                className={`rounded-lg border px-5 py-2.5 text-sm font-medium transition ${number === value
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-slate-200 text-slate-600 hover:border-blue-300'
                  }`}
              >
                {value} câu
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm font-medium text-slate-700">
            Độ khó
          </p>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { value: 'easy', label: 'Dễ' },
              { value: 'medium', label: 'Trung bình' },
              { value: 'hard', label: 'Khó' },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                disabled={loading}
                onClick={() => setDifficulty(item.value)}
                className={`rounded-lg border p-4 text-left font-medium transition ${difficulty === item.value
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-slate-200 text-slate-700 hover:border-blue-300'
                  }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center">
        <p className="text-xs text-slate-400">
          {isPreloaded
            ? 'Đã nhận nội dung tài liệu từ trang Tóm tắt.'
            : `${selectedFiles.length} tài liệu đã sẵn sàng.`}
        </p>

        <button
          type="button"
          disabled={(!isPreloaded && selectedFiles.length === 0) || loading}
          onClick={handleGenerateQuiz}
          className="w-full rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 sm:w-auto"
        >
          {loading ? 'Đang tạo câu hỏi...' : 'Tạo đề ôn tập'}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {questions.length > 0 && (
        <section className="border-t border-slate-200 pt-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">
                BÀI ÔN TẬP
              </p>
              <h3 className="mt-1 text-xl font-bold text-slate-800">
                Câu {currentQuestion + 1} / {questions.length}
              </h3>
            </div>

            <p className="text-sm text-slate-500">
              Đã trả lời {Object.keys(answers).length}/{questions.length} câu
            </p>
          </div>

          <div className="mb-6 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{
                width: `${((currentQuestion + 1) / questions.length) * 100}%`,
              }}
            />
          </div>

          <div className="mb-5">
            <h4 className="text-lg font-semibold leading-8 text-slate-800">
              {questions[currentQuestion].question}
            </h4>
          </div>

          <div className="space-y-3">
            {Object.entries(questions[currentQuestion].options).map(
              ([option, content]) => (
                <button
                  key={option}
                  type="button"
                  disabled={submitted}
                  onClick={() => handleSelectAnswer(option)}
                  className={`flex w-full items-start gap-3 rounded-lg border p-4 text-left transition ${answers[currentQuestion] === option
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-slate-200 text-slate-700 hover:border-blue-300'
                    }`}
                >
                  <span className="font-bold">{option}.</span>
                  <span>{content}</span>
                </button>
              )
            )}
          </div>

          <div className="mt-7 flex items-center justify-between">
            <button
              type="button"
              onClick={handlePreviousQuestion}
              disabled={currentQuestion === 0}
              className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              Câu trước
            </button>

            {currentQuestion === questions.length - 1 ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitted || Object.keys(answers).length !== questions.length}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Nộp bài
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextQuestion}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Câu tiếp theo
              </button>
            )}
          </div>


          {submitted && (
            <div className="mt-8 border-t border-slate-200 pt-6">
              <h3 className="text-xl font-bold text-slate-800">
                Kết quả bài làm
              </h3>

              <p className="mt-3 text-lg text-blue-600">
                Số câu đúng: {score}/{questions.length}
              </p>

              <p className="mt-2 text-slate-600">
                Điểm số: {(score / questions.length * 10).toFixed(1)}/10
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export default Quiz


import { useNavigate } from 'react-router-dom'

function Home() {
  const navigate = useNavigate()

  const features = [
    {
      number: '01',
      title: 'Tóm tắt tài liệu',
      description:
        'Chuyển tài liệu dài thành nội dung cô đọng, giúp bạn nhanh chóng nắm bắt kiến thức quan trọng.',
      detail: 'PDF · DOCX · TXT',
      path: '/summary',
    },
    {
      number: '02',
      title: 'Tạo câu hỏi trắc nghiệm',
      description:
        'Tạo câu hỏi và đáp án dựa trên nội dung tài liệu để ôn tập và kiểm tra mức độ hiểu bài.',
      detail: 'Câu hỏi · Đáp án · Giải thích',
      path: '/quiz',
    },
  ]

  return (
    <div className="mx-auto max-w-6xl">

      {/* Welcome */}
      <section className="mb-10">
        <p className="mb-3 text-sm font-semibold tracking-wide text-blue-600">
          STUDYAI · LEARNING PLATFORM
        </p>

        <h1 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight text-slate-800 md:text-4xl">
          Học tập hiệu quả hơn
          <br />
          <span className="text-blue-600">
            bắt đầu từ tài liệu của bạn.
          </span>
        </h1>

        <p className="mt-5 max-w-2xl text-base leading-7 text-slate-500">
          StudyAI hỗ trợ bạn hệ thống hóa kiến thức, tóm tắt tài liệu
          và tạo câu hỏi ôn tập bằng trí tuệ nhân tạo.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            onClick={() => navigate('/summary')}
            className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Bắt đầu học tập
          </button>

          <button
            onClick={() => navigate('/quiz')}
            className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-600"
          >
            Tạo câu hỏi ôn tập
          </button>
        </div>
      </section>

      {/* Overview panel */}
      <section className="mb-10 overflow-hidden rounded-xl border border-blue-100 bg-blue-50/70">
        <div className="grid items-center gap-6 p-6 md:grid-cols-[1fr_auto] md:p-8">
          <div>
            <p className="text-sm font-semibold text-blue-700">
              HỌC TẬP CÓ HỆ THỐNG
            </p>

            <h2 className="mt-3 text-xl font-bold text-slate-800 md:text-2xl">
              Từ tài liệu đến kiến thức
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600">
              Tải lên tài liệu, tạo bản tóm tắt và sử dụng câu hỏi
              trắc nghiệm để củng cố những gì bạn đã học.
            </p>
          </div>

          <div className="hidden h-32 w-32 items-center justify-center rounded-full border border-blue-200 bg-white md:flex">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="58"
              height="58"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2563EB"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
              <path d="M9 7h7M9 11h7" />
            </svg>
          </div>
        </div>
      </section>

      {/* Main features */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-800">
            Công cụ học tập
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Lựa chọn chức năng phù hợp với nhu cầu của bạn.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {features.map((feature) => (
            <button
              key={feature.number}
              onClick={() => navigate(feature.path)}
              className="group rounded-xl border border-slate-200 bg-white p-6 text-left transition hover:border-blue-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-blue-600">
                  {feature.number}
                </span>

                <span className="text-lg text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600">
                  →
                </span>
              </div>

              <h3 className="mt-6 text-lg font-bold text-slate-800">
                {feature.title}
              </h3>

              <p className="mt-3 min-h-14 text-sm leading-7 text-slate-500">
                {feature.description}
              </p>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <span className="text-xs font-medium text-slate-400">
                  {feature.detail}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section className="mt-10 rounded-xl border border-slate-200 bg-white p-6 md:p-8">
        <h2 className="text-lg font-bold text-slate-800">
          Bắt đầu như thế nào?
        </h2>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {[
            {
              number: '1',
              title: 'Tải tài liệu',
              description: 'Chọn tài liệu học tập từ thiết bị của bạn.',
            },
            {
              number: '2',
              title: 'Xử lý nội dung',
              description: 'Hệ thống phân tích và tạo nội dung phù hợp.',
            },
            {
              number: '3',
              title: 'Ôn tập kiến thức',
              description: 'Đọc bản tóm tắt và luyện tập với câu hỏi.',
            },
          ].map((step) => (
            <div key={step.number} className="flex gap-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-600">
                {step.number}
              </div>

              <div>
                <h3 className="font-semibold text-slate-800">
                  {step.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer note */}
      <p className="mt-8 text-center text-xs text-slate-400">
        StudyAI — Hỗ trợ học tập thông minh và hiệu quả.
      </p>

    </div>
  )
}

export default Home

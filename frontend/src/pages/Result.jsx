import { useLocation, useNavigate } from 'react-router-dom'

function Result() {
  const location = useLocation()
  const navigate = useNavigate()

  const { questions, answers, score } = location.state || {}

  if (!questions) {
    return (
      <div className="py-12 text-center">
        <h2 className="text-xl font-bold text-slate-800">
          Chưa có kết quả bài làm
        </h2>
        <button
          onClick={() => navigate('/quiz')}
          className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-white"
        >
          Làm bài trắc nghiệm
        </button>
      </div>
    )
  }

  const total = questions.length
  const percentage = Math.round((score / total) * 100)

  return (
    <div className="mx-auto max-w-4xl space-y-8 py-8">
      {/* Tổng quan kết quả */}
      <section className="border-b border-slate-200 pb-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
          KẾT QUẢ BÀI LÀM
        </p>

        <h2 className="mt-3 text-3xl font-bold text-slate-800">
          Hoàn thành bài ôn tập!
        </h2>

        <div className="mt-6">
          <p className="text-5xl font-bold text-blue-600">
            {((score / total) * 10).toFixed(1)}
            <span className="text-2xl text-slate-400">/10</span>
          </p>
          <p className="mt-2 text-slate-500">
            Bạn đã trả lời đúng {score}/{total} câu hỏi
          </p>
        </div>

        <div className="mx-auto mt-6 max-w-md">
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Tỷ lệ chính xác: {percentage}%
          </p>
        </div>
      </section>

      {/* Chi tiết từng câu */}
      <section>
        <h3 className="mb-5 text-xl font-bold text-slate-800">
          Chi tiết đáp án
        </h3>

        <div className="space-y-6">
          {questions.map((question, index) => {
            const selected = answers[index]
            const correct = selected === question.answer

            return (
              <div
                key={index}
                className="border-b border-slate-200 pb-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <h4 className="font-semibold leading-7 text-slate-800">
                    Câu {index + 1}: {question.question}
                  </h4>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-sm font-medium ${
                      correct
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {correct ? 'Chính xác' : 'Chưa đúng'}
                  </span>
                </div>

                <div className="mt-4 space-y-2">
                  {Object.entries(question.options).map(
                    ([option, content]) => {
                      const isCorrect = option === question.answer
                      const isSelected = option === selected

                      return (
                        <div
                          key={option}
                          className={`rounded-lg border p-3 text-sm ${
                            isCorrect
                              ? 'border-green-400 bg-green-50 text-green-800'
                              : isSelected
                                ? 'border-red-400 bg-red-50 text-red-800'
                                : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          <span className="font-bold">{option}.</span>{' '}
                          {content}

                          {isCorrect && (
                            <span className="ml-2 font-semibold">
                              (Đáp án đúng)
                            </span>
                          )}

                          {isSelected && !isCorrect && (
                            <span className="ml-2 font-semibold">
                              (Bạn đã chọn)
                            </span>
                          )}
                        </div>
                      )
                    }
                  )}
                </div>

                <div className="mt-4 rounded-lg bg-blue-50 p-4">
                  <p className="text-sm font-semibold text-blue-800">
                    Giải thích
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-700">
                    {question.explanation}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <div className="flex justify-center">
        <button
          onClick={() => navigate('/quiz')}
          className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
        >
          Làm bài mới
        </button>
      </div>
    </div>
  )
}

export default Result
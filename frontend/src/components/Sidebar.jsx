
import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  getSummaryHistory,
  getSummaryDetail,
  deleteSummaryHistory,
  getCurrentUser,
  logoutUser,
} from '../services/api'

function Sidebar() {
  const navigate = useNavigate()

  const menuItems = [
    { path: '/', label: 'Trang chủ', icon: '⌂', end: true },
    { path: '/summary', label: 'Tóm tắt tài liệu', icon: '▤' },
    { path: '/quiz', label: 'Tạo trắc nghiệm', icon: '☷' },
  ]

  const [user, setUser] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [openingId, setOpeningId] = useState(null)

  // Tải lịch sử từ Backend
  const loadHistory = async () => {
    try {
      const data = await getSummaryHistory()
      setHistory(data.summaries || [])
    } catch (error) {
      console.error('Lỗi tải lịch sử:', error)
      setHistory([])
    } finally {
      setLoading(false)
    }
  }

  // Lấy thông tin người dùng đang đăng nhập
const loadUser = async () => {
  try {
    const data = await getCurrentUser()
    setUser(data)
  } catch (error) {
    console.error('Lỗi tải thông tin tài khoản:', error)
  }
}

  useEffect(() => {
    loadHistory()
    loadUser()
    // Cập nhật khi có bản tóm tắt mới
    window.addEventListener('studyai:summary-saved', loadHistory)

    return () => {
      window.removeEventListener('studyai:summary-saved', loadHistory)
    }
  }, [])

  // Xóa lịch sử
  const deleteHistory = async (id) => {
    const confirmed = window.confirm(
      'Bạn có chắc chắn muốn xóa bản tóm tắt này?'
    )

    if (!confirmed) return

    try {
      await deleteSummaryHistory(id)

      setHistory((prev) =>
        prev.filter((item) => item.id !== id)
      )
    } catch (error) {
      console.error('Lỗi xóa lịch sử:', error)
      alert('Không thể xóa lịch sử. Vui lòng thử lại!')
    }
  }

  // Mở lại nội dung tóm tắt
  const openHistory = async (id) => {
    try {
      setOpeningId(id)

      const item = await getSummaryDetail(id)

      navigate('/summary', {
        state: { historyItem: item },
      })
    } catch (error) {
      console.error('Lỗi mở lịch sử:', error)
      alert('Không thể mở bản tóm tắt này!')
    } finally {
      setOpeningId(null)
    }
  }


    // Đăng xuất
  const handleLogout = () => {
    const confirmed = window.confirm('Bạn có chắc chắn muốn đăng xuất?')

    if (!confirmed) return

    logoutUser()
    navigate('/login', { replace: true })
  }
  // Định dạng ngày giờ
  const formatDate = (date) => {
    if (!date) return ''

    return new Date(date).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <aside className="fixed left-0 top-0 z-20 flex h-screen w-64 flex-col border-r border-slate-200 bg-white">

      {/* Logo */}
      <div className="flex h-20 shrink-0 items-center gap-3 border-b border-slate-100 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-xl font-bold text-white">
          S
        </div>

        <span className="text-xl font-bold tracking-tight text-slate-800">
          StudyAI
        </span>
      </div>

      {/* Menu */}
      <nav className="flex-1 overflow-y-auto px-3 py-7">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Không gian học tập
        </p>

        <div className="space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-blue-600'
                }`
              }
            >
              <span className="w-5 text-center text-lg">
                {item.icon}
              </span>
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* Lịch sử tóm tắt */}
        <div className="my-5 border-t border-slate-100" />

        <div className="mb-4 flex items-center gap-3 px-3">
          <span className="w-5 text-center text-lg text-slate-600">
            ◷
          </span>

          <span className="text-sm font-semibold text-slate-700">
            Lịch sử tóm tắt
          </span>
        </div>

        <div className="space-y-1">
          {loading ? (
            <p className="px-3 py-3 text-xs text-slate-400">
              Đang tải lịch sử...
            </p>
          ) : history.length === 0 ? (
            <p className="px-3 py-3 text-xs leading-5 text-slate-400">
              Chưa có lịch sử tóm tắt.
            </p>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="group flex items-center gap-2 rounded-lg px-3 py-3 transition hover:bg-blue-50"
              >
                <button
                  onClick={() => openHistory(item.id)}
                  disabled={openingId === item.id}
                  className="flex min-w-0 flex-1 items-start gap-3 text-left"
                  title={item.title}
                >
                  <span className="mt-0.5 text-base text-slate-500">
                    ▤
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium text-slate-700 group-hover:text-blue-700">
                      {openingId === item.id
                        ? 'Đang mở...'
                        : item.title || 'Tài liệu chưa đặt tên'}
                    </span>

                    <span className="mt-1 block text-xs text-slate-400">
                      {formatDate(item.created_at)}
                    </span>
                  </span>
                </button>

                <button
                  onClick={() => deleteHistory(item.id)}
                  title="Xóa lịch sử"
                  className="shrink-0 rounded p-1 text-slate-400 opacity-0 transition hover:bg-red-50 hover:text-red-500 group-hover:opacity-100"
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>
      </nav>

      {/* Footer */}
    <div className="shrink-0 border-t border-slate-100 p-4">
      <div className="mb-4">
        <p className="truncate text-sm font-semibold text-slate-700">
          {user?.username || 'Đang tải tài khoản...'}
        </p>

        <p className="mt-1 truncate text-xs text-slate-400">
          {user?.email || ''}
        </p>
      </div>

      <button
        onClick={handleLogout}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-500 transition hover:bg-red-50"
      >
        <span className="text-lg">↪</span>
        Đăng xuất
      </button>

      <div className="mt-4 border-t border-slate-100 pt-3">
        <p className="text-xs font-semibold text-slate-500">
          STUDYAI PLATFORM
        </p>

        <p className="mt-2 text-xs leading-5 text-slate-400">
          Hỗ trợ học tập và ôn luyện kiến thức.
        </p>
      </div>
    </div>
    </aside>
  )
}

export default Sidebar

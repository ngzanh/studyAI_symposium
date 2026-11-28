
// import { useLocation } from 'react-router-dom'

// function Header() {
//   const location = useLocation()

//   const pageInfo = {
//     '/': {
//       title: 'Trang chủ',
//       description: 'Chào mừng bạn đến với không gian học tập StudyAI.',
//     },
//     '/summary': {
//       title: 'Tóm tắt tài liệu',
//       description: 'Hệ thống hóa kiến thức từ tài liệu học tập của bạn.',
//     },
//     '/quiz': {
//       title: 'Tạo câu hỏi trắc nghiệm',
//       description: 'Ôn luyện và kiểm tra kiến thức đã học.',
//     },
//     '/result': {
//       title: 'Kết quả bài làm',
//       description: 'Xem lại kết quả và đánh giá quá trình ôn tập.',
//     },
//   }

//   const currentPage = pageInfo[location.pathname] || {
//     title: 'StudyAI',
//     description: 'Không gian học tập của bạn.',
//   }

//   return (
//     <header className="flex min-h-[88px] items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 md:px-9">
//       <div>
//         <h1 className="text-xl font-bold tracking-tight text-slate-800">
//           {currentPage.title}
//         </h1>

//         <p className="mt-1 text-sm text-slate-500">
//           {currentPage.description}
//         </p>
//       </div>

//       <div className="flex items-center gap-3">
//         <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 sm:flex">
//           <svg
//             width="17"
//             height="17"
//             viewBox="0 0 24 24"
//             fill="none"
//             stroke="currentColor"
//             strokeWidth="1.8"
//             className="text-slate-400"
//           >
//             <circle cx="11" cy="11" r="7" />
//             <path d="m20 20-4-4" />
//           </svg>

//           <span className="text-sm text-slate-400">
//             Tìm kiếm...
//           </span>
//         </div>

//         <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
//           S
//         </div>
//       </div>
//     </header>
//   )
// }

// export default Header

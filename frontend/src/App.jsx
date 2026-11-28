// import { BrowserRouter, Routes, Route } from 'react-router-dom'

// import MainLayout from './layouts/MainLayout'
// import Home from './pages/Home'
// import Summary from './pages/Summary'
// import Quiz from './pages/Quiz'
// import Result from './pages/Result'

// function App() {
//   return (
//     <BrowserRouter>
//       <Routes>
//         <Route
//           path="/"
//           element={
//             <MainLayout>
//               <Home />
//             </MainLayout>
//           }
//         />

//         <Route
//           path="/summary"
//           element={
//             <MainLayout>
//               <Summary />
//             </MainLayout>
//           }
//         />

//         <Route
//           path="/quiz"
//           element={
//             <MainLayout>
//               <Quiz />
//             </MainLayout>
//           }
//         />

//         <Route
//           path="/result"
//           element={
//             <MainLayout>
//               <Result />
//             </MainLayout>
//           }
//         />
//       </Routes>
//     </BrowserRouter>
//   )
// }

// export default App


import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import Summary from './pages/Summary'
import Quiz from './pages/Quiz'
import Result from './pages/Result'
import Login from './pages/Login'
import Register from './pages/Register'

// Kiểm tra người dùng đã đăng nhập chưa
function ProtectedRoute({ children }) {
  const token = localStorage.getItem('studyai_access_token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Trang đăng nhập */}
        <Route path="/login" element={<Login />} />

        {/* Trang đăng ký */}
        <Route path="/register" element={<Register />} />

        {/* Trang chủ */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Home />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Tóm tắt tài liệu */}
        <Route
          path="/summary"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Summary />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Tạo trắc nghiệm */}
        <Route
          path="/quiz"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Quiz />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Kết quả trắc nghiệm */}
        <Route
          path="/result"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Result />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Trang không tồn tại */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  )
}

export default App

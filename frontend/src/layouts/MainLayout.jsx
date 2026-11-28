
import Sidebar from '../components/Sidebar'
// import Header from '../components/Header'

function MainLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Sidebar />

      <main className="px-5 py-8 md:ml-64 md:px-12 lg:px-16">
        

        {children}

        <footer className="mt-12 py-5 text-center text-xs text-slate-400">
          StudyAI © 2026 · Học tập thông minh cùng AI
        </footer>
      </main>
    </div>
  )
}

export default MainLayout

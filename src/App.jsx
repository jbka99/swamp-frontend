// App.jsx
import { Routes, Route, Navigate } from "react-router-dom"
import { useAuth } from './hooks/useAuth'
import Register from "./pages/Register"
import Categories from "./pages/Categories"
import CategoryThreads from "./pages/CategoryThreads"
import CreateCategory from "./pages/CreateCategory"
import ThreadPage from "./pages/ThreadPage"
import CreateThread from "./pages/CreateThread"
import UserProfile from './pages/UserProfile'

function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-[#060d06] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#6abf6a] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/auth" element={<Register />} />
      <Route path="/login" element={<Navigate to="/auth" replace />} />  {/* <-- новое */}
      <Route path="/" element={<Categories />} />
      <Route path="/category/:id" element={<CategoryThreads />} />
      <Route path="/category/new" element={<CreateCategory />} />
      <Route path="/threads/:id" element={<ThreadPage />} />
      <Route path="/threads/new" element={<CreateThread />} />
      <Route path="/users/:id" element={<UserProfile />} />
      <Route path="*" element={<Navigate to="/" replace />} />
      <Route
        path="/me"
        element={
          user ? (
            <Navigate to={`/users/${user.id}`} replace />
          ) : (
            <Navigate to="/auth" replace />
          )
        }
      />
    </Routes>
  )
}

export default App
import { useState, useEffect } from "react"
import { useParams, Link } from "react-router-dom"
import SwampBackground from "../components/SwampBackground"
import Header from "../components/Header"
import UserLink from "../components/UserLink"

const SORT_OPTIONS = [
  { value: 'new', label: 'Новые' },
  { value: 'rating', label: 'Рейтинг' },
  { value: 'views', label: 'Просмотры' }
]

export default function CategoryThreads() {
  const { id } = useParams()
  const [threads, setThreads] = useState([])
  const [category, setCategory] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sort, setSort] = useState('new')

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        const [threadsRes, catRes] = await Promise.all([
          fetch(`http://localhost:8000/threads/?category_id=${id}&sort=${sort}`),
          fetch(`http://localhost:8000/category/${id}`)
        ])
        
        if (!threadsRes.ok || !catRes.ok) throw new Error("Ошибка загрузки")
        
        const threadsData = await threadsRes.json()
        const catData = await catRes.json()
        
        setThreads(threadsData)
        setCategory(catData)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [id, sort])

  if (loading) {
    return (
      <div className="min-h-screen relative">
        <SwampBackground />
        <div className="relative z-10 flex items-center justify-center h-screen">
          <div className="w-8 h-8 border-2 border-[#6abf6a] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen relative">
        <SwampBackground />
        <Header />
        <div className="relative z-10 flex items-center justify-center h-screen">
          <div className="text-center">
            <p className="text-[#c0392b] text-lg">{error}</p>
            <Link to="/" className="text-[#6abf6a] text-sm mt-2 inline-block hover:underline">
              На главную
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative">
      <SwampBackground />
      <Header />

      <main className="relative z-10 pt-24 pb-12 px-6">
        <div className="max-w-3xl mx-auto">
          <Link
            to="/"
            className="text-[#5a7a5a] text-sm hover:text-[#8fa88f] transition-colors mb-4 inline-block"
          >
            ← Категории
          </Link>

          <div className="mb-8">
            <h1 
              className="text-3xl font-bold mb-2"
              style={{ color: category?.color || '#e8f5e8' }}
            >
              {category?.name}
            </h1>
            <p className="text-[#8fa88f]">{category?.description}</p>
          </div>

          <div className="flex items-center justify-between mb-6">
            {/* Сортировка */}
            <div className="flex items-center gap-2">
              <span className="text-[#5a7a5a] text-sm mr-2">Сортировка:</span>
              {SORT_OPTIONS.map(option => (
                <button
                  key={option.value}
                  onClick={() => setSort(option.value)}
                  className={`text-xs px-3 py-1.5 rounded-full transition-all ${
                    sort === option.value 
                      ? 'bg-[#6abf6a] text-[#060d06] font-bold' 
                      : 'text-[#5a7a5a] border border-[#2d4a3a] hover:text-[#8fa88f] hover:border-[#5a7a5a]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <Link
              to={`/threads/new?category=${id}`}
              className="bg-[#6abf6a] hover:bg-[#5aaf5a] text-[#060d06] font-bold text-sm px-4 py-2 rounded-full transition-all"
            >
              + Новый тред
            </Link>
          </div>

          <div className="space-y-3">
            {threads.map(thread => (
              <Link
                key={thread.id}
                to={`/threads/${thread.id}`}
                className="block bg-white/[0.03] backdrop-blur-md border border-[#2d4a3a]/50 rounded-2xl p-4 hover:border-[#6abf6a]/30 transition"
              >
                <h3 className="text-[#e8f5e8] font-semibold mb-2">{thread.title}</h3>
                <div className="flex items-center gap-3 text-xs text-[#5a7a5a]">
                  <UserLink user={thread.user} />
                  <span>•</span>
                  <span>{thread.comment_count || 0} комментариев</span>
                  <span>•</span>
                  <span>👁 {thread.views}</span>
                  <span>•</span>
                  <span>▲ {thread.rating}</span>
                </div>
              </Link>
            ))}
          </div>

          {threads.length === 0 && (
            <div className="text-center py-8">
              <p className="text-[#5a7a5a]">Тредов пока нет</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
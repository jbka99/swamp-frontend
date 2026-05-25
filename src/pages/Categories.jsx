import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import SwampBackground from "../components/SwampBackground"
import Header from "../components/Header"

function CategoryCard({ category }) {
  return (
    <Link
      to={`/category/${category.id}`}
      className="block bg-white/[0.03] backdrop-blur-md border border-[#2d4a3a]/50 rounded-2xl p-6 hover:border-[#6abf6a]/40 hover:bg-white/[0.05] hover:scale-[1.02] transition-all group"
    >
      <div className="flex items-start justify-between mb-3">
        <h3 
          className="text-xl font-bold group-hover:text-[#6abf6a] transition-colors"
          style={{ color: category.color || '#e8f5e8' }}
        >
          {category.name}
        </h3>
        <span className="text-[#5a7a5a] text-xs bg-[#0a0f0a] px-2 py-1 rounded-full border border-[#2d4a3a]/30">
          {category.thread_count || 0} тредов
        </span>
      </div>

      <p className="text-[#8fa88f] text-sm leading-relaxed">
        {category.description || "Без описания"}
      </p>

      {category.image_url && (
        <div className="mt-4 w-full h-32 rounded-xl overflow-hidden bg-[#0a0f0a]">
          <img 
            src={category.image_url} 
            alt={category.name}
            className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity"
          />
        </div>
      )}
    </Link>
  )
}

const SORT_OPTIONS = [
  { value: 'name', label: 'Имя' },
  { value: 'threads', label: 'Треды' },
  { value: 'new', label: 'Новые' }
]

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sort, setSort] = useState('name')

  useEffect(() => {
    async function loadCategories() {
      try {
        setLoading(true)
        const res = await fetch(`http://localhost:8000/category/?sort=${sort}`)
        if (!res.ok) throw new Error("Ошибка загрузки категорий")
        const data = await res.json()
        setCategories(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    loadCategories()
  }, [sort])

  return (
    <div className="min-h-screen relative">
      <SwampBackground />
      <Header />

      <main className="relative z-10 pt-24 pb-12 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="mb-10">
            <h1 className="text-4xl font-bold text-[#e8f5e8] mb-3">Категории</h1>
            <p className="text-[#8fa88f] text-lg">Выбери тему и погрузись в болото</p>
          </div>

          {/* Сортировка */}
          <div className="flex items-center gap-2 mb-6">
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

          {error && (
            <div className="bg-[#c0392b]/10 border border-[#c0392b]/30 rounded-2xl p-4 mb-6">
              <p className="text-[#c0392b] text-sm">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="text-center py-16">
              <div className="inline-block w-8 h-8 border-2 border-[#6abf6a] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categories.map(category => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          )}

          {!loading && categories.length === 0 && !error && (
            <div className="text-center py-16">
              <p className="text-[#5a7a5a] text-lg">Категорий пока нет</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
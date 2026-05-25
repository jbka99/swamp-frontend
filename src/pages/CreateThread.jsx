import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import SwampBackground from "../components/SwampBackground"
import Header from "../components/Header"
import { useAuth } from "../hooks/useAuth"

export default function CreateThread() {
  const navigate = useNavigate()
  const { isLoggedIn, token } = useAuth()
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState({
    title: "",
    content: "",
    category_id: ""
  })
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch("http://localhost:8000/category/")
        if (res.ok) {
          const data = await res.json()
          setCategories(data)
          if (data.length > 0) {
            setForm(prev => ({ ...prev, category_id: data[0].id.toString() }))
          }
        }
      } catch (err) {
        console.error(err)
      }
    }
    loadCategories()
  }, [])

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen relative">
        <SwampBackground />
        <Header />
        <div className="relative z-10 flex items-center justify-center h-screen">
          <div className="text-center">
            <p className="text-[#c0392b] text-lg mb-2">Требуется авторизация</p>
            <button
              onClick={() => navigate("/auth")}
              className="text-[#6abf6a] text-sm hover:underline"
            >
              Войти →
            </button>
          </div>
        </div>
      </div>
    )
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      const res = await fetch("http://localhost:8000/threads/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: form.title,
          content: form.content,
          category_id: parseInt(form.category_id)
        })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.detail || "Ошибка создания треда")
      }

      navigate(`/threads/${data.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen relative">
      <SwampBackground />
      <Header />

      <main className="relative z-10 pt-24 pb-12 px-6">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-[#e8f5e8] mb-8">Новый тред</h1>

          {error && (
            <div className="bg-[#c0392b]/10 border border-[#c0392b]/30 rounded-2xl p-4 mb-6">
              <p className="text-[#c0392b] text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="text-[#8fa88f] text-sm mb-1.5 block">Категория</label>
              <select
                name="category_id"
                value={form.category_id}
                onChange={handleChange}
                className="w-full bg-transparent backdrop-blur-md border border-[#2d4a3a] rounded-2xl px-5 py-3.5 text-[#e8f5e8] outline-none focus:border-[#6abf6a]/60 focus:ring-1 focus:ring-[#6abf6a]/40 transition-all text-sm appearance-none cursor-pointer"
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%235a7a5a'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1rem' }}
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id} className="bg-[#0a0f0a]">
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[#8fa88f] text-sm mb-1.5 block">Заголовок</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="О чём тред?"
                required
                maxLength={200}
                className="w-full bg-transparent backdrop-blur-md border border-[#2d4a3a] rounded-2xl px-5 py-3.5 text-[#e8f5e8] placeholder-[#5a7a5a] outline-none focus:border-[#6abf6a]/60 focus:ring-1 focus:ring-[#6abf6a]/40 transition-all text-sm"
              />
            </div>

            <div>
              <label className="text-[#8fa88f] text-sm mb-1.5 block">Содержание</label>
              <textarea
                name="content"
                value={form.content}
                onChange={handleChange}
                placeholder="Расскажи подробнее..."
                required
                rows={8}
                className="w-full bg-transparent backdrop-blur-md border border-[#2d4a3a] rounded-2xl px-5 py-3.5 text-[#e8f5e8] placeholder-[#5a7a5a] outline-none focus:border-[#6abf6a]/60 focus:ring-1 focus:ring-[#6abf6a]/40 transition-all text-sm resize-none"
              />
            </div>

            <div className="flex gap-3 mt-2">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex-1 py-3.5 rounded-full border border-[#2d4a3a] text-[#8fa88f] text-sm font-medium hover:border-[#6abf6a] hover:text-[#6abf6a] transition-all"
              >
                Отмена
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-[#6abf6a] hover:bg-[#5aaf5a] text-[#060d06] font-bold rounded-full py-3.5 transition-all disabled:opacity-50 text-sm shadow-lg shadow-[#6abf6a]/20"
              >
                {saving ? "Создание..." : "Создать тред"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
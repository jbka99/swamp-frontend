import { useState } from "react"
import { useNavigate } from "react-router-dom"
import SwampBackground from "../components/SwampBackground"
import Header from "../components/Header"
import { useAuth } from "../hooks/useAuth"

export default function CreateCategory() {
  const navigate = useNavigate()
  const { isAdmin, isLoggedIn, loading, token } = useAuth()
  const [form, setForm] = useState({
    name: "",
    description: "",
    color: "#6abf6a",
    image_url: ""
  })
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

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

  if (!isLoggedIn || !isAdmin) {
    return (
      <div className="min-h-screen relative">
        <SwampBackground />
        <Header />
        <div className="relative z-10 flex items-center justify-center h-screen">
          <div className="text-center">
            <p className="text-[#c0392b] text-lg mb-2">Доступ запрещён</p>
            <p className="text-[#8fa88f] text-sm">Только администраторы и модераторы могут создавать категории</p>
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
      const body = {
        name: form.name,
        description: form.description || null,
        color: form.color,
        image_url: form.image_url || null
      }

      const res = await fetch("http://localhost:8000/category/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(body)
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.detail || "Ошибка создания категории")
      }

      navigate("/")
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
        <div className="max-w-lg mx-auto">
          <h1 className="text-3xl font-bold text-[#e8f5e8] mb-8">Создать категорию</h1>

          {error && (
            <div className="bg-[#c0392b]/10 border border-[#c0392b]/30 rounded-2xl p-4 mb-6">
              <p className="text-[#c0392b] text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="text-[#8fa88f] text-sm mb-1.5 block">Название</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Например: Музыка"
                required
                className="w-full bg-transparent backdrop-blur-md border border-[#2d4a3a] rounded-2xl px-5 py-3.5 text-[#e8f5e8] placeholder-[#5a7a5a] outline-none focus:border-[#6abf6a]/60 focus:ring-1 focus:ring-[#6abf6a]/40 transition-all text-sm"
              />
            </div>

            <div>
              <label className="text-[#8fa88f] text-sm mb-1.5 block">Описание</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="О чём эта категория?"
                rows={3}
                className="w-full bg-transparent backdrop-blur-md border border-[#2d4a3a] rounded-2xl px-5 py-3.5 text-[#e8f5e8] placeholder-[#5a7a5a] outline-none focus:border-[#6abf6a]/60 focus:ring-1 focus:ring-[#6abf6a]/40 transition-all text-sm resize-none"
              />
            </div>

            <div>
              <label className="text-[#8fa88f] text-sm mb-1.5 block">Цвет</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  name="color"
                  value={form.color}
                  onChange={handleChange}
                  className="w-12 h-12 rounded-xl border border-[#2d4a3a] bg-transparent cursor-pointer"
                />
                <input
                  name="color"
                  value={form.color}
                  onChange={handleChange}
                  placeholder="#6abf6a"
                  className="flex-1 bg-transparent backdrop-blur-md border border-[#2d4a3a] rounded-2xl px-5 py-3.5 text-[#e8f5e8] placeholder-[#5a7a5a] outline-none focus:border-[#6abf6a]/60 focus:ring-1 focus:ring-[#6abf6a]/40 transition-all text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-[#8fa88f] text-sm mb-1.5 block">URL картинки (опционально)</label>
              <input
                name="image_url"
                value={form.image_url}
                onChange={handleChange}
                placeholder="https://..."
                className="w-full bg-transparent backdrop-blur-md border border-[#2d4a3a] rounded-2xl px-5 py-3.5 text-[#e8f5e8] placeholder-[#5a7a5a] outline-none focus:border-[#6abf6a]/60 focus:ring-1 focus:ring-[#6abf6a]/40 transition-all text-sm"
              />
            </div>

            <div className="flex gap-3 mt-2">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="flex-1 py-3.5 rounded-full border border-[#2d4a3a] text-[#8fa88f] text-sm font-medium hover:border-[#6abf6a] hover:text-[#6abf6a] transition-all"
              >
                Отмена
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-[#6abf6a] hover:bg-[#5aaf5a] text-[#060d06] font-bold rounded-full py-3.5 transition-all disabled:opacity-50 text-sm shadow-lg shadow-[#6abf6a]/20"
              >
                {saving ? "Создание..." : "Создать"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
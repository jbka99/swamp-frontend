import { useState } from "react"
import SwampBackground from "../components/SwampBackground"

export default function Register() {
  const [mode, setMode] = useState("register")
  const [form, setForm] = useState({ username: "", email: "", password: "" })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const endpoint = mode === "register" 
        ? "http://localhost:8000/auth/register" 
        : "http://localhost:8000/auth/login"
      const body = mode === "register" 
        ? JSON.stringify(form) 
        : JSON.stringify({ email: form.email, password: form.password })

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || "Ошибка")

      if (mode === "login") {
        localStorage.setItem("token", data.access_token)
        window.location.href = "/"
      } else {
        setMode("login")
        setForm({ username: "", email: "", password: "" })
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex relative">
      <SwampBackground />

      {/* Левая часть */}
      <div className="relative z-10 hidden lg:flex flex-col justify-between w-1/2 pl-24 pr-24 py-16">
        <div>
          <p className="text-[#6abf6a] text-xs tracking-widest uppercase font-semibold drop-shadow-[0_0_8px_rgba(106,191,106,0.4)]">
            Swamp 2.0
          </p>
        </div>

        <div>
          <h1 className="text-6xl font-bold text-[#e8f5e8] leading-tight mb-6">
            Форум<br />для крутых
          </h1>
          <p className="text-[#8fa88f] text-lg leading-relaxed max-w-sm">
            Обсуждай игры, хобби, да всё что угодно.
          </p>
          <p className="text-[#5a7a5a] text-xs italic mt-2 tracking-wide">
            *При поддержке сообщества "Снуль и Ко."
          </p>

          <div className="mt-12">
            <img
              src="/assets/gifs/swamp-01.gif"
              alt="swamp"
              className="w-96 h-auto"
            />
          </div>
        </div>

        <div className="flex gap-6">
          <div>
            <p className="text-[#e8f5e8] text-2xl font-bold">∞</p>
            <p className="text-[#8fa88f] text-xs mt-1">тредов</p>
          </div>
          <div>
            <p className="text-[#e8f5e8] text-2xl font-bold">0</p>
            <p className="text-[#8fa88f] text-xs mt-1">рекламы</p>
          </div>
          <div>
            <p className="text-[#e8f5e8] text-2xl font-bold">100%</p>
            <p className="text-[#8fa88f] text-xs mt-1">болото</p>
          </div>
        </div>
      </div>

      {/* Правая часть */}
      <div className="relative z-10 flex flex-col justify-center w-full lg:w-1/2 px-8 lg:px-24">
        <div className="w-full max-w-sm mx-auto">
          <div className="relative flex rounded-2xl border border-[#2d4a3a] p-1 mb-10">
            <div 
              className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-[#6abf6a] rounded-xl transition-all duration-500 ease-out"
              style={{ left: mode === "register" ? "4px" : "calc(50%)" }}
            />
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`relative z-10 flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors duration-300 ${
                mode === "register" ? "text-[#060d06]" : "text-[#8fa88f] hover:text-[#e8f5e8]"
              }`}
            >
              Регистрация
            </button>
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`relative z-10 flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors duration-300 ${
                mode === "login" ? "text-[#060d06]" : "text-[#8fa88f] hover:text-[#e8f5e8]"
              }`}
            >
              Вход
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Email"
              autoComplete="email"
              className="bg-transparent backdrop-blur-md border border-[#2d4a3a] rounded-2xl px-5 py-3.5 text-[#e8f5e8] placeholder-[#5a7a5a] outline-none focus:border-[#6abf6a]/60 focus:ring-1 focus:ring-[#6abf6a]/40 focus:shadow-[0_0_12px_rgba(106,191,106,0.08)] transition-all text-sm"
            />
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Пароль"
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              className="bg-transparent backdrop-blur-md border border-[#2d4a3a] rounded-2xl px-5 py-3.5 text-[#e8f5e8] placeholder-[#5a7a5a] outline-none focus:border-[#6abf6a]/60 focus:ring-1 focus:ring-[#6abf6a]/40 focus:shadow-[0_0_12px_rgba(106,191,106,0.08)] transition-all text-sm"
            />

            <div 
              className="overflow-hidden transition-all duration-500 ease-in-out"
              style={{
                maxHeight: mode === "register" ? "60px" : "0px",
                opacity: mode === "register" ? 1 : 0,
                marginTop: mode === "register" ? "0px" : "-12px"
              }}
            >
              <input
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Имя пользователя"
                autoComplete="username"
                className="w-full bg-transparent backdrop-blur-md border border-[#2d4a3a] rounded-2xl px-5 py-3.5 text-[#e8f5e8] placeholder-[#5a7a5a] outline-none focus:border-[#6abf6a]/60 focus:ring-1 focus:ring-[#6abf6a]/40 focus:shadow-[0_0_12px_rgba(106,191,106,0.08)] transition-all text-sm"
              />
            </div>

            {error && <p className="text-[#c0392b] text-xs px-1">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="mt-3 bg-[#6abf6a] hover:bg-[#5aaf5a] active:scale-[0.98] text-[#060d06] font-bold uppercase tracking-wider rounded-full py-4 transition-all disabled:opacity-50 disabled:cursor-wait cursor-pointer text-sm shadow-lg shadow-[#6abf6a]/20 hover:shadow-xl hover:shadow-[#6abf6a]/30"
            >
              <span className="inline-block transition-all duration-300" key={mode}>
                {loading ? "..." : mode === "register" ? "Зарегистрироваться" : "Войти"}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
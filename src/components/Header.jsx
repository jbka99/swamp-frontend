import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import UserLink from './UserLink';

export default function Header() {
  const { isLoggedIn, user, logout } = useAuth();
  const navigate = useNavigate();
  
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowResults(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const threadsRes = await fetch(
          `http://localhost:8000/threads/search?q=${encodeURIComponent(query)}&limit=5`
        );
        let threads = [];
        if (threadsRes.ok) threads = await threadsRes.json();

        // Ищем категории (если бэк поддерживает, иначе пропусти)
        // const catsRes = await fetch(...);

        setResults([
          ...threads.map(t => ({ ...t, type: 'thread' })),
          // ...categories.map(c => ({ ...c, type: 'category' }))
        ]);
        setShowResults(true);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  function handleResultClick(item) {
    setShowResults(false);
    setQuery('');
    if (item.type === 'thread') {
      navigate(`/threads/${item.id}`);
    }
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#060d06]/80 backdrop-blur-md border-b border-[#2d4a3a]/50">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
        <Link to="/" className="text-[#6abf6a] font-bold text-xl">
          SWAMP 2.0
        </Link>

        <div ref={searchRef} className="relative flex-1 max-w-md mx-8">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query && setShowResults(true)}
            placeholder="Поиск..."
            className="w-full bg-transparent border border-[#2d4a3a] rounded-full px-4 py-1.5 text-sm text-[#e8f5e8] placeholder-[#5a7a5a] outline-none focus:border-[#6abf6a]/60"
          />
          
          {showResults && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-[#0a140a]/95 backdrop-blur-md border border-[#2d4a3a]/50 rounded-xl overflow-hidden shadow-lg">
              {loading && (
                <div className="px-4 py-3 text-[#5a7a5a] text-sm">Загрузка...</div>
              )}
              
              {!loading && results.length === 0 && (
                <div className="px-4 py-3 text-[#5a7a5a] text-sm">Ничего не найдено</div>
              )}
              
              {results.map(item => (
                <button
                  key={`${item.type}-${item.id}`}
                  onClick={() => handleResultClick(item)}
                  className="w-full text-left px-4 py-3 hover:bg-white/5 transition flex items-center gap-3"
                >
                  <span className="text-[#5a7a5a] text-xs uppercase">
                    {item.type === 'thread' ? 'Тред' : 'Категория'}
                  </span>
                  <span className="text-[#e8f5e8] text-sm truncate">{item.title}</span>
                  {item.type === 'thread' && (
                    <span className="text-[#5a7a5a] text-xs ml-auto">
                      ▲ {item.rating}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          {isLoggedIn ? (
            <>
              {user?.role === 'superadmin' || user?.role === 'moderator' ? (
                <Link to="/admin" className="text-[#5a7a5a] text-sm hover:text-[#6abf6a]">
                  Админ
                </Link>
              ) : null}
              
              <Link to="/me" className="text-[#6abf6a] text-sm hover:underline">
                {user?.display_name || user?.username}
              </Link>
              
              <button
                onClick={logout}
                className="text-[#5a7a5a] text-sm hover:text-[#c0392b] transition-colors"
              >
                Выйти
              </button>
            </>
          ) : (
            <Link to="/login" className="text-[#6abf6a] text-sm hover:underline">
              Войти
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
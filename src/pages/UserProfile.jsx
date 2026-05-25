import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getUser, getUserThreads } from '../api/users';

export default function UserProfile() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [userData, threadsData] = await Promise.all([
          getUser(id),
          getUserThreads(id)
        ]);
        setUser(userData);
        setThreads(threadsData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  if (loading) return <div className="text-center p-8 text-green-400">Загрузка...</div>;
  if (error) return <div className="text-red-500 p-8">{error}</div>;
  if (!user) return <div className="p-8 text-gray-400">Пользователь не найден</div>;

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Шапка профиля */}
      <div className="bg-gray-900/80 border border-green-500/30 rounded-lg p-6 mb-6">
        <div className="flex items-center gap-4">
          <img 
            src={user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
            alt={user.username}
            className="w-20 h-20 rounded-full bg-gray-800 border-2 border-green-500/50"
          />
          <div>
            <h1 className="text-2xl font-bold text-green-400">
              {user.display_name || user.username}
            </h1>
            <p className="text-gray-500">@{user.username}</p>
            {user.bio && <p className="text-gray-300 mt-2 text-sm">{user.bio}</p>}
            <div className="flex gap-4 mt-2 text-xs text-gray-500">
              <span className="capitalize">{user.role}</span>
              {user.age && <span>{user.age} лет</span>}
              <span>с {new Date(user.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Треды пользователя */}
      <h2 className="text-xl font-bold text-green-400 mb-4">Треды</h2>
      {threads.length === 0 ? (
        <p className="text-gray-500">Пользователь пока не создавал тредов</p>
      ) : (
        <div className="space-y-3">
          {threads.map(thread => (
            <Link 
              key={thread.id} 
              to={`/threads/${thread.id}`}
              className="block bg-gray-900/60 border border-green-500/20 rounded-lg p-4 hover:border-green-500/50 transition"
            >
              <h3 className="font-semibold text-white">{thread.title}</h3>
              <div className="flex gap-4 mt-2 text-sm text-gray-500">
                <span>👁 {thread.views}</span>
                <span>▲ {thread.rating}</span>
                <span>💬 {thread.comment_count}</span>
                <span>{new Date(thread.created_at).toLocaleDateString()}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

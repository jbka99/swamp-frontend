import { Link } from 'react-router-dom';

export default function UserLink({ user, fallback = 'Неизвестный', className = '' }) {
  if (!user) {
    return <span className={`text-gray-500 ${className}`}>{fallback}</span>;
  }

  const displayName = user.display_name || user.username || fallback;

  return (
    <Link 
      to={`/users/${user.id}`}
      className={`text-[#6abf6a] hover:underline font-medium ${className}`}
    >
      {displayName}
    </Link>
  );
}
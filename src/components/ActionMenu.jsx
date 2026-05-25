import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

export default function ActionMenu({ 
  onEdit, 
  onDelete, 
  itemType = 'item', // 'thread' | 'comment' | 'category'
  authorId,
  className = ''
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  const { user } = useAuth();

  const isAuthor = user && authorId && user.id === authorId;
  const isAdmin = user && (user.role === 'superadmin' || user.role === 'moderator');
  const canManage = isAuthor || isAdmin;

  if (!canManage) return null;

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {onEdit && (
        <button
          onClick={onEdit}
          className="text-[#5a7a5a] text-xs hover:text-[#6abf6a] transition-colors"
        >
          Редактировать
        </button>
      )}
      
      {!showConfirm ? (
        <button
          onClick={() => setShowConfirm(true)}
          className="text-[#5a7a5a] text-xs hover:text-[#c0392b] transition-colors"
        >
          Удалить
        </button>
      ) : (
        <div className="flex items-center gap-2">
          <span className="text-[#c0392b] text-xs">Точно?</span>
          <button
            onClick={() => {
              onDelete();
              setShowConfirm(false);
            }}
            className="text-[#c0392b] text-xs font-bold hover:underline"
          >
            Да
          </button>
          <button
            onClick={() => setShowConfirm(false)}
            className="text-[#5a7a5a] text-xs hover:text-[#e8f5e8]"
          >
            Нет
          </button>
        </div>
      )}
    </div>
  );
}
import { useState, useEffect } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import SwampBackground from "../components/SwampBackground"
import Header from "../components/Header"
import { useAuth } from "../hooks/useAuth"
import UserLink from '../components/UserLink';
import ActionMenu from '../components/ActionMenu';
import { deleteThread, deleteComment } from '../api/delete';

function VoteButtons({ rating, onVote }) {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => onVote(1)}
        className="text-[#5a7a5a] hover:text-[#6abf6a] transition-colors text-lg"
      >
        ▲
      </button>
      <span className="text-[#e8f5e8] text-sm font-medium min-w-[20px] text-center">
        {rating > 0 ? `+${rating}` : rating}
      </span>
      <button
        onClick={() => onVote(-1)}
        className="text-[#5a7a5a] hover:text-[#c0392b] transition-colors text-lg"
      >
        ▼
      </button>
    </div>
  )
}

function CommentItem({ comment, onReply, onVote, depth = 0 }) {
  const [replying, setReplying] = useState(false)
  const [replyText, setReplyText] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState("")
  const { isLoggedIn, token, user } = useAuth()

  async function handleSubmitReply(e) {
    e.preventDefault()
    if (!replyText.trim()) return

    try {
      const res = await fetch("http://localhost:8000/comments/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          content: replyText,
          thread_id: comment.thread_id,
          parent_id: comment.id
        })
      })

      if (res.ok) {
        setReplying(false)
        setReplyText("")
        onReply()
      }
    } catch (err) {
      console.error(err)
    }
  }

  async function handleDeleteComment() {
    try {
      await deleteComment(comment.id, token);
      onReply();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleUpdateComment(e) {
    e.preventDefault()
    try {
      const res = await fetch(`http://localhost:8000/comments/${comment.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: editText })
      })
      if (res.ok) {
        setIsEditing(false)
        onReply()
      }
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className={`${depth > 0 ? "ml-8 border-l-2 border-[#2d4a3a]/50 pl-4" : ""}`}>
      <div className="bg-white/[0.03] backdrop-blur-md border border-[#2d4a3a]/50 rounded-2xl p-4 mb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            {isEditing ? (
              <form onSubmit={handleUpdateComment}>
                <textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  rows={2}
                  className="w-full bg-transparent border border-[#2d4a3a] rounded-xl px-4 py-2 text-[#e8f5e8] mb-2"
                />
                <div className="flex gap-2">
                  <button type="submit" className="text-[#6abf6a] text-xs">Сохранить</button>
                  <button type="button" onClick={() => setIsEditing(false)} className="text-[#5a7a5a] text-xs">Отмена</button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <UserLink user={comment.user} fallback="Аноним" />
                  <span className="text-[#2d4a3a] text-xs">•</span>
                  <span className="text-[#5a7a5a] text-xs">
                    {new Date(comment.created_at).toLocaleDateString("ru-RU")}
                  </span>
                </div>
                <p className="text-[#e8f5e8] text-sm leading-relaxed">{comment.content}</p>
              </>
            )}
          </div>
          <VoteButtons
            rating={comment.rating}
            onVote={(value) => onVote(comment.id, value, "comment")}
          />
        </div>

        <div className="flex items-center gap-4 mt-3">
          {isLoggedIn && (
            <button
              onClick={() => setReplying(!replying)}
              className="text-[#5a7a5a] text-xs hover:text-[#6abf6a] transition-colors"
            >
              {replying ? "Отмена" : "Ответить"}
            </button>
          )}
          
          <ActionMenu 
            onEdit={() => {
              setEditText(comment.content)
              setIsEditing(true)
            }}
            onDelete={handleDeleteComment}
            authorId={comment.user_id}
          />
        </div>

        {replying && (
          <form onSubmit={handleSubmitReply} className="mt-3">
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Напиши ответ..."
              rows={2}
              className="w-full bg-transparent backdrop-blur-md border border-[#2d4a3a] rounded-xl px-4 py-2.5 text-[#e8f5e8] placeholder-[#5a7a5a] outline-none focus:border-[#6abf6a]/60 text-sm resize-none"
            />
            <button
              type="submit"
              className="mt-2 bg-[#6abf6a] hover:bg-[#5aaf5a] text-[#060d06] font-bold text-xs px-4 py-2 rounded-full transition-all"
            >
              Отправить
            </button>
          </form>
        )}
      </div>

      {comment.replies?.map(reply => (
        <CommentItem
          key={reply.id}
          comment={reply}
          onReply={onReply}
          onVote={onVote}
          depth={depth + 1}
        />
      ))}
    </div>
  )
}

export default function ThreadPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isLoggedIn, token, user } = useAuth()
  const [thread, setThread] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [newComment, setNewComment] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState("")
  const [editContent, setEditContent] = useState("")

  async function loadData() {
    try {
      setLoading(true)

      const [threadRes, commentsRes] = await Promise.all([
        fetch(`http://localhost:8000/threads/${id}`),
        fetch(`http://localhost:8000/comments/thread/${id}`)
      ])

      if (!threadRes.ok) throw new Error("Тред не найден")

      const threadData = await threadRes.json()

      let commentsData = []
      if (commentsRes.ok) {
        const rawComments = await commentsRes.json()
        if (Array.isArray(rawComments)) {
          commentsData = rawComments
        } else if (rawComments && typeof rawComments === 'object') {
          commentsData = rawComments.items || [rawComments]
        }
      }

      setThread(threadData)
      setComments(buildCommentTree(commentsData))
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function buildCommentTree(flatComments) {
    if (!Array.isArray(flatComments)) return []

    const map = {}
    const roots = []

    flatComments.forEach(c => {
      map[c.id] = { ...c, replies: [] }
    })

    flatComments.forEach(c => {
      if (c.parent_id && map[c.parent_id]) {
        map[c.parent_id].replies.push(map[c.id])
      } else {
        roots.push(map[c.id])
      }
    })

    return roots
  }

  async function handleVote(targetId, value, type) {
    if (!isLoggedIn) return

    try {
      const endpoint = type === "thread" 
        ? `http://localhost:8000/threads/${targetId}/vote`
        : `http://localhost:8000/comments/${targetId}/vote`

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ value })
      })

      if (res.ok) {
        loadData()
      } else {
        const errData = await res.json().catch(() => ({}))
        console.error('Vote error:', res.status, errData)
      }
    } catch (err) {
      console.error(err)
    }
  }

  async function handleSubmitComment(e) {
    e.preventDefault()
    if (!newComment.trim()) return

    try {
      const res = await fetch("http://localhost:8000/comments/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          content: newComment,
          thread_id: parseInt(id)
        })
      })

      if (res.ok) {
        setNewComment("")
        loadData()
      }
    } catch (err) {
      console.error(err)
    }
  }

  async function handleDeleteThread() {
    try {
      await deleteThread(id, token);
      navigate('/');
    } catch (err) {
      console.error(err);
    }
  }

  async function handleUpdateThread(e) {
    e.preventDefault()
    try {
      const res = await fetch(`http://localhost:8000/threads/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: editTitle,
          content: editContent
        })
      })
      if (res.ok) {
        setIsEditing(false)
        loadData()
      }
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    loadData()
  }, [id])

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
            to={`/category/${thread.category_id}`}
            className="text-[#5a7a5a] text-sm hover:text-[#8fa88f] transition-colors mb-4 inline-block"
          >
            ← {thread.category?.name || "Категория"}
          </Link>

          <div className="bg-white/[0.03] backdrop-blur-md border border-[#2d4a3a]/50 rounded-2xl p-6 mb-6">
            {isEditing ? (
              <form onSubmit={handleUpdateThread}>
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-transparent border border-[#2d4a3a] rounded-xl px-4 py-2 text-[#e8f5e8] mb-3 text-xl font-bold"
                />
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  rows={5}
                  className="w-full bg-transparent border border-[#2d4a3a] rounded-xl px-4 py-2 text-[#e8f5e8] mb-3"
                />
                <div className="flex gap-2">
                  <button type="submit" className="bg-[#6abf6a] text-[#060d06] px-4 py-2 rounded-full text-sm font-bold">
                    Сохранить
                  </button>
                  <button type="button" onClick={() => setIsEditing(false)} className="text-[#5a7a5a] px-4 py-2 text-sm">
                    Отмена
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h1 className="text-2xl font-bold text-[#e8f5e8] mb-3">{thread.title}</h1>
                    <div className="flex items-center gap-3 mb-4">
                      <UserLink user={thread.user} />
                      <span className="text-[#2d4a3a] text-xs">•</span>
                      <span className="text-[#5a7a5a] text-xs">
                        {new Date(thread.created_at).toLocaleDateString("ru-RU")}
                      </span>
                      <span className="text-[#2d4a3a] text-xs">•</span>
                      <span className="text-[#5a7a5a] text-xs">{thread.views} просмотров</span>
                    </div>
                    <p className="text-[#e8f5e8] leading-relaxed">{thread.content}</p>
                  </div>
                  <VoteButtons
                    rating={thread.rating}
                    onVote={(value) => handleVote(thread.id, value, "thread")}
                  />
                </div>
      
                <ActionMenu 
                  onEdit={() => {
                    setEditTitle(thread.title)
                    setEditContent(thread.content)
                    setIsEditing(true)
                  }}
                  onDelete={handleDeleteThread}
                  authorId={thread.user_id}
                  className="mt-4 pt-4 border-t border-[#2d4a3a]/30"
                />
              </>
            )}
          </div>

          {isLoggedIn && (
            <form onSubmit={handleSubmitComment} className="mb-8">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Напиши комментарий..."
                rows={3}
                className="w-full bg-transparent backdrop-blur-md border border-[#2d4a3a] rounded-2xl px-5 py-3.5 text-[#e8f5e8] placeholder-[#5a7a5a] outline-none focus:border-[#6abf6a]/60 focus:ring-1 focus:ring-[#6abf6a]/40 transition-all text-sm resize-none"
              />
              <div className="flex justify-end mt-3">
                <button
                  type="submit"
                  className="bg-[#6abf6a] hover:bg-[#5aaf5a] text-[#060d06] font-bold text-sm px-6 py-2.5 rounded-full transition-all shadow-lg shadow-[#6abf6a]/20"
                >
                  Комментировать
                </button>
              </div>
            </form>
          )}

          <div className="mb-4">
            <h2 className="text-[#8fa88f] text-sm font-medium mb-4">
              {comments.length} {comments.length === 1 ? "комментарий" : comments.length < 5 ? "комментария" : "комментариев"}
            </h2>
          </div>

          <div className="flex flex-col gap-2">
            {comments.map(comment => (
              <CommentItem
                key={comment.id}
                comment={comment}
                onReply={loadData}
                onVote={handleVote}
              />
            ))}
          </div>

          {comments.length === 0 && (
            <div className="text-center py-8">
              <p className="text-[#5a7a5a] text-sm">Комментариев пока нет. Будь первым!</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
import React from 'react'

export default function PostList({ posts, onEdit, onDelete }) {
  if (!posts.length) return <p className="muted">No posts yet.</p>

  return (
    <div className="list">
      {posts.map(p => (
        <article key={p.id} className="card">
          <h3>{p.title}</h3>
          <p className="meta">by <strong>{p.author}</strong> • {p.createdAt} {p.updatedAt ? ` • updated ${p.updatedAt}` : ''}</p>
          <p className="content">{p.content}</p>
          <div className="actions">
            <button onClick={() => onEdit(p)}>Edit</button>
            <button onClick={() => onDelete(p.id)}>Delete</button>
          </div>
        </article>
      ))}
    </div>
  )
}

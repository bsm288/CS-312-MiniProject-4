import React, { useEffect, useState } from 'react'

export default function BlogPostForm({ initial = null, mode = 'create', defaultAuthor = '', onSubmit, onCancel }) {
  const [author, setAuthor] = useState(initial ? initial.author : defaultAuthor)
  const [title, setTitle] = useState(initial ? initial.title : '')
  const [content, setContent] = useState(initial ? initial.content : '')

  useEffect(() => {
    if (initial) {
      setAuthor(initial.author || '')
      setTitle(initial.title || '')
      setContent(initial.content || '')
    } else {
      setAuthor(defaultAuthor || '')
      setTitle('')
      setContent('')
    }
  }, [initial, defaultAuthor])

  const submit = (e) => {
    e.preventDefault()
    onSubmit({ author, title, content })
  }

  return (
    <form className="form" onSubmit={submit}>
      <div>
        <label>Author</label>
        <input value={author} onChange={e => setAuthor(e.target.value)} required />
      </div>
      <div>
        <label>Title</label>
        <input value={title} onChange={e => setTitle(e.target.value)} required />
      </div>
      <div>
        <label>Content</label>
        <textarea rows={6} value={content} onChange={e => setContent(e.target.value)} required />
      </div>
      <div className="actions">
        <button type="submit">{mode === 'edit' ? 'Save Changes' : 'Publish'}</button>
        {onCancel && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  )
}


import React, { useEffect, useState } from 'react'
import { api } from './api'
import BlogPostForm from './components/BlogPostForm'
import PostList from './components/PostList'
import Signin from './components/Signin'
import Signup from './components/Signup'

export default function App() {
  const [posts, setPosts] = useState([])
  const [editing, setEditing] = useState(null)
  const [user, setUser] = useState(null)
  const [mode, setMode] = useState('posts')

  async function load() {
    const data = await api('/posts')
    console.log('Loaded posts:', data)
    setPosts(data)
  }

  useEffect(() => {
    load()
  }, [])

  const createPost = async (data) => {
    try {
      const p = await api('/posts', {
        method: 'POST',
        headers: { 'x-user-id': user?.user_id || '' },
        body: JSON.stringify(data)
      })
      setPosts(prev => [p, ...prev])
    } catch (err) {
      alert(err.message || 'Failed to create post')
    }
  }

  const updatePost = async (id, data) => {
    try {
      const p = await api(`/posts/${id}`, {
        method: 'PUT',
        headers: { 'x-user-id': user?.user_id || '' },
        body: JSON.stringify(data)
      })
      setPosts(prev => prev.map(x => x.id === id ? p : x))
      setEditing(null)
    } catch (err) {
      alert(err.message || 'Failed to update post')
    }
  }

  const deletePost = async (id) => {
    try {
      await api(`/posts/${id}`, {
        method: 'DELETE',
        headers: { 'x-user-id': user?.user_id || '' }
      })
      setPosts(prev => prev.filter(x => x.id !== id))
    } catch (err) {
      alert(err.message || 'Failed to delete post')
    }
  }

  return (
    <div className="container">
      <header className="topbar">
        <h1>Mini Blog</h1>
        <nav>
          <button onClick={() => setMode('posts')}>Home</button>
          {!user && <button onClick={() => setMode('signin')}>Sign in</button>}
          {!user && <button onClick={() => setMode('signup')}>Sign up</button>}
          {user && <span className="welcome">Welcome, {user.name || user.user_id}</span>}
        </nav>
      </header>

      {mode === 'signin' && <Signin onAuthed={u => { setUser(u); setMode('posts') }} />}
      {mode === 'signup' && <Signup onAuthed={u => { setUser(u); setMode('posts') }} />}

      {mode === 'posts' && (
        <>
          <section className="card">
            <h2>{editing ? 'Edit Post' : 'Create a Post'}</h2>
            {!user && <p className="muted">Sign in to create, edit, or delete posts.</p>}
            <BlogPostForm
              initial={editing || null}
              mode={editing ? 'edit' : 'create'}
              defaultAuthor={user ? (user.name || user.user_id) : ''}
              onSubmit={data => editing ? updatePost(editing.id, data) : createPost(data)}
              onCancel={() => setEditing(null)}
            />
          </section>

          <section>
            <h2>Posts</h2>
            <PostList
              posts={posts}
              onEdit={setEditing}
              onDelete={deletePost}
              user={user}
            />
          </section>
        </>
      )}
    </div>
  )
}


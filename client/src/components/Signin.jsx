import React, { useState } from 'react'
import { api } from '../api'

export default function Signin({ onAuthed }) {
  const [user_id, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await api('/signin', { method: 'POST', body: JSON.stringify({ user_id, password }) })
      onAuthed(res.user)
    } catch (err) {
      setError(err.message || 'Signin failed')
    }
  }

  return (
    <div className="auth">
      <h2>Sign in</h2>
      <form onSubmit={submit}>
        <label>User ID</label>
        <input value={user_id} onChange={e => setUserId(e.target.value)} required />
        <label>Password</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
        <button>Sign in</button>
      </form>
      {error && <p className="error">{error}</p>}
    </div>
  )
}

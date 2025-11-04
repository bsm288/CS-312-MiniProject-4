const express = require('express')
const path = require('path')
const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.text({ type: 'text/*' }))
app.use((req, res, next) => {
  if (typeof req.body === 'string') {
    const s = req.body.trim()
    if (s.startsWith('{') || s.startsWith('[')) {
      try { req.body = JSON.parse(s) } catch { req.body = {} }
    }
  }
  next()
})

let posts = []
let nextId = 1
const users = new Map()

app.get('/api/posts', (req, res) => {
  res.json(posts)
})

app.post('/api/posts', (req, res) => {
  const userId = req.get('x-user-id') || req.get('X-User-Id') || ''
  const b = req.body || {}
  const title = typeof b.title === 'string' ? b.title.trim() : ''
  const content = typeof b.content === 'string' ? b.content.trim() : ''
  const authorRaw = typeof b.author === 'string' ? b.author.trim() : ''
  if (!userId) return res.status(401).send('Not signed in')
  if (!title || !content) return res.status(400).send('Missing fields')
  const user = users.get(userId)
  const resolvedAuthor = authorRaw || (user && (user.name || user.user_id)) || userId
  const post = {
    id: nextId++,
    author: resolvedAuthor,
    title,
    content,
    ownerUserId: userId,
    createdAt: new Date().toLocaleString()
  }
  posts.unshift(post)
  res.json(post)
})

app.put('/api/posts/:id', (req, res) => {
  const userId = req.get('x-user-id') || req.get('X-User-Id') || ''
  const id = Number(req.params.id)
  const i = posts.findIndex(p => p.id === id)
  if (i === -1) return res.status(404).send('Not found')
  if (!userId || posts[i].ownerUserId !== userId) return res.status(403).send('Forbidden')
  const b = req.body || {}
  const title = typeof b.title === 'string' ? b.title.trim() : ''
  const content = typeof b.content === 'string' ? b.content.trim() : ''
  const authorRaw = typeof b.author === 'string' ? b.author.trim() : ''
  if (!title || !content) return res.status(400).send('Missing fields')
  const user = users.get(userId)
  const resolvedAuthor = authorRaw || (user && (user.name || user.user_id)) || userId
  posts[i] = {
    ...posts[i],
    author: resolvedAuthor,
    title,
    content,
    updatedAt: new Date().toLocaleString()
  }
  res.json(posts[i])
})

app.delete('/api/posts/:id', (req, res) => {
  const userId = req.get('x-user-id') || req.get('X-User-Id') || ''
  const id = Number(req.params.id)
  const i = posts.findIndex(p => p.id === id)
  if (i === -1) return res.status(404).send('Not found')
  if (!userId || posts[i].ownerUserId !== userId) return res.status(403).send('Forbidden')
  posts.splice(i, 1)
  res.json({ ok: true })
})

app.post('/api/signup', (req, res) => {
  const b = req.body || {}
  const user_id = typeof b.user_id === 'string' ? b.user_id.trim() : ''
  const password = typeof b.password === 'string' ? b.password.trim() : ''
  const name = typeof b.name === 'string' ? b.name.trim() : ''
  if (!user_id || !password || !name) return res.status(400).send('Missing fields')
  if (users.has(user_id)) return res.status(409).send('User exists')
  const user = { user_id, password, name }
  users.set(user_id, user)
  res.json({ user: { user_id, name } })
})

app.post('/api/signin', (req, res) => {
  const b = req.body || {}
  const user_id = typeof b.user_id === 'string' ? b.user_id.trim() : ''
  const password = typeof b.password === 'string' ? b.password.trim() : ''
  const user = users.get(user_id)
  if (!user || user.password !== password) return res.status(401).send('Invalid credentials')
  res.json({ user: { user_id: user.user_id, name: user.name } })
})

const clientDist = path.join(__dirname, 'client', 'dist')
app.use(express.static(clientDist))
app.use((req, res) => {
  const indexPath = path.join(clientDist, 'index.html')
  res.sendFile(indexPath, err => {
    if (err) res.status(404).send('Not found')
  })
})

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`)
})

import { useState, useEffect, useCallback } from 'react'
import api from '../api/axiosInstance'
import Navbar from '../components/Navbar'
import toast from 'react-hot-toast'

function CopyIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
      <rect x="5" y="5" width="9" height="9" rx="2" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M11 5V3a2 2 0 00-2-2H3a2 2 0 00-2 2v6a2 2 0 002 2h2" stroke="currentColor" strokeWidth="1.5"/>
    </svg>
  )
}

function LinkIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M6.5 9.5a4.5 4.5 0 006.364 0l1.5-1.5a4.5 4.5 0 00-6.364-6.364L7 3.636" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M9.5 6.5a4.5 4.5 0 00-6.364 0L1.636 8A4.5 4.5 0 008 14.364L9 13.364" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
      <path d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 10h8l1-10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function ExternalIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
      <path d="M7 3H3a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M10 2h4v4M14 2L8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function UrlCard({ url, onDelete, index }) {
  const [copied, setCopied] = useState(false)
  const shortUrl = `http://localhost:8080/${url.shortCode}`

  const copy = () => {
    navigator.clipboard.writeText(shortUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast.success('Copied!')
  }

  const open = () => window.open(shortUrl, '_blank')

  const formatDate = (d) => {
    if (!d) return ''
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  return (
    <div
      className="link-card opacity-0 animate-fade-up"
      style={{ animationDelay: `${index * 60}ms`, animationFillMode: 'forwards' }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-md bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
            <LinkIcon />
          </div>
          <button
            onClick={copy}
            className="font-mono text-sm text-accent-light hover:text-white transition-colors truncate text-left"
          >
            {shortUrl.replace('http://', '')}
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={copy}
            className="btn-ghost flex items-center gap-1.5 py-1.5 px-2.5"
            title="Copy link"
          >
            <CopyIcon />
            <span className="text-xs">{copied ? 'Copied!' : 'Copy'}</span>
          </button>
          <button
            onClick={open}
            className="btn-ghost py-1.5 px-2.5"
            title="Open link"
          >
            <ExternalIcon />
          </button>
          <button
            onClick={() => onDelete(url.id)}
            className="btn-danger flex items-center gap-1.5"
            title="Delete"
          >
            <TrashIcon />
          </button>
        </div>
      </div>

      <p className="text-text-muted text-xs font-body truncate mb-3 pl-8">
        {url.longUrl}
      </p>

      <div className="flex items-center gap-4 pl-8">
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-accent/60" />
          <span className="text-xs text-text-muted font-body">
            {url.clickCount ?? 0} clicks
          </span>
        </div>
        {url.createdAt && (
          <span className="text-xs text-text-muted font-body">{formatDate(url.createdAt)}</span>
        )}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [urls, setUrls] = useState([])
  const [loading, setLoading] = useState(true)
  const [urlInput, setUrlInput] = useState('')
  const [shortening, setShortening] = useState(false)
  const [newShortUrl, setNewShortUrl] = useState(null)
  const [search, setSearch] = useState('')

  const fetchUrls = useCallback(async () => {
    try {
      const res = await api.get('/urls')
      setUrls(Array.isArray(res.data) ? res.data : res.data?.data || [])
    } catch {
      toast.error('Could not load links.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchUrls() }, [fetchUrls])

  const shorten = async (e) => {
    e.preventDefault()
    if (!urlInput.trim()) return toast.error('Please enter a URL.')
    if (!urlInput.startsWith('http')) return toast.error('URL must start with http:// or https://')
    setShortening(true)
    setNewShortUrl(null)
    try {
      const res = await api.post('/urls/shorten', { longUrl: urlInput })
      const code = res.data.shortCode || res.data.shortUrl || ''
      setNewShortUrl(`http://localhost:8080/${code}`)
      setUrlInput('')
      fetchUrls()
      toast.success('URL shortened!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to shorten URL.')
    } finally {
      setShortening(false)
    }
  }

  const deleteUrl = async (id) => {
    try {
      await api.delete(`/urls/${id}`)
      setUrls((prev) => prev.filter((u) => u.id !== id))
      toast.success('Link deleted.')
    } catch {
      toast.error('Delete failed.')
    }
  }

  const copyNew = () => {
    if (!newShortUrl) return
    navigator.clipboard.writeText(newShortUrl)
    toast.success('Copied!')
  }

  const filtered = urls.filter((u) =>
    !search || u.longUrl?.toLowerCase().includes(search.toLowerCase()) ||
    u.shortCode?.toLowerCase().includes(search.toLowerCase())
  )

  const totalClicks = urls.reduce((sum, u) => sum + (u.clickCount ?? 0), 0)

  return (
    <div className="min-h-screen grid-bg">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
          {[
            { label: 'Total Links', value: urls.length },
            { label: 'Total Clicks', value: totalClicks },
            { label: 'This Month', value: urls.filter(u => {
              if (!u.createdAt) return false
              const d = new Date(u.createdAt)
              const now = new Date()
              return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
            }).length },
          ].map((stat, i) => (
            <div
              key={stat.label}
              className="glass-card rounded-xl p-4 opacity-0 animate-fade-up"
              style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'forwards' }}
            >
              <p className="text-xs text-text-muted font-mono uppercase tracking-widest mb-1">{stat.label}</p>
              <p className="text-2xl font-sans font-bold text-text-primary">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Shorten form */}
        <div
          className="glass-card rounded-2xl p-6 mb-8 opacity-0 animate-fade-up"
          style={{ animationDelay: '240ms', animationFillMode: 'forwards' }}
        >
          <p className="text-xs text-text-muted font-mono uppercase tracking-widest mb-4">// shorten a url</p>

          <form onSubmit={shorten} className="flex gap-3">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://your-very-long-url.com/goes/right/here"
              className="input-base flex-1"
            />
            <button
              type="submit"
              disabled={shortening}
              className="btn-primary whitespace-nowrap"
            >
              {shortening ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span className="hidden sm:inline">Shortening...</span>
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  <span className="hidden sm:inline">Shorten</span>
                </span>
              )}
            </button>
          </form>

          {newShortUrl && (
            <div className="mt-4 flex items-center justify-between gap-3 bg-accent/5 border border-accent/20 rounded-xl px-4 py-3 animate-slide-in">
              <span className="font-mono text-sm text-accent-light truncate">{newShortUrl}</span>
              <button onClick={copyNew} className="btn-ghost py-1.5 flex items-center gap-1.5 shrink-0">
                <CopyIcon />
                <span className="text-xs">Copy</span>
              </button>
            </div>
          )}
        </div>

        {/* Links list */}
        <div
          className="opacity-0 animate-fade-up"
          style={{ animationDelay: '320ms', animationFillMode: 'forwards' }}
        >
          <div className="flex items-center justify-between mb-4 gap-3">
            <p className="text-xs text-text-muted font-mono uppercase tracking-widest shrink-0">// your links</p>
            <div className="flex items-center gap-3">
              {urls.length > 0 && (
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search..."
                  className="input-base py-2 text-xs w-40 sm:w-52"
                />
              )}
              <span className="tag shrink-0">{filtered.length}</span>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16 gap-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full bg-accent/60 animate-bounce"
                  style={{ animationDelay: `${i * 150}ms` }}
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-bg-card border border-border mb-4">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M13.5 6.5a4.5 4.5 0 016.364 0l1.5 1.5a4.5 4.5 0 01-6.364 6.364L13.5 13" stroke="#55556a" strokeWidth="1.5" strokeLinecap="round"/>
                  <path d="M10.5 17.5a4.5 4.5 0 01-6.364 0l-1.5-1.5a4.5 4.5 0 016.364-6.364L10.5 11" stroke="#55556a" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <p className="text-text-muted text-sm font-body">
                {search ? 'No links match your search.' : 'No links yet. Shorten your first URL above.'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filtered.map((url, i) => (
                <UrlCard key={url.id} url={url} onDelete={deleteUrl} index={i} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

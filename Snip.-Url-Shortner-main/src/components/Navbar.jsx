import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-bg-primary/80 backdrop-blur-xl">
      <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent/20 border border-accent/30 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M6 2L10 8L6 14" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 8H10" stroke="#818cf8" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <span className="font-sans font-bold text-lg text-text-primary tracking-tight">
            snip<span className="text-accent">.</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <span className="text-xs text-text-muted font-mono hidden sm:block">
              {user.email}
            </span>
          )}
          <button
            onClick={handleLogout}
            className="btn-ghost text-xs"
          >
            Sign out
          </button>
        </div>
      </div>
    </nav>
  )
}

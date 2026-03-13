import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullname: '', email: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    if (!form.fullname || !form.email || !form.password) return toast.error('Please fill in all fields.')
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters.')
    if (form.password !== form.confirm) return toast.error('Passwords do not match.')
    setLoading(true)
    try {
      await register(form.fullname, form.email, form.password)
      toast.success('Account created! Please sign in.')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid-bg flex items-center justify-center px-4">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-sm animate-fade-up">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 mb-5 glow-accent">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M9 3L15 12L9 21" stroke="#818cf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M3 12H15" stroke="#818cf8" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
          </div>
          <h1 className="font-sans font-bold text-3xl text-text-primary tracking-tight mb-1">
            snip<span className="text-accent">.</span>
          </h1>
          <p className="text-text-secondary text-sm font-body">Short links, long reach.</p>
        </div>

        <div className="glass-card rounded-2xl p-7">
          <h2 className="font-sans font-semibold text-lg text-text-primary mb-6">Create account</h2>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs text-text-muted uppercase tracking-widest mb-2 font-mono">Full Name</label>
              <input name="fullname" type="text" value={form.fullname} onChange={handle}
                placeholder="John Doe" className="input-base" autoComplete="name" />
            </div>
            <div>
              <label className="block text-xs text-text-muted uppercase tracking-widest mb-2 font-mono">Email</label>
              <input name="email" type="email" value={form.email} onChange={handle}
                placeholder="you@example.com" className="input-base" autoComplete="email" />
            </div>
            <div>
              <label className="block text-xs text-text-muted uppercase tracking-widest mb-2 font-mono">Password</label>
              <input name="password" type="password" value={form.password} onChange={handle}
                placeholder="Min 6 characters" className="input-base" />
            </div>
            <div>
              <label className="block text-xs text-text-muted uppercase tracking-widest mb-2 font-mono">Confirm Password</label>
              <input name="confirm" type="password" value={form.confirm} onChange={handle}
                placeholder="••••••••" className="input-base" />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating...
                </span>
              ) : 'Create account'}
            </button>
          </form>
        </div>

        <p className="text-center text-text-muted text-sm mt-5 font-body">
          Already have an account?{' '}
          <Link to="/login" className="text-accent-light hover:text-white transition-colors">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
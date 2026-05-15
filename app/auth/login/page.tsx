'use client'

import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { FormEvent, useState, Suspense } from 'react'

function LoginForm() {
  const searchParams = useSearchParams()
  const redirectParam = searchParams.get('redirect') || '/'
  const redirectTo = redirectParam.startsWith('/') ? redirectParam : '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')
    const supabase = createClient()

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })

    if (signInError) {
      setError(signInError.message)
      setLoading(false)
      return
    }

    window.location.href = redirectTo
  }

  const sendMagicLink = async () => {
    setLoading(true)
    setError('')
    setMessage('')
    const supabase = createClient()

    const callbackUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`
    const { error: signInError } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: callbackUrl },
    })

    if (signInError) {
      setError(signInError.message)
      setLoading(false)
      return
    }

    setMessage('Check your email for the sign in link.')
    setLoading(false)
  }

  return (
    <section className="w-full max-w-md rounded-2xl border border-border bg-card p-8">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <p className="mt-2 text-sm text-muted-foreground">Use your email and password or a magic link.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <label className="block text-sm font-medium">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
            placeholder="you@example.com"
          />
        </label>

        <label className="block text-sm font-medium">
          Password
          <input
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
            placeholder="Your password"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-foreground text-background py-2.5 text-sm font-medium disabled:opacity-50"
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
        <button
          type="button"
          disabled={loading || !email}
          onClick={sendMagicLink}
          className="w-full rounded-lg border border-border py-2.5 text-sm font-medium disabled:opacity-50"
        >
          {loading ? 'Sending...' : 'Send magic link'}
        </button>
      </form>
      {message && <p className="mt-4 text-sm text-green-600">{message}</p>}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      <p className="mt-6 text-sm text-muted-foreground">
        Need an account?{' '}
        <Link href={`/auth/sign-up?redirect=${encodeURIComponent(redirectTo)}`} className="underline">
          Sign up
        </Link>
      </p>
    </section>
  )
}

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <Suspense fallback={
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 animate-pulse">
          <div className="h-8 bg-muted rounded w-32 mb-4" />
          <div className="space-y-4">
            <div className="h-10 bg-muted rounded" />
            <div className="h-10 bg-muted rounded" />
            <div className="h-10 bg-muted rounded" />
          </div>
        </div>
      }>
        <LoginForm />
      </Suspense>
    </main>
  )
}

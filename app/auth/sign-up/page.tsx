'use client'

import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { FormEvent, useState, Suspense } from 'react'

function SignUpForm() {
  const searchParams = useSearchParams()
  const redirectParam = searchParams.get('redirect') || '/'
  const redirectTo = redirectParam.startsWith('/') ? redirectParam : '/'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')
    const supabase = createClient()
    const callbackUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: callbackUrl,
        data: { full_name: fullName },
      },
    })

    if (signUpError) {
      setError(signUpError.message)
      setLoading(false)
      return
    }

    setMessage('Account created. Check your email to confirm your account.')
    setLoading(false)
  }

  return (
    <section className="w-full max-w-md rounded-2xl border border-border bg-card p-8">
      <h1 className="text-2xl font-semibold">Create account</h1>
      <p className="mt-2 text-sm text-muted-foreground">Sign up with email and password.</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <label className="block text-sm font-medium">
          Full name
          <input
            type="text"
            required
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
            placeholder="Jane Doe"
          />
        </label>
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
            minLength={6}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2"
            placeholder="At least 6 characters"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-foreground text-background py-2.5 text-sm font-medium disabled:opacity-50"
        >
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>
      {message && <p className="mt-4 text-sm text-green-600">{message}</p>}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      <p className="mt-6 text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href={`/auth/login?redirect=${encodeURIComponent(redirectTo)}`} className="underline">
          Sign in
        </Link>
      </p>
    </section>
  )
}

export default function SignUpPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <Suspense fallback={
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 animate-pulse">
          <div className="h-8 bg-muted rounded w-40 mb-4" />
          <div className="space-y-4">
            <div className="h-10 bg-muted rounded" />
            <div className="h-10 bg-muted rounded" />
            <div className="h-10 bg-muted rounded" />
            <div className="h-10 bg-muted rounded" />
          </div>
        </div>
      }>
        <SignUpForm />
      </Suspense>
    </main>
  )
}

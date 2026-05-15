import Link from 'next/link'

export default function AuthErrorPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <section className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center">
        <h1 className="text-2xl font-semibold">Authentication failed</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The login link is invalid or expired. Please try signing in again.
        </p>
        <Link
          href="/auth/login"
          className="mt-6 inline-flex rounded-lg bg-foreground text-background px-4 py-2 text-sm font-medium"
        >
          Try again
        </Link>
      </section>
    </main>
  )
}

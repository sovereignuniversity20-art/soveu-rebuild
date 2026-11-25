/**
 * Shared shell for SignUp/LogIn -- a centered card on the plain onyx
 * background (StarField/Grain already render behind every route via
 * App.jsx, so this stays simple rather than re-implementing texture).
 */
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-6 py-20">
      <div className="w-full max-w-sm">
        <h1 className="text-center text-3xl uppercase tracking-wide text-[var(--color-paper)]" style={{ fontFamily: 'var(--font-impact)' }}>
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-center text-sm text-[var(--color-titanium)]">
            {subtitle}
          </p>
        )}
        <div className="mt-8 rounded-sm border border-[var(--color-gold)]/20 bg-[var(--color-onyx-2)]/60 p-6 backdrop-blur-sm">
          {children}
        </div>
      </div>
    </div>
  )
}

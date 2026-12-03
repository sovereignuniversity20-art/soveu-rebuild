import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import AuthLayout from '../auth/AuthLayout'

/**
 * DEV ONLY (2026-12-03). Clickable draft of the parental consent flow, for
 * Hero and her attorney to review before anything is built for real. It is
 * not wired to Supabase: nothing typed here is saved or sent anywhere.
 * App.jsx registers /preview-consent only when import.meta.env.DEV is true,
 * so this file is not in the production build.
 *
 * Design (see claude/soveu-vault-integration-plan.md, item 6): the parent or
 * guardian holds the account; scholars are nickname-only profiles under it.
 * Words in [brackets] are placeholders the attorney or Hero must fill.
 *
 * Visit /preview-consent?screen=1 through 8.
 */

const SCREENS = [
  'Age check',
  'Under 18',
  'Parent account',
  'Notice to parents',
  'Permission',
  'Add a scholar',
  "Who's learning?",
  'Family dashboard',
]

const gold = 'text-[var(--color-gold)]'
const body = 'text-sm leading-relaxed text-[var(--color-titanium)]'
const primaryBtn =
  'w-full rounded-sm bg-[var(--color-gold)] py-3 text-sm font-medium tracking-wide text-[var(--color-ink-on-gold)] transition-colors hover:bg-[var(--color-gold-bright)] disabled:opacity-40'
const quietBtn =
  'w-full rounded-sm border border-[var(--color-titanium)]/30 py-3 text-sm text-[var(--color-titanium)] hover:border-[var(--color-gold)]/50'

function Label({ children }) {
  return <span className="mb-1 block text-xs uppercase tracking-wide text-[var(--color-titanium)]">{children}</span>
}

function Input({ label, hint, ...rest }) {
  return (
    <label className="block">
      <Label>{label}</Label>
      <input
        className="w-full rounded-sm border border-[var(--color-titanium)]/30 bg-[var(--color-onyx)] px-3 py-2 text-sm text-[var(--color-paper)] outline-none focus:border-[var(--color-gold)]"
        {...rest}
      />
      {hint && <span className="mt-1 block text-xs text-[var(--color-titanium)]/70">{hint}</span>}
    </label>
  )
}

function Select({ label, options, ...rest }) {
  return (
    <label className="block">
      {label && <Label>{label}</Label>}
      <select
        className="w-full rounded-sm border border-[var(--color-titanium)]/30 bg-[var(--color-onyx)] px-2 py-2 text-sm text-[var(--color-paper)] outline-none focus:border-[var(--color-gold)]"
        {...rest}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  )
}

function Check({ children, defaultChecked = false }) {
  return (
    <label className="flex items-start gap-3 text-sm leading-relaxed text-[var(--color-titanium)]">
      <input type="checkbox" defaultChecked={defaultChecked} className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-gold)]" />
      <span>{children}</span>
    </label>
  )
}

function Section({ title, children }) {
  return (
    <section className="border-t border-[var(--color-titanium)]/15 pt-4">
      <h2 className="mb-2 font-serif text-base text-[var(--color-paper)]">{title}</h2>
      {children}
    </section>
  )
}

function AgeCheck({ go }) {
  return (
    <AuthLayout title="Create your family account" subtitle="A parent or guardian sets up SoveU for the family.">
      <div className="space-y-5">
        <p className={body}>
          SoveU accounts belong to a parent or legal guardian. Your scholars learn under your account with their own
          profile, so they never need an email address or password of their own.
        </p>
        <fieldset>
          <legend className="mb-1 text-xs uppercase tracking-wide text-[var(--color-titanium)]">Your date of birth</legend>
          <div className="grid grid-cols-3 gap-2">
            <Select aria-label="Month" options={['Month', 'January', 'February', 'March', '...']} />
            <Select aria-label="Day" options={['Day', '1', '2', '3', '...']} />
            <Select aria-label="Year" options={['Year', '2026', '2025', '...', '1940']} />
          </div>
          <p className="mt-2 text-xs text-[var(--color-titanium)]/70">
            We use this only to check that you are 18 or older. We do not save it.
          </p>
        </fieldset>
        <button type="button" className={primaryBtn} onClick={() => go(2)}>
          Continue
        </button>
        <button type="button" className="w-full text-xs text-[var(--color-titanium)]/60 underline" onClick={() => go(1)}>
          (Preview: show what someone under 18 sees)
        </button>
        <p className="text-center text-sm text-[var(--color-titanium)]">
          Already have an account? <span className={gold}>Log in</span>
        </p>
      </div>
    </AuthLayout>
  )
}

function UnderEighteen() {
  return (
    <AuthLayout title="Ask a parent or guardian">
      <div className="space-y-5">
        <p className={body}>
          SoveU accounts are set up by a parent or guardian. Ask an adult in your family to visit SoveU and create your
          family account. Then they can add you as a scholar, and you can start learning.
        </p>
        <p className="text-xs text-[var(--color-titanium)]/70">Nothing you entered was saved.</p>
        <Link to="/" className={`${quietBtn} block text-center`}>
          Back to home
        </Link>
      </div>
    </AuthLayout>
  )
}

function ParentAccount({ go }) {
  return (
    <AuthLayout title="Your parent account" subtitle="Step 1 of 3">
      <div className="space-y-4">
        <Input label="Your name" autoComplete="name" />
        <Input label="Email" type="email" autoComplete="email" />
        <Input label="Password" type="password" autoComplete="new-password" />
        <Input label="Confirm password" type="password" autoComplete="new-password" />
        <Select label="You are the scholar's" options={['Parent', 'Legal guardian']} />
        <Check>
          I agree to the <span className={gold}>Terms of Use</span> and have read the{' '}
          <span className={gold}>Privacy Policy</span>.
        </Check>
        <button type="button" className={primaryBtn} onClick={() => go(3)}>
          Continue to the notice for parents
        </button>
      </div>
    </AuthLayout>
  )
}

const COLLECT = [
  ['A nickname you choose', 'To show which scholar is learning', 'Every path'],
  ['Lesson progress and settings', 'To pick up where your scholar left off (kept on your device)', 'Every path'],
  ['Written answers, quiz results, System Web, and activity results', "To save your scholar's work in their vault", 'The Rooted Collective and The Vanguard'],
  ['Uploads: photos, drawings, voice or video (coming later)', 'To save projects, only with your separate permission', 'The Rooted Collective and The Vanguard'],
  ['A sign-in token in the browser and basic security logs', 'To keep the account signed in and secure', 'Every path'],
]

const PROVIDERS = [
  ['Supabase', 'Stores accounts, sign-in, and saved work'],
  ['Cloudflare', 'Hosts the website and, later, stores uploads'],
  ['Stripe', "Processes payments for paid paths. Stripe receives your payment details, never your scholar's information."],
]

function Notice({ go }) {
  return (
    <AuthLayout title="Before your scholar starts" subtitle="Step 2 of 3: Notice to parents">
      <div className="space-y-5">
        <p className={body}>
          We need your permission before we collect any information from your scholar. Here is exactly what we collect,
          why, and who helps us store it. If you don't give permission, we won't collect, use, or share anything from
          your scholar.
        </p>
        <Section title="What we collect from your scholar">
          <ul className="space-y-3">
            {COLLECT.map(([what, why, who]) => (
              <li key={what} className="text-sm leading-relaxed">
                <span className="block text-[var(--color-paper)]">{what}</span>
                <span className="block text-[var(--color-titanium)]">{why}</span>
                <span className="block text-xs text-[var(--color-gold)]/80">{who}</span>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Who helps us run SoveU">
          <ul className="space-y-2">
            {PROVIDERS.map(([name, what]) => (
              <li key={name} className="text-sm leading-relaxed text-[var(--color-titanium)]">
                <span className="text-[var(--color-paper)]">{name}:</span> {what}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-[var(--color-titanium)]/70">
            These companies work for SoveU and may use your scholar's information only to run SoveU.
          </p>
        </Section>
        <Section title="What we never do">
          <p className={body}>
            We do not sell your scholar's information, show them ads, or use their work to train AI. We do not share it
            with anyone else. If that ever changes, we will ask for your separate permission first, and you can say no
            and still use SoveU.
          </p>
        </Section>
        <Section title="How long we keep it">
          <p className={body}>
            We keep your scholar's saved work while your account is open. When you delete it or close your account, we
            delete it within [30] days. Read our <span className={gold}>data retention policy</span>.
          </p>
        </Section>
        <Section title="Your rights as a parent">
          <p className={body}>
            At any time, you can review everything we have saved about your scholar, download it, ask us to delete it,
            and stop us from collecting more. Use your Family dashboard or contact us.
          </p>
        </Section>
        <Section title="Contact us">
          <p className={body}>
            [Legal name of SoveU's company]
            <br />
            [Mailing address]
            <br />
            [Phone number] · [Email address]
          </p>
          <p className="mt-2 text-sm">
            <span className={gold}>Read the full Privacy Policy</span>
          </p>
        </Section>
        <p className="text-xs text-[var(--color-titanium)]/70">
          If you don't finish giving permission within [14] days, we will delete the information from this signup.
        </p>
        <button type="button" className={primaryBtn} onClick={() => go(4)}>
          Continue to permission
        </button>
      </div>
    </AuthLayout>
  )
}

function Permission({ go }) {
  return (
    <AuthLayout title="Give your permission" subtitle="Step 3 of 3">
      <div className="space-y-5">
        <Check>
          I am this scholar's parent or legal guardian, and I give SoveU permission to collect and use my scholar's
          information as described in the <span className={gold}>notice to parents</span>.
        </Check>
        <Section title="Separate choices (optional)">
          <p className="mb-3 text-xs text-[var(--color-titanium)]/70">
            These are off unless you turn them on. Saying no does not change anything else.
          </p>
          <div className="space-y-3">
            <Check>
              <span className="text-[var(--color-paper)]">Uploads (coming later).</span> Let my scholar upload photos,
              drawings, and voice or video recordings to their vault. Photos and recordings can show their face or voice.
            </Check>
            <Check>
              <span className="text-[var(--color-paper)]">Scholar Gallery (coming later).</span> Let SoveU show work I
              choose to other SoveU families. I approve each piece first.
            </Check>
          </div>
        </Section>
        <Section title="Confirm you're the parent">
          <p className={body}>
            The law asks us to make sure the person giving permission is really the parent. [Verification method chosen
            with our attorney: for example, a confirmation email plus a follow-up, or a card check through Stripe.]
          </p>
        </Section>
        <button type="button" className={primaryBtn} onClick={() => go(5)}>
          Verify and give permission
        </button>
        <p className="text-xs text-[var(--color-titanium)]/70">
          You can change these choices or withdraw your permission at any time in your Family dashboard.
        </p>
      </div>
    </AuthLayout>
  )
}

const COLORS = ['#c9a227', '#6cc3e6', '#d1495b', '#7b5ea7', '#3aa17e', '#e07a3f']

function AddScholar({ go }) {
  const [color, setColor] = useState(COLORS[0])
  return (
    <AuthLayout title="Add a scholar">
      <div className="space-y-5">
        <Input label="Nickname" hint="A first name or nickname. Please don't use your scholar's full name." />
        <fieldset>
          <legend className="mb-2 text-xs uppercase tracking-wide text-[var(--color-titanium)]">Profile color</legend>
          <div className="flex gap-3">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Color ${c}`}
                aria-pressed={color === c}
                onClick={() => setColor(c)}
                className={`h-8 w-8 rounded-full border-2 ${color === c ? 'border-[var(--color-paper)]' : 'border-transparent'}`}
                style={{ background: c }}
              />
            ))}
          </div>
        </fieldset>
        <Input
          label="Profile lock (optional)"
          inputMode="numeric"
          maxLength={4}
          placeholder="4 digits"
          hint="Your scholar enters this to open their profile, so siblings can't open each other's work."
        />
        <button type="button" className={primaryBtn} onClick={() => go(6)}>
          Add scholar
        </button>
        <p className="text-center text-xs text-[var(--color-titanium)]/70">You can add more scholars at any time.</p>
      </div>
    </AuthLayout>
  )
}

function WhoIsLearning({ go }) {
  const people = [
    ['Amara', '#c9a227'],
    ['Kofi', '#6cc3e6'],
  ]
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-20">
      <h1 className="text-center text-3xl uppercase tracking-wide text-[var(--color-paper)]" style={{ fontFamily: 'var(--font-impact)' }}>
        Who's learning today?
      </h1>
      <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3">
        {people.map(([name, c]) => (
          <button key={name} type="button" className="flex flex-col items-center gap-3">
            <span className="flex h-24 w-24 items-center justify-center rounded-full font-serif text-3xl text-[var(--color-onyx)]" style={{ background: c }}>
              {name[0]}
            </span>
            <span className="text-sm text-[var(--color-paper)]">{name}</span>
          </button>
        ))}
        <button type="button" onClick={() => go(7)} className="flex flex-col items-center gap-3">
          <span className="flex h-24 w-24 items-center justify-center rounded-full border border-[var(--color-gold)]/50 text-sm text-[var(--color-gold)]">
            Parent
          </span>
          <span className="text-sm text-[var(--color-titanium)]">Family dashboard</span>
        </button>
      </div>
      <p className="mt-10 max-w-xs text-center text-xs text-[var(--color-titanium)]/70">
        Scholars only see their own work. The Family dashboard asks for your password.
      </p>
    </div>
  )
}

function Dashboard() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-20">
      <h1 className="text-3xl uppercase tracking-wide text-[var(--color-paper)]" style={{ fontFamily: 'var(--font-impact)' }}>
        Family dashboard
      </h1>
      <div className="mt-8 space-y-4">
        {[
          ['Amara', '#c9a227', 12],
          ['Kofi', '#6cc3e6', 5],
        ].map(([name, c, n]) => (
          <div key={name} className="rounded-sm border border-[var(--color-gold)]/20 bg-[var(--color-onyx-2)]/60 p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full font-serif text-[var(--color-onyx)]" style={{ background: c }}>
                {name[0]}
              </span>
              <div>
                <p className="text-[var(--color-paper)]">{name}</p>
                <p className="text-xs text-[var(--color-titanium)]">{n} saved entries</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              {['Review saved work', 'Download', 'Delete all saved work'].map((a) => (
                <span key={a} className="rounded-sm border border-[var(--color-titanium)]/30 px-3 py-2 text-[var(--color-titanium)]">
                  {a}
                </span>
              ))}
            </div>
            <div className="mt-4 space-y-2">
              <Check>Uploads (coming later)</Check>
              <Check>Scholar Gallery (coming later)</Check>
            </div>
            <p className="mt-4 text-xs text-red-300/80">
              Withdraw permission for {name}. This deletes their saved work and stops all collection.
            </p>
          </div>
        ))}
      </div>
      <div className="mt-8 space-y-2 border-t border-[var(--color-titanium)]/15 pt-6 text-sm text-[var(--color-titanium)]">
        <p>
          <span className={gold}>Add a scholar</span> · <span className={gold}>Change my email or password</span>
        </p>
        <p>
          <span className={gold}>Contact SoveU</span> about your family's information
        </p>
        <p className="text-xs text-red-300/80">Close our family account and delete everything</p>
      </div>
    </div>
  )
}

export default function ConsentPrototype() {
  const [params, setParams] = useSearchParams()
  const screen = Math.min(Math.max(Number(params.get('screen')) || 1, 1), SCREENS.length) - 1
  const go = (i) => {
    setParams({ screen: String(i + 1) })
    window.scrollTo(0, 0)
  }
  const views = [AgeCheck, UnderEighteen, ParentAccount, Notice, Permission, AddScholar, WhoIsLearning, Dashboard]
  const View = views[screen]
  return (
    <div>
      <div className="mx-auto mt-24 max-w-2xl px-6">
        <p className="rounded-sm border border-dashed border-[var(--color-gold)]/50 px-3 py-2 text-xs text-[var(--color-gold)]">
          Draft for attorney review. Not live, not saved. Screen {screen + 1} of {SCREENS.length}: {SCREENS[screen]}
        </p>
        <nav aria-label="Draft screens" className="mt-3 flex flex-wrap gap-2">
          {SCREENS.map((s, i) => (
            <button
              key={s}
              type="button"
              onClick={() => go(i)}
              aria-current={i === screen ? 'step' : undefined}
              className={`rounded-sm border px-2 py-1 text-xs ${i === screen ? 'border-[var(--color-gold)] text-[var(--color-gold)]' : 'border-[var(--color-titanium)]/30 text-[var(--color-titanium)]'}`}
            >
              {i + 1}. {s}
            </button>
          ))}
        </nav>
      </div>
      <View go={go} />
    </div>
  )
}

"use client";
import Link from "next/link";
import { useActionState } from "react";
import { authenticate } from "@/app/actions/auth";
import { Logo } from "./Logo";

const copy = {
  login: ["Welcome back", "Sign in to your workspace.", "Sign in"],
  signup: ["Create your workspace", "Free to start. No card needed.", "Create account"],
  forgot: ["Reset your password", "We will email you a link.", "Send reset link"],
  reset: ["Choose a new password", "At least 8 characters.", "Save password"],
} as const;

export default function AuthForm({ mode, next, plan, notice }: { mode: keyof typeof copy; next?: string; plan?: string; notice?: string }) {
  const [state, action, pending] = useActionState(authenticate, null);
  const [title, sub, cta] = copy[mode];
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col p-6 lg:p-12">
        <Link href="/"><Logo /></Link>
        <div className="m-auto w-full max-w-sm py-12">
          <h1 className="h2 !text-4xl">{title}</h1>
          <p className="mt-2 text-muted">{sub}</p>
          {notice && <p role="alert" className="mt-4 border border-line bg-mist p-3">{notice}</p>}
          <form action={action} className="mt-8 space-y-4">
            <input type="hidden" name="mode" value={mode} /><input type="hidden" name="next" value={next ?? ""} /><input type="hidden" name="plan" value={plan ?? ""} />
            {mode === "signup" && (<>
              <label className="block"><span className="label">Your name</span><input className="field" name="name" autoComplete="name" required /></label>
              <label className="block"><span className="label">Company</span><input className="field" name="company" autoComplete="organization" /></label>
            </>)}
            {mode !== "reset" && <label className="block"><span className="label">Email</span><input className="field" type="email" name="email" autoComplete="email" required /></label>}
            {mode !== "forgot" && <label className="block"><span className="label">Password</span><input className="field" type="password" name="password" minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} required /></label>}
            {state?.error && <p role="alert" className="text-[#b42318]">{state.error}</p>}
            {state?.message && <p role="status" className="border border-line bg-mist p-3">{state.message}</p>}
            <button className="btn w-full" disabled={pending}>{pending ? "Working…" : cta}</button>
          </form>
          <p className="mt-6 flex flex-wrap justify-between gap-2 text-muted">
            {mode === "login" ? <><Link href="/forgot-password" className="text-brand">Forgot password?</Link><Link href="/signup" className="text-brand">Create an account</Link></> : <Link href="/login" className="text-brand">Back to sign in</Link>}
          </p>
          {mode === "signup" && <p className="mt-4 text-xs text-muted">By creating an account you agree to the <Link href="/legal/terms" className="underline">terms</Link> and <Link href="/legal/privacy" className="underline">privacy policy</Link>.</p>}
        </div>
      </div>
      <div className="relative hidden place-content-center bg-ink p-12 text-white lg:grid">
        <div className="dot-grid absolute inset-0" />
        <p className="font-head relative font-semibold max-w-md text-4xl leading-tight">The call is over. <span className="text-[#ff8a70]">The follow-through is ready.</span></p>
        <ul className="relative mt-8 space-y-3 text-white/80"><li>✓ Summaries with next steps</li><li>✓ Drafted follow-up emails</li><li>✓ Record updates you approve</li></ul>
      </div>
    </div>
  );
}

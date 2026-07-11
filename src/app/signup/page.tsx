"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setDone(true);
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-margin-mobile py-xl">
      <div className="w-full max-w-sm">
        <div className="text-center mb-lg">
          <div className="flex items-center justify-center gap-2 mb-1">
            <span className="material-symbols-outlined text-primary" style={{ fontSize: 32 }}>
              auto_stories
            </span>
            <h1 className="text-headline-lg-mobile text-primary tracking-tight">SnapNote</h1>
          </div>
          <p className="text-body-md text-on-surface-variant italic">Your memory, organized.</p>
        </div>

        <div className="bg-surface-container-lowest rounded-lg shadow-card p-md">
          <div className="flex items-baseline justify-between mb-md">
            <h2 className="text-headline-md">Sign Up</h2>
            <Link href="/login" className="text-label-md text-primary hover:opacity-80">
              Login
            </Link>
          </div>

          {done ? (
            <p className="text-body-md text-on-surface-variant">
              Check your inbox to confirm your email, then come back and log in.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-md">
              <div>
                <label className="block text-label-sm uppercase tracking-wide text-on-surface-variant mb-1">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="hello@example.com"
                  className="w-full border-0 border-b border-outline-variant bg-transparent py-2 text-body-md focus:outline-none focus:border-b-2 focus:border-primary transition-all"
                />
              </div>
              <div>
                <label className="block text-label-sm uppercase tracking-wide text-on-surface-variant mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full border-0 border-b border-outline-variant bg-transparent py-2 text-body-md focus:outline-none focus:border-b-2 focus:border-primary transition-all"
                />
              </div>

              {error && <p className="text-label-md text-error">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-on-primary rounded-lg py-3 text-label-md font-semibold hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-60"
              >
                {loading ? "Creating account…" : "Create account"}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

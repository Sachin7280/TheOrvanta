"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { OrvantaLogo } from "@/components/brand/orvanta-logo";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const supabase = createClient();
      if (isSignUp) {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (signUpError) throw signUpError;
        setMessage("Check your email for the verification link.");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFF7F5] px-4 py-12">
      <div className="card-surface w-full max-w-md border border-[#FFB89A]/50 p-8">
        <div className="flex justify-center">
          <Link href="/">
            <OrvantaLogo size={34} />
          </Link>
        </div>

        <h1 className="mt-6 text-center font-display text-2xl font-bold text-[#1A0B12]">
          {isSignUp ? "Create your Orvanta account" : "Welcome back"}
        </h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#1A0B12]/70">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-[#FFB89A] bg-white px-4 py-2.5 text-sm text-[#1A0B12] outline-none focus:border-[#C2004F]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#1A0B12]/70">
              Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-[#FFB89A] bg-white px-4 py-2.5 text-sm text-[#1A0B12] outline-none focus:border-[#C2004F]"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-[#C2004F]/10 px-3 py-2 text-xs font-medium text-[#C2004F]">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#C2004F] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#8A0030] disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : isSignUp
                ? "Sign up"
                : "Sign in"}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-[#1A0B12]/70">
          <button
            type="button"
            onClick={() => setIsSignUp((prev) => !prev)}
            className="font-semibold text-[#C2004F] hover:underline"
          >
            {isSignUp
              ? "Already have an account? Sign in"
              : "New to Orvanta? Create an account"}
          </button>
        </div>
      </div>
    </main>
  );
}

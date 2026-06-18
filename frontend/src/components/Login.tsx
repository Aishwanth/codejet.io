import { useState, type FormEvent } from "react";
import { LogIn, ShieldCheck, UserPlus } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface LoginProps {
  onLogin: (username: string) => void;
}

type AuthMode = "signin" | "signup";

export default function Login({ onLogin }: LoginProps) {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSignup = mode === "signup";

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (isSignup && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }

      onLogin(data.user.username);
    } catch (err) {
      console.error(err);
      setError("Unable to reach the login server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-surface text-text-primary font-sans flex items-center justify-center px-4 relative overflow-hidden">
      <div className="pointer-events-none fixed inset-0 editor-grid opacity-35" />
      <div className="pointer-events-none fixed inset-0 codejet-particles" />
      <motion.div
        className="w-full max-w-md border border-border bg-surface-elevated/90 p-8 relative overflow-hidden backdrop-blur"
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45 }}
      >
        <motion.div
          className="absolute inset-x-0 top-0 h-px bg-brand"
          animate={{ opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="space-y-8">
          <div>
            <div className="flex items-center gap-2 text-brand label-bold mb-4">
              <ShieldCheck size={16} /> Code Judge
              <span className="ml-auto flex items-center gap-1 text-[9px] text-text-secondary">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />
                ONLINE
              </span>
            </div>
            <h1 className="text-5xl font-black italic uppercase tracking-tighter leading-none">
              Account
              <br />
              <span className="text-brand">Access</span>
            </h1>
            <p className="mt-4 text-sm text-text-secondary leading-relaxed">
              Sign in or create an account. Your solved problems, quiz scores, and submissions stay under your username.
            </p>
          </div>

          <div className="grid grid-cols-2 border border-border p-1 bg-surface">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setError("");
              }}
              className={`py-2 text-[10px] font-black uppercase tracking-widest transition-colors ${!isSignup ? "bg-brand text-black" : "text-text-secondary hover:text-text-primary"}`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError("");
              }}
              className={`py-2 text-[10px] font-black uppercase tracking-widest transition-colors ${isSignup ? "bg-brand text-black" : "text-text-secondary hover:text-text-primary"}`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block">
              <span className="label-bold text-text-secondary">Username</span>
              <input
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="mt-2 w-full bg-surface border border-border px-4 py-3 font-bold tracking-wide text-sm focus:outline-none focus:border-brand"
                placeholder="your_username"
                autoFocus
              />
            </label>

            <label className="block">
              <span className="label-bold text-text-secondary">Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 w-full bg-surface border border-border px-4 py-3 font-bold tracking-wide text-sm focus:outline-none focus:border-brand"
                placeholder="Minimum 6 characters"
              />
            </label>

            <AnimatePresence initial={false}>
              {isSignup && (
                <motion.label
                  className="block"
                  initial={{ opacity: 0, height: 0, y: -8 }}
                  animate={{ opacity: 1, height: "auto", y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -8 }}
                >
                  <span className="label-bold text-text-secondary">Confirm Password</span>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    className="mt-2 w-full bg-surface border border-border px-4 py-3 font-bold tracking-wide text-sm focus:outline-none focus:border-brand"
                    placeholder="Repeat password"
                  />
                </motion.label>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {error && (
                <motion.div
                  className="border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-bold text-red-400"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={isSubmitting || !username.trim() || !password.trim() || (isSignup && !confirmPassword.trim())}
              className="w-full bg-brand text-black px-6 py-3 text-[10px] font-black uppercase tracking-widest border border-brand hover:bg-black hover:text-brand transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? "Processing..." : isSignup ? "Create Account" : "Sign In"}
              {isSignup ? <UserPlus size={14} /> : <LogIn size={14} />}
            </button>
          </form>
        </div>
      </motion.div>
    </main>
  );
}

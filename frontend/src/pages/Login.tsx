import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { LogIn } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiErrorMessage } from "../lib/api";
import AuthShell from "../components/AuthShell";

interface FormValues { email: string; password: string; }

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>();

  async function onSubmit(values: FormValues) {
    setError(null);
    try {
      await login(values.email, values.password);
      navigate("/dashboard");
    } catch (e) {
      setError(apiErrorMessage(e, "Could not sign in. Check your credentials."));
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to pick up your interview prep where you left off.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="text-sm text-ink-300 mb-1.5 block">Email</label>
          <input className="input-field" type="email" placeholder="you@example.com"
            {...register("email", { required: "Email is required" })} />
          {errors.email && <p className="text-rose-400 text-xs mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-sm text-ink-300">Password</label>
            <Link to="/forgot-password" className="text-xs text-mint-400 hover:text-mint-300">Forgot password?</Link>
          </div>
          <input className="input-field" type="password" placeholder="••••••••"
            {...register("password", { required: "Password is required" })} />
          {errors.password && <p className="text-rose-400 text-xs mt-1">{errors.password.message}</p>}
        </div>
        {error && <p className="text-rose-400 text-sm bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">{error}</p>}
        <button className="btn-primary w-full" disabled={isSubmitting}>
          <LogIn size={18} /> {isSubmitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p className="text-center text-sm text-ink-500 mt-6">
        Don't have an account? <Link to="/register" className="text-mint-400 hover:text-mint-300">Create one</Link>
      </p>
      <p className="text-center text-xs text-ink-700 mt-3 font-mono">demo: admin@interviewace.ai / Admin@12345</p>
    </AuthShell>
  );
}

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiErrorMessage } from "../lib/api";
import AuthShell from "../components/AuthShell";

interface FormValues { full_name: string; email: string; password: string; }

export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>();

  async function onSubmit(values: FormValues) {
    setError(null);
    try {
      await registerUser(values.full_name, values.email, values.password);
      navigate("/dashboard");
    } catch (e) {
      setError(apiErrorMessage(e, "Could not create your account."));
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="Start tracking your interview readiness today — it's free.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="text-sm text-ink-300 mb-1.5 block">Full name</label>
          <input className="input-field" placeholder="Ada Lovelace"
            {...register("full_name", { required: "Full name is required", minLength: { value: 2, message: "Too short" } })} />
          {errors.full_name && <p className="text-rose-400 text-xs mt-1">{errors.full_name.message}</p>}
        </div>
        <div>
          <label className="text-sm text-ink-300 mb-1.5 block">Email</label>
          <input className="input-field" type="email" placeholder="you@example.com"
            {...register("email", { required: "Email is required" })} />
          {errors.email && <p className="text-rose-400 text-xs mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <label className="text-sm text-ink-300 mb-1.5 block">Password</label>
          <input className="input-field" type="password" placeholder="At least 8 characters"
            {...register("password", { required: "Password is required", minLength: { value: 8, message: "Minimum 8 characters" } })} />
          {errors.password && <p className="text-rose-400 text-xs mt-1">{errors.password.message}</p>}
        </div>
        {error && <p className="text-rose-400 text-sm bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">{error}</p>}
        <button className="btn-primary w-full" disabled={isSubmitting}>
          <UserPlus size={18} /> {isSubmitting ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="text-center text-sm text-ink-500 mt-6">
        Already have an account? <Link to="/login" className="text-mint-400 hover:text-mint-300">Sign in</Link>
      </p>
    </AuthShell>
  );
}

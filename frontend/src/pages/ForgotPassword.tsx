import { useState } from "react";
import { useForm } from "react-hook-form";
import { Mail } from "lucide-react";
import { api } from "../lib/api";
import AuthShell from "../components/AuthShell";

interface FormValues { email: string; }

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>();

  async function onSubmit(values: FormValues) {
    await api.post("/auth/forgot-password", values);
    setSent(true);
  }

  return (
    <AuthShell title="Reset your password" subtitle="We'll send a reset link to your email address.">
      {sent ? (
        <div className="text-center py-4">
          <div className="h-12 w-12 rounded-xl bg-mint-500/10 border border-mint-500/20 flex items-center justify-center mx-auto mb-4">
            <Mail className="text-mint-400" size={22} />
          </div>
          <p className="text-ink-100 font-medium">Check your inbox</p>
          <p className="text-ink-500 text-sm mt-1">If that email exists, a reset link is on its way.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">Email</label>
            <input className="input-field" type="email" placeholder="you@example.com"
              {...register("email", { required: "Email is required" })} />
            {errors.email && <p className="text-rose-400 text-xs mt-1">{errors.email.message}</p>}
          </div>
          <button className="btn-primary w-full" disabled={isSubmitting}>
            {isSubmitting ? "Sending…" : "Send reset link"}
          </button>
        </form>
      )}
    </AuthShell>
  );
}

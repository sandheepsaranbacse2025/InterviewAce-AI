import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
      <div className="h-14 w-14 rounded-2xl bg-base-800/70 border border-border flex items-center justify-center text-ink-500 mb-5">
        <Compass size={26} />
      </div>
      <p className="font-mono text-xs uppercase tracking-widest text-mint-500 mb-2">404</p>
      <h1 className="font-display text-2xl font-semibold text-ink-100">Page not found</h1>
      <p className="text-ink-500 text-sm mt-2 max-w-sm">
        The page you're looking for doesn't exist or has moved.
      </p>
      <Link to="/" className="btn-primary mt-6">Back to home</Link>
    </div>
  );
}

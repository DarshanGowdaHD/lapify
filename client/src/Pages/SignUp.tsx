import axios from "axios";
import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function SignUp() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post(`${API_URL}/api/register-email-user`, { email, password });
      navigate("/", { state: { message: "Account created. Please log in." } });
    } catch (requestError) {
      if (axios.isAxiosError(requestError)) {
        setError(requestError.response?.data?.error || "Unable to create account.");
      } else {
        setError("Unable to create account.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-svh items-center justify-center bg-black p-6 text-white">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-xl border border-white/20 bg-zinc-950 p-6">
        <h1 className="mb-6 text-2xl font-bold">Create your Lapify account</h1>

        {error && <p className="mb-4 rounded bg-red-950 p-3 text-sm text-red-200">{error}</p>}

        <label className="mb-2 block text-sm" htmlFor="signup-email">Email</label>
        <input
          id="signup-email"
          className="mb-4 w-full rounded border border-white/30 bg-black p-3"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <label className="mb-2 block text-sm" htmlFor="signup-password">Password</label>
        <input
          id="signup-password"
          className="mb-4 w-full rounded border border-white/30 bg-black p-3"
          type="password"
          minLength={6}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <label className="mb-2 block text-sm" htmlFor="signup-confirm-password">Confirm password</label>
        <input
          id="signup-confirm-password"
          className="mb-4 w-full rounded border border-white/30 bg-black p-3"
          type="password"
          minLength={6}
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
        />

        <button type="submit" disabled={isSubmitting} className="w-full rounded bg-white p-3 font-semibold text-black disabled:opacity-50">
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>

        <button type="button" className="mt-4 w-full text-sm underline" onClick={() => navigate("/")}>
          Back to login
        </button>
      </form>
    </main>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(email, password);
      router.replace("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white p-6 rounded-xl shadow space-y-4"
      >
        <div className="text-center space-y-1">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-green-600 text-white text-3xl font-bold flex items-center justify-center shadow">
            ₹
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Udhaar Ledger</h1>
          <p className="text-sm text-gray-500">
            Your digital khata, safe and always with you
          </p>
        </div>
        <p className="text-center font-bold text-xl text-gray-700">Log in to your shop</p>
        {error && (
          <p className="bg-red-100 text-red-700 p-2 rounded text-sm">{error}</p>
        )}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border rounded p-2"
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border rounded p-2"
          required
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700 disabled:opacity-50"
        >
          {submitting ? "Logging in..." : "Log in"}
        </button>

        <p className="text-sm text-center">
          New shopkeeper?{" "}
          <Link href="/signup" className="text-green-700 underline">
            Create an account
          </Link>
        </p>
      </form>
    </main>
  );
}
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    shopName: "",
    email: "",
    password: "",
    upiId: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await signup(form);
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
        <p className="text-center font-bold text-xl text-gray-700">Create your shop account</p>

        {error && (
          <p className="bg-red-100 text-red-700 p-2 rounded text-sm">{error}</p>
        )}

        <input
          name="shopName"
          placeholder="Shop name"
          value={form.shopName}
          onChange={handleChange}
          className="w-full border rounded p-2"
          required
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          className="w-full border rounded p-2"
          required
        />
        <input
          name="password"
          type="password"
          placeholder="Password (min 6 characters)"
          value={form.password}
          onChange={handleChange}
          className="w-full border rounded p-2"
          required
        />
        <input
          name="upiId"
          placeholder="UPI ID (e.g. shop@upi)"
          value={form.upiId}
          onChange={handleChange}
          className="w-full border rounded p-2"
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700 disabled:opacity-50"
        >
          {submitting ? "Creating..." : "Sign up"}
        </button>

        <p className="text-sm text-center">
          Already have an account?{" "}
          <Link href="/login" className="text-green-700 underline">
            Log in
          </Link>
        </p>
      </form>
    </main>
  );
}
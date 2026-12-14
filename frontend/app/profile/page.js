"use client";

import { useEffect, useState } from "react";
import useRequireAuth from "@/hooks/useRequireAuth";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

const inputClass =
  "w-full border border-gray-300 rounded-xl px-4 py-3 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500";

export default function ProfilePage() {
  const { ready, user } = useRequireAuth();
  const { updateProfile } = useAuth();

  const [form, setForm] = useState({ shopName: "", upiId: "" });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Fill the form with the current values once the user is loaded
  useEffect(() => {
    if (user) {
      setForm({ shopName: user.shopName || "", upiId: user.upiId || "" });
    }
  }, [user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSaved(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaved(false);
    setSubmitting(true);
    try {
      await updateProfile(form);
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!ready) {
    return <p className="p-6 text-center">Loading...</p>;
  }

  return (
    <>
      <Navbar />
      <main className="md:ml-60 pb-24 md:pb-6 p-4 sm:p-6">
        <form
          onSubmit={handleSubmit}
          className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-green-100 space-y-4 max-w-xl"
        >
          <h1 className="text-xl font-bold">Shop profile</h1>

          {error && (
            <p className="bg-red-100 text-red-700 p-2 rounded text-sm">{error}</p>
          )}
          {saved && (
            <p className="bg-green-100 text-green-700 p-2 rounded text-sm">
              Profile saved.
            </p>
          )}

          <div>
            <label className="text-sm text-gray-600">Email (cannot be changed)</label>
            <input
              value={user.email}
              disabled
              className={inputClass + " bg-gray-100 text-gray-500"}
            />
          </div>

          <div>
            <label className="text-sm text-gray-600">Shop name</label>
            <input
              name="shopName"
              value={form.shopName}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="text-sm text-gray-600">UPI ID</label>
            <input
              name="upiId"
              value={form.upiId}
              onChange={handleChange}
              placeholder="shop@upi"
              className={inputClass}
            />
            <p className="text-xs text-gray-500 mt-1">
              Used in the payment link inside reminders.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-green-600 text-white px-6 py-2.5 rounded-xl hover:bg-green-700 disabled:opacity-50"
          >
            {submitting ? "Saving..." : "Save changes"}
          </button>
        </form>
      </main>
    </>
  );
}
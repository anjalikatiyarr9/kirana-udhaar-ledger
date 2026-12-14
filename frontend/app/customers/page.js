"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import useRequireAuth from "@/hooks/useRequireAuth";
import Navbar from "@/components/Navbar";
import { apiFetch } from "@/lib/api";
import { formatMoney } from "@/lib/format";

const inputClass = "w-full border rounded p-2 bg-white text-gray-900";

export default function CustomersPage() {
  const { ready } = useRequireAuth();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "" });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", phone: "" });
  const [editError, setEditError] = useState("");
  const [editSubmitting, setEditSubmitting] = useState(false);

  const loadCustomers = useCallback(async () => {
    try {
      const data = await apiFetch("/api/customers");
      setCustomers(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (ready) loadCustomers();
  }, [ready, loadCustomers]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await apiFetch("/api/customers", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setForm({ name: "", phone: "" });
      setShowForm(false);
      await loadCustomers();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search)
  );

  if (!ready) {
    return <p className="p-6 text-center">Loading...</p>;
  }

  return (
    <>
      <Navbar />
      <main className="max-w-5xl mx-auto p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">Customers</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-green-600 text-white px-3 py-1.5 ml-3  rounded text-sm hover:bg-green-700"
          >
            {showForm ? "Cancel" : "+ Add customer"}
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleAdd}
            className="bg-white p-4 rounded-xl shadow space-y-3"
          >
            {formError && (
              <p className="bg-red-100 text-red-700 p-2 rounded text-sm">
                {formError}
              </p>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                name="name"
                placeholder="Customer name"
                value={form.name}
                onChange={handleChange}
                className={inputClass}
                required
              />
              <input
                name="phone"
                type="tel"
                placeholder="Phone number"
                value={form.phone}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
            >
              {submitting ? "Saving..." : "Save customer"}
            </button>
          </form>
        )}

        <input
          placeholder="Search by name or phone"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={inputClass}
        />

        {error && (
          <p className="bg-red-100 text-red-700 p-2 rounded text-sm">{error}</p>
        )}

        {loading ? (
          <p className="text-center text-gray-500">Loading customers...</p>
        ) : filtered.length === 0 ? (
          <p className="text-center text-gray-500 py-8">
            {customers.length === 0
              ? "No customers yet. Add your first one."
              : "No customer matches your search."}
          </p>
        ) : (
          <ul className="bg-white rounded-xl shadow divide-y">
            {filtered.map((c) => (
              <li key={c._id}>
                <Link
                  href={`/customers/${c._id}`}
                  className="flex items-center gap-3 p-4 hover:bg-gray-50 active:bg-gray-100"
                >
                  <div className="h-10 w-10 shrink-0 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-semibold">
                    {c.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{c.name}</p>
                    <p className="text-sm text-gray-500">{c.phone}</p>
                  </div>

                  <div className="text-right shrink-0">
                    {c.balance > 0 ? (
                      <>
                        <p className="font-semibold text-red-600">{formatMoney(c.balance)}</p>
                        <p className="text-xs text-gray-500">due</p>
                      </>
                    ) : c.balance < 0 ? (
                      <>
                        <p className="font-semibold text-green-600">
                          {formatMoney(-c.balance)}
                        </p>
                        <p className="text-xs text-gray-500">advance</p>
                      </>
                    ) : (
                      <p className="text-sm text-gray-400">Settled</p>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
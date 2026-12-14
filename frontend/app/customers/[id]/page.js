"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import useRequireAuth from "@/hooks/useRequireAuth";
import Navbar from "@/components/Navbar";
import { apiFetch } from "@/lib/api";
import { formatMoney, formatDate } from "@/lib/format";
import { buildReminderLink } from "@/lib/reminder";

const inputClass = "w-full border rounded p-2 bg-white text-gray-900";

export default function CustomerDetailPage() {
  const { ready, user } = useRequireAuth();
  const { id } = useParams();
  const router = useRouter();

  const [customer, setCustomer] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formType, setFormType] = useState(null); // null, "credit" or "payment"
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", phone: "" });
  const [editError, setEditError] = useState("");
  const [editSubmitting, setEditSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [customerData, transactionData] = await Promise.all([
        apiFetch(`/api/customers/${id}`),
        apiFetch(`/api/customers/${id}/transactions`),
      ]);
      setCustomer(customerData);
      setTransactions(transactionData);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (ready) loadData();
  }, [ready, loadData]);

  const openForm = (type) => {
    setEditing(false);
    setFormType(type);
    setAmount("");
    setNote("");
    setDate("");
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);

    try {
      const body = { type: formType, amount: Number(amount), note };
      if (date) body.date = date;

      await apiFetch(`/api/customers/${id}/transactions`, {
        method: "POST",
        body: JSON.stringify(body),
      });

      setFormType(null);
      await loadData();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTransaction = async (transactionId) => {
    if (!confirm("Delete this entry?")) return;
    try {
      await apiFetch(`/api/transactions/${transactionId}`, {
        method: "DELETE",
      });
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteCustomer = async () => {
    if (!confirm("Delete this customer and all their history?")) return;
    try {
      await apiFetch(`/api/customers/${id}`, { method: "DELETE" });
      router.replace("/customers");
    } catch (err) {
      alert(err.message);
    }
  };

  const startEdit = () => {
    setEditForm({ name: customer.name, phone: customer.phone });
    setEditError("");
    setFormType(null);
    setEditing(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditError("");
    setEditSubmitting(true);
    try {
      await apiFetch(`/api/customers/${id}`, {
        method: "PUT",
        body: JSON.stringify(editForm),
      });
      setEditing(false);
      await loadData();
    } catch (err) {
      setEditError(err.message);
    } finally {
      setEditSubmitting(false);
    }
  };

  if (!ready || loading) {
    return <p className="p-6 text-center">Loading...</p>;
  }

  if (error || !customer) {
    return (
      <>
        <Navbar />
        <main className="md:ml-60 pb-24 md:pb-6 p-4 space-y-3">
          <p className="bg-red-100 text-red-700 p-2 rounded text-sm">
            {error || "Customer not found"}
          </p>
          <Link href="/customers" className="text-green-700 underline">
            Back to customers
          </Link>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="md:ml-60 pb-24 md:pb-6 p-4 sm:p-6 space-y-5">
        <Link href="/customers" className="text-sm font-medium text-green-700">
          ← All customers
        </Link>

        <section className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-green-100 space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold">{customer.name}</h1>
              <p className="text-gray-500">{customer.phone}</p>
            </div>

            <div className="rounded-xl bg-gray-50 px-5 py-3 sm:text-right">
              <p className="text-xs text-gray-500">
                {customer.balance < 0 ? "Advance paid" : "Balance due"}
              </p>
              <p
                className={`text-3xl font-bold ${customer.balance > 0
                  ? "text-red-600"
                  : customer.balance < 0
                    ? "text-green-600"
                    : "text-gray-700"
                  }`}
              >
                {formatMoney(Math.abs(customer.balance))}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Credit given {formatMoney(customer.totalCredit)} · Paid{" "}
                {formatMoney(customer.totalPayment)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <button
              onClick={() => openForm("credit")}
              className="bg-red-100 text-red-700 px-2 py-3 rounded-xl text-sm font-medium hover:bg-red-200"
            >
              + Add credit
            </button>
            <button
              onClick={() => openForm("payment")}
              className="bg-green-100 text-green-700 px-2 py-3 rounded-xl text-sm font-medium hover:bg-green-200"
            >
              + Add payment
            </button>

            {customer.balance > 0 && (
              <a
                href={buildReminderLink({
                  shopName: user.shopName,
                  upiId: user.upiId,
                  name: customer.name,
                  phone: customer.phone,
                  amount: customer.balance,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="col-span-2 sm:col-span-1 bg-green-600 text-white px-2 py-3 rounded-xl text-sm font-medium text-center hover:bg-green-700"
              >
                Send reminder on WhatsApp
              </a>
            )}
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={startEdit}
              className="text-sm font-medium text-green-700 hover:underline"
            >
              Edit details
            </button>
            <button
              onClick={handleDeleteCustomer}
              className="text-xs text-gray-400 hover:text-red-600"
            >
              Delete customer
            </button>
          </div>
        </section>

        {formType && (
          <form
            onSubmit={handleSubmit}
            className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-green-100 space-y-4"
          >
            <h2 className="font-semibold text-lg">
              {formType === "credit" ? "Give credit (udhaar)" : "Receive payment"}
            </h2>

            {formError && (
              <p className="bg-red-100 text-red-700 p-2 rounded text-sm">
                {formError}
              </p>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="number"
                min="1"
                placeholder="Amount in ₹"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={inputClass}
                required
              />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputClass}
              />
            </div>

            <input
              placeholder="Note (e.g. rice and dal)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className={inputClass}
            />
            <p className="text-xs text-gray-500">
              Leave the date empty to use today.
            </p>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="bg-green-600 text-white px-6 py-2.5 rounded-xl hover:bg-green-700 disabled:opacity-50"
              >
                {submitting ? "Saving..." : "Save"}
              </button>
              <button
                type="button"
                onClick={() => setFormType(null)}
                className="bg-gray-200 text-gray-900 px-6 py-2.5 rounded-xl hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {editing && (
          <form
            onSubmit={handleEditSubmit}
            className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-green-100 space-y-4"
          >
            <h2 className="font-semibold text-lg">Edit customer</h2>

            {editError && (
              <p className="bg-red-100 text-red-700 p-2 rounded text-sm">
                {editError}
              </p>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                placeholder="Customer name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className={inputClass}
                required
              />
              <input
                type="tel"
                placeholder="Phone number"
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                className={inputClass}
                required
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={editSubmitting}
                className="bg-green-600 text-white px-6 py-2.5 rounded-xl hover:bg-green-700 disabled:opacity-50"
              >
                {editSubmitting ? "Saving..." : "Save changes"}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="bg-gray-200 text-gray-900 px-6 py-2.5 rounded-xl hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <section>
          <h2 className="font-semibold text-lg mb-2">History</h2>
          {transactions.length === 0 ? (
            <p className="text-gray-500 text-center py-8 bg-white rounded-2xl border border-green-100">
              No entries yet. Add credit or a payment above.
            </p>
          ) : (
            <ul className="bg-white rounded-2xl shadow-sm border border-green-100 divide-y divide-gray-100">
              {transactions.map((t) => (
                <li
                  key={t._id}
                  className="flex items-center justify-between p-4"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {t.type === "credit" ? "Credit given" : "Payment received"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDate(t.date)}
                      {t.note && ` · ${t.note}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span
                      className={`font-semibold ${t.type === "credit" ? "text-red-600" : "text-green-600"
                        }`}
                    >
                      {t.type === "credit" ? "+" : "−"}
                      {formatMoney(t.amount)}
                    </span>
                    <button
                      onClick={() => handleDeleteTransaction(t._id)}
                      className="text-gray-400 hover:text-red-600"
                      aria-label="Delete entry"
                    >
                      ✕
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
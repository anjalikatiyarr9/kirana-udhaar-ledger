"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import useRequireAuth from "@/hooks/useRequireAuth";
import Navbar from "@/components/Navbar";
import { apiFetch } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { buildReminderLink } from "@/lib/reminder";

export default function DashboardPage() {
  const { ready, user } = useRequireAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready) return;

    apiFetch("/api/dashboard")
      .then((result) => setData(result))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [ready]);

  if (!ready) {
    return <p className="p-6 text-center">Loading...</p>;
  }

  return (
    <>
      <Navbar />
      <main className="md:ml-60 pb-24 md:pb-6 p-4 space-y-4">
        <h1 className="text-xl font-bold">Dashboard</h1>

        {error && (
          <p className="bg-red-100 text-red-700 p-2 rounded text-sm">{error}</p>
        )}

        {loading ? (
          <p className="text-center text-gray-500">Loading dashboard...</p>
        ) : (
          data && (
            <>
              <div className="space-y-3">
                <div className="bg-gradient-to-br from-green-600 to-green-800 text-white p-5 rounded-2xl shadow-lg">
                  <p className="text-sm text-green-100">Total pending</p>
                  <p className="text-4xl font-bold mt-1">{formatMoney(data.totalPending)}</p>
                  <p className="text-sm text-green-100 mt-2">
                    from {data.customersWithDues}{" "}
                    {data.customersWithDues === 1 ? "customer" : "customers"}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white p-4 rounded-2xl shadow-sm border border-green-100">
                    <p className="text-xs text-gray-500">Collected this month</p>
                    <p className="text-xl font-bold text-green-600 mt-1">
                      {formatMoney(data.monthCollections)}
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl shadow-sm border border-green-100">
                    <p className="text-xs text-gray-500">Customers with dues</p>
                    <p className="text-xl font-bold text-gray-800 mt-1">
                      {data.customersWithDues}
                    </p>
                  </div>
                </div>
              </div>

              <section>
                <h2 className="font-semibold mb-2">Top customers who owe</h2>

                {data.topDebtors.length === 0 ? (
                  <p className="text-gray-500 text-center py-6">
                    Nobody owes you anything right now.
                  </p>
                ) : (
                  <ul className="bg-white rounded-xl shadow divide-y">
                    {data.topDebtors.map((d) => (
                      <li
                        key={d.customerId}
                        className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <Link
                          href={`/customers/${d.customerId}`}
                          className="hover:underline"
                        >
                          <p className="font-medium">{d.name}</p>
                          <p className="text-sm text-gray-500">{d.phone}</p>
                        </Link>

                        <div className="flex items-center justify-between gap-3 sm:justify-end">
                          <span className="font-semibold text-red-600">
                            {formatMoney(d.balance)}
                          </span>
                          <a
                            href={buildReminderLink({
                              shopName: user.shopName,
                              upiId: user.upiId,
                              name: d.name,
                              phone: d.phone,
                              amount: d.balance,
                            })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-green-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-green-700"
                          >
                            Remind
                          </a>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )
        )}
      </main>
    </>
  );
}
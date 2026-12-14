"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: "▦" },
  { href: "/customers", label: "Customers", icon: "☰" },
  { href: "/profile", label: "Profile", icon: "⚙" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  const isActive = (href) => pathname.startsWith(href);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-60 flex-col bg-white border-r border-gray-200 p-4">
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="h-10 w-10 shrink-0 rounded-xl bg-green-600 text-white font-bold flex items-center justify-center">
            ₹
          </div>
          <div className="min-w-0">
            <p className="font-bold truncate">{user?.shopName}</p>
            <p className="text-xs text-gray-500">Udhaar Ledger</p>
          </div>
        </div>

        <nav className="space-y-1 flex-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                isActive(l.href)
                  ? "bg-green-100 text-green-800"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <span className="w-5 text-center">{l.icon}</span>
              {l.label}
            </Link>
          ))}
        </nav>

        <button
          onClick={handleLogout}
          className="text-sm text-gray-600 border border-gray-200 rounded-xl px-3 py-2.5 hover:bg-gray-100"
        >
          Log out
        </button>
      </aside>

      {/* Mobile top bar */}
      <header className="md:hidden sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <span className="font-bold text-lg truncate">{user?.shopName}</span>
        <button
          onClick={handleLogout}
          className="text-sm text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5"
        >
          Log out
        </button>
      </header>

      {/* Mobile bottom tabs */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-10 bg-white border-t border-gray-200 flex">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`flex-1 flex flex-col items-center py-2 text-xs font-medium ${
              isActive(l.href) ? "text-green-700" : "text-gray-500"
            }`}
          >
            <span className="text-lg leading-none">{l.icon}</span>
            {l.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
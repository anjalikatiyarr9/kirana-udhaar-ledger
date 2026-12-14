"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const tabClass = (href) =>
    `flex-1 text-center py-3 text-sm font-medium border-b-4 transition ${pathname.startsWith(href)
      ? "border-white text-white"
      : "border-transparent text-green-100 hover:text-white"
    }`;

  return (
    <header className="bg-green-700 sticky top-0 z-10 shadow-md">
      <div className="max-w-5xl mx-auto px-4 pt-4 pb-3 relative flex items-center justify-center">
        <span className="font-bold text-2xl text-white truncate max-w-[60%]">
          {user?.shopName}
        </span>
        <button
          onClick={() => {
            logout();
            router.replace("/login");
          }}
          className="absolute right-4 text-sm text-white bg-white/20 rounded-lg px-3 py-1.5 hover:bg-white/30"
        >
          Log out
        </button>
      </div>
      <nav className="max-w-5xl mx-auto px-4 flex">
        <Link href="/dashboard" className={tabClass("/dashboard")}>
          Dashboard
        </Link>
        <Link href="/customers" className={tabClass("/customers")}>
          Customers
        </Link>
        <Link href="/profile" className={tabClass("/profile")}>
          Profile
        </Link>
      </nav>
    </header>
  );
}
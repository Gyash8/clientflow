
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const menuItems = [
  { name: "Dashboard", icon: "▦", href: "/" },
  { name: "All Leads", icon: "♙", href: "/leads" },
  { name: "Follow-ups", icon: "◷", href: "/follow-ups" },
  { name: "Reports", icon: "▤", href: "/reports" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-20 sm:w-64 min-h-screen shrink-0 bg-slate-950 text-white flex flex-col p-3 sm:p-5">

      {/* Logo */}
      <div className="text-center sm:text-left text-xl sm:text-2xl font-bold mb-10">
        <span className="sm:hidden">CF</span>
        <span className="hidden sm:inline">ClientFlow</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              title={item.name}
              className={`flex items-center justify-center sm:justify-start gap-3 rounded-lg px-3 sm:px-4 py-3 transition-colors ${
                isActive
                  ? "bg-slate-800 text-white"
                  : "text-slate-400 hover:bg-slate-900 hover:text-white"
              }`}
            >
              <span className="text-xl">{item.icon}</span>

              <span className="hidden sm:inline text-sm font-medium">
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <button
        onClick={() => signOut({ callbackUrl: "/login" })}
        className="flex items-center justify-center sm:justify-start gap-3 w-full rounded-lg px-3 sm:px-4 py-3 text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
      >
        <span className="text-xl">↪</span>
        <span className="hidden sm:inline text-sm font-medium">
          Logout
        </span>
      </button>
    </aside>
  );
}

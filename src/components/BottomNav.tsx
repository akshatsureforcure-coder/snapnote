"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/home", icon: "home", label: "Home" },
  { href: "/search", icon: "search", label: "Search" },
  { href: "/categories", icon: "grid_view", label: "Categories" },
  { href: "/profile", icon: "person", label: "Profile" },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-surface/90 backdrop-blur-md border-t border-outline-variant/30">
      <div className="max-w-content mx-auto flex items-stretch justify-around">
        {ITEMS.map((item) => {
          const active = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 py-2.5 flex-1 transition-colors ${
                active ? "text-primary" : "text-secondary"
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 24 }}>
                {item.icon}
              </span>
              <span className="text-label-sm">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

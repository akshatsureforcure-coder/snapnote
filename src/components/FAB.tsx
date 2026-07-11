import Link from "next/link";

export default function FAB({ href = "/capture" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="fixed bottom-20 right-margin-mobile z-50 w-14 h-14 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-float hover:opacity-90 active:scale-95 transition-all"
      aria-label="Add a new note"
    >
      <span className="material-symbols-outlined" style={{ fontSize: 28 }}>
        add
      </span>
    </Link>
  );
}

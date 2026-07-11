import Link from "next/link";

export default function TopBar({
  title,
  showBack,
  backHref = "/home",
  right,
}: {
  title?: string;
  showBack?: boolean;
  backHref?: string;
  right?: React.ReactNode;
}) {
  return (
    <header className="w-full sticky top-0 z-40 bg-background">
      <div className="flex items-center justify-between px-margin-mobile py-sm max-w-content mx-auto">
        {showBack ? (
          <Link href={backHref} className="flex items-center gap-1 text-primary">
            <span className="material-symbols-outlined">arrow_back</span>
            <span className="text-label-md font-medium">Back</span>
          </Link>
        ) : (
          <Link href="/home" className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary" style={{ fontSize: 28 }}>
              auto_stories
            </span>
            <h1 className="text-headline-lg-mobile text-primary tracking-tight">
              {title ?? "SnapNote"}
            </h1>
          </Link>
        )}
        {right}
      </div>
    </header>
  );
}

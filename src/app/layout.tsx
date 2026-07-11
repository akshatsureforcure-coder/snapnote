import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SnapNote — Your memory, organized",
  description: "A personal photo & screenshot journal.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans bg-background text-on-background antialiased">
        {children}
      </body>
    </html>
  );
}

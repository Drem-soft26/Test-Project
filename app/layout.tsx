import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/schibsted-grotesk";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Stockroom", template: "%s | Stockroom" },
  description: "Keep track of every product in your shop.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <header className="weave text-white">
          <div className="mx-auto flex w-full max-w-5xl items-end justify-between gap-4 px-4 pb-6 pt-8 sm:px-6">
            <Link
              href="/"
              className="rounded text-3xl font-extrabold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-4xl"
            >
              Stockroom
            </Link>
            <p className="hidden pb-1 text-sm text-white/70 sm:block">
              Products, prices and what&rsquo;s left on the shelf
            </p>
          </div>
          <div className="par" aria-hidden="true" />
        </header>

        <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">{children}</div>
      </body>
    </html>
  );
}

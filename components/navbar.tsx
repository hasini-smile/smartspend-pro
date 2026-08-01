import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Navbar() {
  return (
    <header className="w-full border-b bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">

        {/* LOGO */}
        <Link
          href="/"
          className="text-xl font-bold text-primary"
        >
          SmartSpend
        </Link>

        {/* NAVIGATION */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">

          <Link
            href="/"
            className="hover:text-emerald-600 transition"
          >
            Home
          </Link>

          <Link
            href="/dashboard"
            className="hover:text-emerald-600 transition"
          >
            Dashboard
          </Link>

          <Link
            href="/transactions"
            className="hover:text-emerald-600 transition"
          >
            Transactions
          </Link>

          <Link
            href="/budget"
            className="hover:text-emerald-600 transition"
          >
            Budget
          </Link>

          <Link
            href="/analytics"
            className="hover:text-emerald-600 transition"
          >
            Analytics
          </Link>

        </nav>

        {/* BUTTONS */}
        <div className="flex items-center gap-3">

          <Button variant="ghost" asChild>
            <Link href="/dashboard">
              Login
            </Link>
          </Button>

          <Button asChild>
            <Link href="/dashboard">
              Get Started
            </Link>
          </Button>

        </div>

      </div>
    </header>
  );
}
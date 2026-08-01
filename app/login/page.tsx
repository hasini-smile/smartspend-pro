import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white p-8 rounded-xl shadow-lg border w-96 text-center">
        <h1 className="text-2xl font-bold mb-4">Login</h1>

        <p className="text-slate-600 mb-6">
          Authentication will be added in a future version.
        </p>

        <Link
          href="/dashboard"
          className="bg-emerald-600 text-white px-6 py-3 rounded-lg"
        >
          Continue to Dashboard
        </Link>
      </div>
    </div>
  );
}


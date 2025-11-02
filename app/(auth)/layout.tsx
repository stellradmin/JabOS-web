import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-2">
      <div className="flex flex-col justify-between border-r border-zinc-200 bg-zinc-50 px-6 py-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 text-lg font-semibold text-zinc-900">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-sm">
              🥊
            </span>
            JabOS
          </Link>
        </div>
        <div className="space-y-6">
          <h1 className="text-3xl font-semibold text-zinc-900">
            The operating system for boxing gyms.
          </h1>
          <p className="max-w-sm text-sm text-zinc-600">
            Centralize class bookings, handle payments, and keep fighters motivated with
            built-in progress tracking. Your trial starts the moment you sign up.
          </p>
        </div>
        <div className="text-xs text-zinc-500">
          &copy; {new Date().getFullYear()} JabOS. Train hard. Operate smarter.
        </div>
      </div>
      <div className="flex items-center justify-center bg-white px-6 py-12 lg:px-12">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}

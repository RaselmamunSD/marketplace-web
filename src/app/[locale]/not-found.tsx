import { Link } from "@/i18n/routing";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-5xl font-bold text-emerald-600">404</h1>
      <p className="mt-3 text-lg font-semibold">Page not found / পৃষ্ঠা পাওয়া যায়নি</p>
      <Link href="/" className="btn-primary mt-6 inline-flex rounded-xl px-6 py-2.5 text-sm font-semibold">
        Go Home
      </Link>
    </div>
  );
}

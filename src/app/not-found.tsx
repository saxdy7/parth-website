import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap flex min-h-dvh flex-col items-start justify-center gap-6">
      <h1 className="title">This page does not exist.</h1>
      <Link href="/" className="button button-solid">Go to the homepage</Link>
    </main>
  );
}

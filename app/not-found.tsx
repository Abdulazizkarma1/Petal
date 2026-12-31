import Link from "next/link";
export default function Missing() {
  return (
    <main className="center">
      <h1>Page not found</h1>
      <Link href="/">Back to my lists</Link>
    </main>
  );
}

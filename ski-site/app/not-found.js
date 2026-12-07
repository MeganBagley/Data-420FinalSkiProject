import Link from 'next/link';

export default function NotFound() {
  return (
    <section>
      <h1>No resort here</h1>
      <p className="lead">That page doesn't match any of the 32 resorts.</p>
      <Link href="/">See all resorts</Link>
    </section>
  );
}

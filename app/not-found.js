import Link from 'next/link';
import PageHero from '@/components/PageHero';

export default function NotFound() {
  return (
    <PageHero small title="No resort here">
      <p className="lead">That page doesn't match any of the 32 resorts.</p>
      <Link href="/">See all resorts</Link>
    </PageHero>
  );
}

import Link from 'next/link';
import NavLinks from './NavLinks';

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap">
        <Link href="/" className="wordmark">Ski Resort Sentiment Explorer</Link>
        <NavLinks />
      </div>
    </header>
  );
}

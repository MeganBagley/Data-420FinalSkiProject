import Link from 'next/link';
import NavLinks from './NavLinks';
import Snowflake from './Snowflake';

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap">
        <Link href="/" className="wordmark">
          <Snowflake size={26} />
          Ski Resort Sentiment Explorer
        </Link>
        <NavLinks />
      </div>
    </header>
  );
}

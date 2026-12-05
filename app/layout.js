// fonts are bundled with the site (no request to Google)
import '@fontsource/barlow/400.css';
import '@fontsource/barlow/400-italic.css';
import '@fontsource/barlow/500.css';
import '@fontsource/barlow/600.css';
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/700.css';
import './globals.css';
import SiteHeader from '@/components/SiteHeader';

export const metadata = {
  title: 'Ski Resort Sentiment Explorer',
  description: 'What Reddit skiers actually say about 32 US ski resorts, broken out by topic.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <main>
          <div className="wrap">{children}</div>
        </main>
        <footer className="site-footer">
          <div className="wrap">
            Built from posts on r/ski, r/skiing, and r/skibums by Megan Bagley for DATA 5420/6420 at Utah State University.
            Scores show how Reddit users wrote about each resort, not how good the skiing is.
          </div>
        </footer>
      </body>
    </html>
  );
}

// fonts are bundled with the site (no request to Google)
// same look as my presentation: heavy condensed headings, Montserrat body text
import '@fontsource/barlow-semi-condensed/700.css';
import '@fontsource/barlow-semi-condensed/800.css';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/400-italic.css';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import './globals.css';
import SiteHeader from '@/components/SiteHeader';

// phones: fit the screen, let the page run under the iPhone notch area safely, white browser bar
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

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

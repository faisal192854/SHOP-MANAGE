import type {Metadata} from 'next';
import Script from 'next/script';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css'; // Global styles

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'My Google AI Studio App',
  description: 'My Google AI Studio App',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          (function() {
            try {
              var _fetch = window.fetch;
              Object.defineProperty(window, 'fetch', {
                get: function() { return _fetch; },
                set: function(v) { _fetch = v; },
                configurable: true
              });
            } catch (e) {}
          })();
        ` }} />
      </head>
      <body suppressHydrationWarning className="font-sans">{children}</body>
    </html>
  );
}

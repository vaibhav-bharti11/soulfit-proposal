import localFont from 'next/font/local';
import './globals.css';
import './commerce.css';
import './admin.css';
import { CartProvider } from '../components/CartProvider';
import { EditProvider } from '../components/EditProvider';
import { listCatalogue, listNavGrouped, getPageBlocks, getSiteConfig } from '../lib/repo';
import { mediaUrl } from '../lib/media';
import { currentAdmin } from '../lib/auth';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';

const archivo = localFont({
  src: './fonts/archivo.woff2',
  weight: '100 900',
  variable: '--font-archivo',
  display: 'swap'
});

const archivoNarrow = localFont({
  src: './fonts/archivo-narrow.woff2',
  weight: '400',
  variable: '--font-narrow',
  display: 'swap'
});

export const metadata = {
  title: 'Soulfit — Millets for the everyday kitchen',
  description:
    'Soulfit brings the goodness of millets into everyday cooking: a considered millet range, plainly described, and a home for health and wellness.'
};

export const viewport = {
  themeColor: '#27221a'
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }) {
  const [catalogue, admin, nav, site, config] = await Promise.all([
    listCatalogue(),
    currentAdmin(),
    listNavGrouped(),
    getPageBlocks('site'),
    getSiteConfig()
  ]);
  const logo = mediaUrl(site.blocks['header.logo'] || 'site/soulfit-logo.png');
  const footerImage = mediaUrl(site.blocks['footer.image'] || 'site/gen-footer.webp');
  return (
    <html lang="en" className={`${archivo.variable} ${archivoNarrow.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
      </head>
      <body>
        <CartProvider catalogue={catalogue} delivery={{ threshold: config.deliveryThreshold, fee: config.deliveryFee }}>
          <EditProvider editable={Boolean(admin)}>
          <a className="skip" href="#main">Skip to content</a>
          <SiteHeader nav={nav.header.main || []} logo={logo} />
          {children}
          <SiteFooter columns={nav.footer} image={footerImage} />
          </EditProvider>
        </CartProvider>
      </body>
    </html>
  );
}

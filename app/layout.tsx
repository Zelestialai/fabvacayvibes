import type { Metadata } from 'next'
import Script from 'next/script'
import UtmCapture from './components/UtmCapture'
import CookieConsent from './components/CookieConsent'
import './globals.css'

const BASE_URL = 'https://fabvacayvibes.com'

// Set in Vercel → Settings → Environment Variables. Unset = pixel not loaded.
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'Fab Vacay Vibes — Luxury Vacation Rentals | Beach, Mountain & Desert',
    template: '%s | Fab Vacay Vibes',
  },
  description: 'Four handpicked luxury vacation rentals — Casa Grandè in Clearwater FL, Owl & Hare in Joshua Tree CA, Sierra Crest Haven in Oakhurst CA, and Broadleaf in Massanutten VA. Book direct and save up to 15% vs Airbnb.',
  keywords: [
    'luxury vacation rental',
    'Clearwater beach house rental',
    'Joshua Tree vacation rental',
    'Oakhurst mountain cabin rental',
    'Yosemite area vacation rental',
    'Joshua Tree pool house',
    'Clearwater FL vacation home',
    'book direct vacation rental',
    'luxury short term rental',
    'family vacation rental Florida',
    'desert vacation rental California',
    'mountain estate rental California',
  ],
  authors: [{ name: 'Fab Vacay Vibes', url: BASE_URL }],
  creator: 'Fab Vacay Vibes',
  publisher: 'Fab Vacay Vibes',
  category: 'travel',
  alternates: {
    canonical: BASE_URL,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: BASE_URL,
    siteName: 'Fab Vacay Vibes',
    title: 'Fab Vacay Vibes — Luxury Vacation Rentals',
    description: 'Four extraordinary estates. Beach, Desert, Mountain, Virginia. Book direct for the best rates and personal service.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Fab Vacay Vibes — Luxury Vacation Rentals',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fab Vacay Vibes — Luxury Vacation Rentals',
    description: 'Four extraordinary estates. Beach, Desert, Mountain, Virginia. Book direct for the best rates.',
    images: ['/og-image.jpg'],
    creator: '@fabvacayvibes',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    shortcut: [{ url: '/favicon.ico' }],
    apple: [{ url: '/apple-touch-icon.png' }],
  },
  verification: {
    google: 'Cz-26RV5AEDSoEL2EP62W4WVMlYQtvAVAnblsvHLcU8',
  },
}

// Organisation structured data (JSON-LD)
const orgSchema = {
  '@context': 'https://schema.org',
  '@type': 'LodgingBusiness',
  name: 'Fab Vacay Vibes',
  url: BASE_URL,
  logo: `${BASE_URL}/logo-gold.png`,
  image: `${BASE_URL}/og-image.svg`,
  description: 'Luxury vacation rentals in Clearwater FL, Joshua Tree CA, Oakhurst CA near Yosemite, and Massanutten VA. Book direct and save up to 15%. Also offering full-service STR property management and investment property finder services nationwide.',
  telephone: '+17273869642',
  email: 'FabVacayVibes@gmail.com',
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'US',
    addressRegion: 'FL',
  },
  sameAs: [
    'https://www.facebook.com/profile.php?id=100093956902449',
    'https://www.instagram.com/fabvacayvibes',
  ],
  priceRange: '$$$',
  // Note: aggregateRating omitted — we do not publish unverified review counts
  // in structured data. Add this back only when real review data is available.
  hasMap: 'https://maps.google.com/?q=Clearwater,FL',
  amenityFeature: [
    { '@type': 'LocationFeatureSpecification', name: 'Private Pool', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Pet Friendly', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Free WiFi', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Ocean View', value: true },
  ],
}

// FAQ structured data
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    { '@type': 'Question', name: 'Why should I book directly instead of using Airbnb or VRBO?', acceptedAnswer: { '@type': 'Answer', text: 'Booking directly with Fab Vacay Vibes at fabvacayvibes.com saves you up to 15% by eliminating OTA platform fees. You get direct communication with the owner, our Best Price Guarantee, and more flexible check-in/check-out policies. All four properties — Casa Grandè (Clearwater FL), Owl & Hare (Joshua Tree CA), Sierra Crest Haven (Oakhurst CA near Yosemite), and Broadleaf (Massanutten VA) — are available to book directly.' } },
    { '@type': 'Question', name: 'What luxury vacation rentals do you offer in Florida?', acceptedAnswer: { '@type': 'Answer', text: 'Casa Grandè is a 5-bedroom, 3-bathroom luxury vacation home in Clearwater, FL. Spanning 2,100 sq ft, it features a private pool, pet-friendly policy (dogs only, max 2), modern open-plan kitchen, outdoor dining, and sleeps up to 16 guests. Located 4 miles from Clearwater Beach and 3 miles from BayCare Ballpark. From $500/night with direct booking.' } },
    { '@type': 'Question', name: 'Do you have vacation rentals near Joshua Tree National Park?', acceptedAnswer: { '@type': 'Answer', text: 'Owl & Hare in Joshua Tree, CA is a 4-bedroom, 4-bathroom luxury desert group retreat sleeping up to 12 guests across approximately 2,100 sq ft. Two stand-alone homes share one private gated compound. Amenities include a private pool, hot tub, sauna, cold plunge, LED therapy room, gym, pickleball court, mini golf, bocce ball, ping pong, pool table, arcade machines, BBQ, fire pit, and a vintage Airstream. Situated 5 minutes from the Joshua Tree National Park west entrance and 5 minutes from Downtown Joshua Tree. Dog friendly (max 2 dogs). From $700/night.' } },
    { '@type': 'Question', name: 'What is the best large vacation rental near Yosemite?', acceptedAnswer: { '@type': 'Answer', text: 'Sierra Crest Haven in Oakhurst, CA is a 7-bedroom, 3-bathroom luxury mountain estate with 4,800 sq ft of living space, a hot tub, fireplace, game room, full bar, multiple living areas, and dual sunrise/sunset views over the High Sierra. It sleeps up to 16 guests and is located 14 miles from the Yosemite National Park south entrance (approximately 45 minutes to Yosemite Valley). From $945/night.' } },
    { '@type': 'Question', name: 'Which properties allow pets?', acceptedAnswer: { '@type': 'Answer', text: 'Casa Grandè in Clearwater, FL and Owl & Hare in Joshua Tree, CA are both pet friendly — dogs only, maximum 2 dogs per stay, high chair provided. Broadleaf in Massanutten, VA is also pet friendly (up to 4 pets). Sierra Crest Haven in Oakhurst, CA does not allow pets.' } },
    { '@type': 'Question', name: 'How far is the Clearwater vacation rental from the beach?', acceptedAnswer: { '@type': 'Answer', text: 'Casa Grandè is located in Clearwater, FL — approximately 4 miles from Clearwater Beach and 3 miles from BayCare Ballpark. The property is not within walking distance of the beach; guests typically drive approximately 10 minutes to reach Clearwater Beach or Pier 60.' } },
    { '@type': 'Question', name: 'Do you offer vacation rental property management services?', acceptedAnswer: { '@type': 'Answer', text: 'Yes — Fab Vacay Vibes offers full-service STR property management including professional listing setup, dynamic pricing optimization, 24/7 guest communication, cleaning and maintenance coordination, guest screening, and monthly owner reporting. Currently serving Florida and California with nationwide expansion. Contact FabVacayVibes@gmail.com or call (727) 386-9642.' } },
    { '@type': 'Question', name: 'Can you help me find a vacation rental investment property?', acceptedAnswer: { '@type': 'Answer', text: 'Yes — our property finder service helps investors identify high-yield STR properties across 13+ markets including Clearwater FL, Joshua Tree CA, Smoky Mountains TN, Poconos PA, Myrtle Beach SC, Outer Banks NC, Moab UT, and more. Clients average 15%+ cash-on-cash returns. Use our free Rent Analyzer at fabvacayvibes.com/rent-analyzer to get an instant revenue estimate for any US address.' } },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <Script
          id="org-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        <Script
          id="faq-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      </head>
      <body>
        {/* GA4 — loaded after the page is interactive so it does not block rendering */}
        <Script
          id="ga4-script"
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtag/js?id=G-GP6D3BGY20"
        />
        <Script
          id="ga4-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{ __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            // Consent mode v2 defaults — denied until user accepts (EU/UK).
            // For non-EU/UK visitors the CookieConsent component never fires,
            // so these defaults remain; GA4 still fires but without ad signals.
            var _ga4IsEuUk=(function(){try{var tz=Intl.DateTimeFormat().resolvedOptions().timeZone;return['Europe/','Atlantic/Reykjavik','Atlantic/Faroe'].some(function(p){return tz.indexOf(p)===0});}catch(e){return false;}})();
            // Ad signals follow the same rule as analytics: off until consent for
            // EU/UK, on elsewhere — so Google Ads can attribute bookings to clicks.
            var _consentDefault = _ga4IsEuUk ? 'denied' : 'granted';
            gtag('consent', 'default', {
              analytics_storage: _consentDefault,
              ad_storage: _consentDefault,
              ad_user_data: _consentDefault,
              ad_personalization: _consentDefault,
              wait_for_update: _ga4IsEuUk ? 2000 : 0,
            });
            gtag('config', 'G-GP6D3BGY20', { send_page_view: true });
          ` }}
        />
        {/* OpenAI Ads pixel — pixel ID: MWSrz3MmkXqKVrZTzNtaEM */}
        <Script
          id="openai-pixel"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{ __html: `
            var _oaiqIsEuUk=(function(){try{var tz=Intl.DateTimeFormat().resolvedOptions().timeZone;return['Europe/','Atlantic/Reykjavik','Atlantic/Faroe'].some(function(p){return tz.indexOf(p)===0});}catch(e){return false;}})();
            !function(w,d,s,u){if(w.oaiq)return;var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;var e=d.createElement(s);e.async=1;e.src=u;var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(e,f)}(window,document,'script','https://bzrcdn.openai.com/sdk/oaiq.min.js');
            if(_oaiqIsEuUk){oaiq('consent',false);}
            oaiq('init',{pixelId:'MWSrz3MmkXqKVrZTzNtaEM'});
            oaiq('measure','page_viewed',{type:'contents'});
          ` }}
        />
        {/* Meta (Facebook/Instagram) Pixel — loads only when NEXT_PUBLIC_META_PIXEL_ID is set.
            EU/UK visitors start revoked; CookieConsent grants it on Accept. */}
        {META_PIXEL_ID && (
          <Script
            id="meta-pixel"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{ __html: `
              var _fbqIsEuUk=(function(){try{var tz=Intl.DateTimeFormat().resolvedOptions().timeZone;return['Europe/','Atlantic/Reykjavik','Atlantic/Faroe'].some(function(p){return tz.indexOf(p)===0});}catch(e){return false;}})();
              !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
              if(_fbqIsEuUk){fbq('consent','revoke');}
              fbq('init',${JSON.stringify(META_PIXEL_ID)});
              fbq('track','PageView');
            ` }}
          />
        )}
        {/* Captures UTM params and OpenAI oppref on first landing */}
        <UtmCapture />
        {/* EU/UK GDPR + UK PECR cookie consent banner */}
        <CookieConsent />
        {children}
      </body>
    </html>
  )
}

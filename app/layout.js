import "./globals.css";
import { headers } from "next/headers";
import { userAgent } from "next/server";
import Providers from "./providers";
import Header from "@/components/header/Header";
import Footer from "@/components/footer/Footer";
import Modal from "@/components/elements/Modal";
import ScrollToTop from "@/components/ScrollToTop";
import PlayerProvider from "@/components/player/PlayerProvider";
import MiniPlayer from "@/components/player/MiniPlayer";
import AccessibilityMenu from "@/components/accessibility/AccessibilityMenu";
import FeedbackWidget from "@/components/feedback/FeedbackWidget";
import { BOOT_SCRIPT } from "@/components/accessibility/a11ySettings";
import { READING_BOOT } from "@/lib/learning";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, OG_IMAGES } from "@/lib/site";

export const viewport = { themeColor: "#0053a0" };

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} - ${SITE_DESCRIPTION}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: "צדקו יחדיו - בית מדרש לאיחוד התלמודים, מקום ללימוד מעמיק באחדות התורה.",
  keywords: ["צדקו יחדיו", "בית מדרש", "איחוד התלמודים", "מיזוג התלמודים", "תלמוד ירושלמי", "תלמוד בבלי", "שיעורי תורה"],
  authors: [{ name: `${SITE_NAME} - ${SITE_DESCRIPTION}` }],
  alternates: { canonical: "/" },
  openGraph: {
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    locale: "he_IL",
    type: "website",
    url: "/",
    images: OG_IMAGES,
  },
  icons: { icon: "/favicon.ico", apple: "/logo192.png" },
};

// רוחב משוער לפי סוג המכשיר, עד שהדפדפן ימדוד את הרוחב האמיתי
const DEVICE_WIDTH = { mobile: 390, tablet: 820 };

export default async function RootLayout({ children }) {
  const { device } = userAgent({ headers: await headers() });
  const initialWidth = DEVICE_WIDTH[device.type] || 1280;

  return (
    // suppressHydrationWarning: הגדרות הנגישות נכתבות על <html> לפני שריאקט עולה
    <html lang="he" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT + READING_BOOT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Rubik:wght@300;400;500;700&family=Frank+Ruhl+Libre:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          דילוג לתוכן הראשי
        </a>
        <Providers initialWidth={initialWidth}>
          {/* הנגן הקבוע חי כאן, ולכן ממשיך לנגן במעבר בין דפים */}
          <PlayerProvider>
            <ScrollToTop />
            <Header />
            <main id="main-content" tabIndex={-1}>
              {children}
            </main>
            <Modal />
            <Footer />
            <MiniPlayer />
          </PlayerProvider>
        </Providers>
        <AccessibilityMenu />
        <FeedbackWidget />
      </body>
    </html>
  );
}

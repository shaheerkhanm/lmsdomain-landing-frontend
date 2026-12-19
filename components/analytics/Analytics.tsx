import Script from "next/script";
import { isProductionSite } from "@/lib/site";
import CookieBanner from "./CookieBanner";

// Google Analytics 4 property for lmsdomain.com (public ID, not a secret)
const GA_ID = (process.env.NEXT_PUBLIC_GA_ID || "G-Z39SGSJTC0").trim();

// EU + EEA + UK + Switzerland: analytics waits for the visitor's consent there
const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU",
  "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
];

/** GA4 with Consent Mode, live site only (never on staging or local). */
export default function Analytics() {
  if (!isProductionSite() || !/^G-[A-Z0-9]{4,20}$/.test(GA_ID)) return null;

  const init = `
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
var off={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
gtag('consent','default',Object.assign({analytics_storage:'denied',region:${JSON.stringify(CONSENT_REGIONS)},wait_for_update:500},off));
gtag('consent','default',Object.assign({analytics_storage:'granted'},off));
try{var c=localStorage.getItem('lmsd-consent');if(c==='granted'||c==='denied')gtag('consent','update',{analytics_storage:c});}catch(e){}
gtag('js',new Date());
gtag('config','${GA_ID}',{allow_google_signals:false,allow_ad_personalization_signals:false});
`;

  return (
    <>
      <Script id="ga-init" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: init }} />
      <Script id="ga-lib" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
      <CookieBanner />
    </>
  );
}

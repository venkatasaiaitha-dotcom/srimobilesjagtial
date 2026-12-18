import Link from "next/link";
import { notFound } from "next/navigation";
import { STORE_CONFIG } from "@/config/store";

const POLICIES: Record<
  string,
  { title: string; subtitle: string; paragraphs: string[] }
> = {
  shipping: {
    title: "Store Pickup & Enquiry Policy",
    subtitle: "How reservations and local availability work at Sri Mobiles Jagtial",
    paragraphs: [
      `${STORE_CONFIG.fullName} operates on a Showroom Pickup & Direct WhatsApp Enquiry model — we do not ship phones by courier or charge delivery fees.`,
      "When you reserve a smartphone online or enquire via WhatsApp, our Jagtial store team verifies physical counter stock and sets aside your preferred colour and RAM/storage variant.",
      "Customers inspect the sealed retail box, confirm IMEI/warranty status, and complete payment directly at our billing counter.",
    ],
  },
  returns: {
    title: "Return, Replacement & Brand Warranty Policy",
    subtitle: "Transparent support for sealed-box electronics",
    paragraphs: [
      "All smartphones, smartwatches, and branded accessories include official India manufacturer warranty covered at authorized service centers.",
      "Any factory-defect or DOA (Dead on Arrival) issue noticed during unboxing at our counter is handled immediately per the respective brand's DOA policy.",
      "Once unboxed and activated, software or hardware warranty claims are serviced through official brand service centers with your GST invoice from Sri Mobiles.",
    ],
  },
  privacy: {
    title: "Privacy Policy",
    subtitle: "How your contact & reservation details are used",
    paragraphs: [
      `Details submitted through our reservation checkout or Owner Contact Form (such as your name, mobile number, and optional email) are used solely by ${STORE_CONFIG.fullName} to respond to your product enquiry or hold your requested device.`,
      "We do not sell, rent, or share customer phone numbers with third-party marketing agencies.",
      "Wishlist and shopping bag selections are saved locally in your browser so your shortlist persists across visits.",
    ],
  },
  terms: {
    title: "Terms & Conditions",
    subtitle: "Store pricing, sample promotions, and availability terms",
    paragraphs: [
      "Product prices, specifications, and stock indicators displayed on this website are maintained for customer reference and confirmed at the time of WhatsApp enquiry or showroom billing.",
      "Sample promotional codes (such as SRI500) and showcase offers (exchange bonuses, bank/EMI desk options) are subject to in-store verification and brand eligibility rules.",
      `${STORE_CONFIG.fullName} reserves the right to update model pricing or stock status based on authorized distributor changes.`,
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="rounded-3xl bg-white border border-slate-200/80 p-8 sm:p-10 shadow-xs space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
            {STORE_CONFIG.fullName}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            {policy.title}
          </h1>
          <p className="text-sm text-slate-500 mt-1">{policy.subtitle}</p>
        </div>

        <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed pt-2 border-t border-slate-100">
          {policy.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
          <Link href="/" className="font-bold text-blue-700 hover:underline">
            ← Back to Home
          </Link>
          <Link href="/contact" className="font-bold text-slate-700 hover:text-blue-700">
            Contact Store Support →
          </Link>
        </div>
      </div>
    </div>
  );
}

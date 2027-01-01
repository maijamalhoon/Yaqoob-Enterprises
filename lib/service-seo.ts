import type { Metadata } from "next";
import { SITE_URL } from "@/lib/env";
import { businessLocationLabel } from "@/lib/business-display";
import { servicePath } from "@/lib/service-paths";
import type { BusinessSettings, Service, ServiceCategory } from "@/lib/types";

export function shopPageTitle(settings: BusinessSettings) {
  return `Print Shop in ${businessLocationLabel(settings.address)} | ${settings.business_name}`;
}

export type LandingService = {
  slug: string;
  title: string;
  description: string;
  /** Search result text, when it should say more than the page introduction. */
  searchDescription?: string;
};

/** Typing has one page, inside the services catalogue. */
export const TYPING_PAGE = "/services/typing-online/urdu-english-typing";

export function landingMetadata({ slug, title, searchDescription, ...page }: LandingService): Metadata {
  const description = searchDescription ?? page.description;
  const canonical = `${SITE_URL}/${slug}`;
  const shared = {
    title: `${title} | Yaqoob Enterprises`,
    description,
    images: [{
      url: "/opengraph-image.jpg",
      width: 1200,
      height: 630,
      alt: "Yaqoob Enterprises print shop in Akhtar Colony, Karachi",
    }],
  };
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      ...shared,
      type: "website",
      locale: "en_PK",
      siteName: "Yaqoob Enterprises",
      url: canonical,
    },
    twitter: { ...shared, card: "summary_large_image" },
  };
}

export type OfficialContext = {
  source: string;
  title: string;
  body: string;
  url: string;
};

export type ServiceFaq = {
  question: string;
  answer: string;
};

type ServiceOverride = {
  /** One plain line under the title. Used instead of the catalogue text. */
  lead?: string;
  heading: (location: string) => string;
  title: (businessName: string) => string;
  description: (location: string, businessName: string) => string;
  commonRequests?: string[];
  officialContext?: OfficialContext;
  faqs?: ServiceFaq[];
};

type CategoryOverride = {
  heading: (location: string) => string;
  title: (businessName: string) => string;
  description: (location: string, businessName: string) => string;
};

const categoryOverrides: Record<string, CategoryOverride> = {
  "printing-photos": {
    heading: () => "Printing, Photocopy & Photos",
    title: (businessName) => `Printing, Copy & Photos Karachi | ${businessName}`,
    description: (location) =>
      `Printing, photocopying, photo printing and document scanning in ${location}. Bulk notes and assignments are discounted.`,
  },
  "typing-online": {
    heading: () => "Online Forms, Typing & CVs",
    title: (businessName) => `Online Forms, Typing & CVs Karachi | ${businessName}`,
    description: (location) =>
      `Help with job and admission forms, Urdu and English typing, and CVs in ${location}.`,
  },
  documents: {
    heading: () => "Agreements & Document Typing",
    title: (businessName) => `Agreement Typing Karachi | ${businessName}`,
    description: (location) =>
      `Typing and formatting for rental agreements, vehicle sale documents and affidavits in ${location}.`,
  },
  biometric: {
    heading: () => "NADRA e-Sahulat Biometrics",
    title: (businessName) => `NADRA e-Sahulat & Biometrics Karachi | ${businessName}`,
    description: (location) =>
      `Biometric verification for supported e-Sahulat, FBR, PSW and vehicle-transfer cases in ${location}.`,
  },
  payments: {
    heading: () => "Cash, Bills & Money Transfers",
    title: (businessName) => `Cash & Money Transfer Karachi | ${businessName}`,
    description: (location) =>
      `Supported cash deposits, withdrawals, bill payments and domestic transfers in ${location}.`,
  },
  tickets: {
    heading: () => "Train, Bus & Airline Tickets",
    title: (businessName) => `Train, Bus & Air Tickets Karachi | ${businessName}`,
    description: (location, businessName) =>
      `Ticket booking assistance for train, bus and air travel at ${businessName} in ${location}.`,
  },
  retail: {
    heading: () => "Stationery & Mobile Accessories",
    title: (businessName) => `Stationery & Accessories Karachi | ${businessName}`,
    description: (location, businessName) =>
      `School and office stationery, files, registers, chargers and cables at ${businessName} in ${location}. Ask about availability.`,
  },
  laptop: {
    heading: (location) => `Laptop, Windows & Software Support in ${location}`,
    title: (businessName) => `Laptop & Windows Support Karachi | ${businessName}`,
    description: (location, businessName) =>
      `Windows 10/11 installation, hardware drivers, essential software setup, and laptop troubleshooting at ${businessName} in ${location}.`,
  },
  "web-development-seo": {
    heading: () => "Website Development & SEO",
    title: (businessName) => `Business Websites & SEO Karachi | ${businessName}`,
    description: (location, businessName) =>
      `${businessName} in ${location} builds full-stack websites for shops and businesses, with an admin page, WhatsApp orders and Google setup.`,
  },
};

const serviceOverrides: Record<string, ServiceOverride> = {
  "colour-black-white-printing": {
    heading: () => "Printing, Copies & Scanning",
    title: (businessName) => `Printing & Document Scanning, Karachi | ${businessName}`,
    description: (location, businessName) =>
      `Colour and black-and-white prints, copies and PDF scans at ${businessName} in ${location}.`,
    commonRequests: [
      "Black-and-white and colour laser prints",
      "Class sets of notes and assignments",
      "Photocopies of CNICs, forms and certificates",
      "Multi-page document scans saved as one PDF",
    ],
    faqs: [
      {
        question: "Can I order before visiting?",
        answer: "Send your file, colour, paper size and quantity on WhatsApp. We’ll confirm the price and pickup time.",
      },
      {
        question: "What paper sizes do you offer?",
        answer: "Choose A4, A3 or Legal. Ask about paper weight and finish when you send your file.",
      },
      {
        question: "Where is the shop?",
        answer: "Find us at Plot 7, Street 1, Sector B, Akhtar Colony, Karachi. We’re next to Jumma Khan, near Jamia Masjid Muhammadi.",
      },
      {
        question: "How do I collect an evening order?",
        answer: "Check our shop hours and confirm a pickup time on WhatsApp before you leave.",
      },
    ],
  },
  "photocopy-scanning": {
    heading: (location) => `Photocopy & Document Scanning in ${location}`,
    title: (businessName) => `Photocopy & Scanning Karachi | ${businessName}`,
    description: (location, businessName) =>
      `Get double-sided photocopies or document scans as PDFs at ${businessName} in ${location}. Ask for delivery by WhatsApp or email.`,
    commonRequests: [
      "Clear CNIC and document photocopies",
      "High-resolution multi-page PDF scanning",
      "Scan and share directly to WhatsApp or email",
      "Enlargement or reduction of documents",
    ],
    faqs: [
      {
        question: "Can scanned documents be sent directly to my email or WhatsApp?",
        answer: "Yes. We can share a PDF or JPG by WhatsApp or email.",
      },
    ],
  },
  "passport-size-photos": {
    heading: () => "Passport-Size Photos",
    title: (businessName) => `Passport & ID Photos Karachi | ${businessName}`,
    description: (location, businessName) =>
      `Passport-size photos with white or blue backgrounds for CNICs, passports, visas and applications at ${businessName} in ${location}.`,
    commonRequests: [
      "White-background passport photos",
      "Blue-background photos for forms",
      "Digital copies for online applications",
      "Photo sets in your requested size",
    ],
    faqs: [
      {
        question: "Can I send a portrait before visiting?",
        answer: "Send a clear portrait and required size on WhatsApp. Confirm the photo and timing before visiting.",
      },
      {
        question: "Can I choose a white or blue background?",
        answer: "Yes. Check the instructions on your form for the required colour and size.",
      },
    ],
  },
  "urdu-english-typing": {
    lead: "We type in Urdu and English, and make CVs. Print or PDF.",
    heading: () => "Urdu & English Composing, Typing & CVs",
    title: (businessName) => `Urdu & English Composing & Typing | ${businessName}`,
    description: (location, businessName) =>
      `Urdu and English composing and typing for notes, exam papers, letters and CVs at ${businessName} in ${location}.`,
    commonRequests: [
      "Notes, exam papers and assignments",
      "CVs for local and overseas jobs",
      "Urdu applications, notices and letters",
      "English letters and applications",
      "Editable files and print-ready PDFs",
    ],
    faqs: [
      {
        question: "Can you prepare a CV from my details?",
        answer: "Share your education, work history and contact details, or bring your current CV. Printed and PDF copies are available.",
      },
      {
        question: "Do you type Urdu applications and official letters?",
        answer: "Yes. We type Urdu in InPage or Unicode for letters, notices and applications.",
      },
    ],
  },
  "online-forms-applications": {
    lead: "We help you fill online forms for jobs and admissions.",
    heading: () => "Online Forms & Job Applications",
    title: (businessName) => `Online Forms & Applications Karachi | ${businessName}`,
    description: (location, businessName) =>
      `Help with job and admission forms, document resizing and fee challans at ${businessName} in ${location}.`,
    commonRequests: [
      "FPSC, SPSC, STS, NTS and PTS job applications",
      "College and university admissions",
      "Photo, signature and document resizing",
      "Fee challans and payment slips",
    ],
    faqs: [
      {
        question: "What documents should I bring when applying for an online job?",
        answer: "Bring your original CNIC, education certificates, any relevant experience letters, a photo and a mobile number for SMS codes.",
      },
      {
        question: "Do you help resize photos and documents for portals?",
        answer: "Yes. We resize, crop and compress files to match the portal's stated requirements.",
      },
    ],
  },
  "cv-preparation": {
    heading: (location) => `CV Preparation & Formatting in ${location}`,
    title: (businessName) => `CV Preparation in Karachi | ${businessName}`,
    description: (location, businessName) =>
      `Get a new CV or update your current one at ${businessName} in ${location}. Ask for a printed copy or PDF.`,
    commonRequests: [
      "New CV creation for fresh graduates and experienced professionals",
      "Updating existing CV with new job history and contact info",
      "Formatting CVs for Gulf and overseas job applications",
    ],
  },
  "fbr-registration-assistance": {
    heading: (location) => `FBR Filer & Tax Assistance in ${location}`,
    title: (businessName) => `FBR NTN & Filer Help Karachi | ${businessName}`,
    description: (location, businessName) =>
      `Assistance with FBR NTN registration, Iris portal guidance, and tax filing documentation support at ${businessName} in ${location}.`,
    commonRequests: [
      "FBR NTN registration assistance",
      "Iris portal login guidance",
      "Tax filing document preparation",
    ],
  },
  "agreements-document-preparation": {
    lead: "We type and print rent and sale agreements, affidavits and applications.",
    heading: () => "Agreements & Document Preparation",
    title: (businessName) => `Rent Agreement Typing Karachi | ${businessName}`,
    description: (location, businessName) =>
      `Typing for rental agreements, vehicle sale documents, affidavits and related paperwork at ${businessName} in ${location}.`,
    commonRequests: [
      "Rental agreements (kirayanama) in Urdu or English",
      "Car and motorcycle sale agreements",
      "Affidavits (bayan-e-halfi) and undertakings",
      "Formatting and printing on stamp paper",
    ],
    faqs: [
      {
        question: "What details are needed for a rent agreement?",
        answer: "Bring CNIC copies for both parties and witnesses, the property address, rent, deposit and tenancy period.",
      },
      {
        question: "Can you print directly on legal stamp paper?",
        answer: "We can format documents for stamp paper. Confirm the required paper size before printing.",
      },
    ],
  },
  "general-biometric-esahulat": {
    heading: () => "NADRA e-Sahulat Biometric Verification",
    title: (businessName) => `NADRA Biometric Verification Karachi | ${businessName}`,
    description: (location, businessName) =>
      `Biometric verification for supported general, FBR, PSW and vehicle-transfer cases at ${businessName} in ${location}.`,
    commonRequests: [
      "NADRA e-Sahulat general biometric verification",
      "Vehicle / ETO transfers for car and motorcycle buyers and sellers",
      "FBR Sales Tax registration checks",
      "Pakistan Single Window (PSW) subscriptions and renewals",
    ],
    officialContext: {
      source: "NADRA",
      title: "About NADRA biometric verification",
      body:
        "NADRA provides electronic identity checks through its e-Sahulat franchise network.",
      url: "https://www.nadra.gov.pk/verification",
    },
    faqs: [
      {
        question: "What is required for vehicle transfer biometric verification?",
        answer: "Bring your original CNIC, registered phone, vehicle number and transaction tracking ID. The person providing fingerprints must visit in person.",
      },
      {
        question: "How long does a NADRA biometric verification take?",
        answer: "The time depends on the verification system. Check availability before visiting.",
      },
      {
        question: "Do you handle FBR Sales Tax and PSW biometrics?",
        answer: "We handle supported FBR Sales Tax and PSW cases. Confirm requirements before visiting.",
      },
    ],
  },
  "fbr-sales-tax-biometric": {
    heading: (location) => `FBR Sales Tax Biometric Verification in ${location}`,
    title: (businessName) => `FBR Sales Tax Biometrics Karachi | ${businessName}`,
    description: (location, businessName) =>
      `FBR Sales Tax biometric verification for Iris registrations at the ${businessName} e-Sahulat counter in ${location}.`,
    commonRequests: [
      "FBR Sales Tax 30-day biometric compliance",
      "NADRA e-Sahulat biometric verification for Iris registration",
      "Verification receipt confirmation",
    ],
    officialContext: {
      source: "FBR",
      title: "FBR Sales Tax biometric requirement",
      body:
        "FBR states that a person registered for Sales Tax through Iris is required to visit a NADRA e-Sahulat Centre within 30 days for biometric verification.",
      url: "https://www.fbr.gov.pk/categ/sales-tax-payment/51147/50848/101152",
    },
    faqs: [
      {
        question: "When should I get my FBR Sales Tax biometric done?",
        answer: "FBR mandates that you visit a NADRA e-Sahulat counter within 30 days of registration on Iris. Failing to complete biometric verification may lead to temporary suspension of your Sales Tax registration.",
      },
    ],
  },
  "fbr-psw-biometric": {
    heading: (location) => `PSW Biometric Verification in ${location}`,
    title: (businessName) => `PSW Biometrics Karachi | ${businessName}`,
    description: (location, businessName) =>
      `Biometric verification for Pakistan Single Window (PSW) subscriptions and renewals at ${businessName} in ${location}.`,
    commonRequests: [
      "PSW subscriber biometric verification",
      "Pakistan Single Window account renewal biometric",
      "Authorized representative verification check",
    ],
    officialContext: {
      source: "Pakistan Single Window",
      title: "PSW subscription biometric step",
      body:
        "PSW states that biometric verification is the final subscription step and directs the subscriber to a NADRA e-Sahulat franchise.",
      url: "https://psw.gov.pk/subscription",
    },
  },
  "eto-vehicle-biometric": {
    heading: (location) => `Vehicle & ETO Biometric Verification in ${location}`,
    title: (businessName) => `Vehicle Transfer Biometrics Karachi | ${businessName}`,
    description: (location, businessName) =>
      `Buyer and seller biometrics for car and motorcycle transfers at the ${businessName} e-Sahulat counter in ${location}.`,
    commonRequests: [
      "Car transfer biometric verification",
      "Motorcycle ownership transfer biometric",
      "Buyer and seller e-Sahulat verification",
    ],
    officialContext: {
      source: "NADRA",
      title: "Vehicle transfer biometric verification",
      body:
        "NADRA lists biometric verification for vehicle transfer among the services supported through its Multi Biometric Verification System.",
      url: "https://www.nadra.gov.pk/registrationServicesOP",
    },
    faqs: [
      {
        question: "Do the buyer and seller need to visit together?",
        answer: "Ask if separate visits are possible for your transaction. Each person needs an original CNIC and the transaction tracking number.",
      },
    ],
  },
  "cash-deposit-withdrawal-transfer": {
    lead: "Deposit, withdraw or send money within Pakistan, and pay bills.",
    heading: () => "Cash Deposits, Withdrawals & Transfers",
    title: (businessName) => `Cash Deposits & Transfers Karachi | ${businessName}`,
    description: (location, businessName) =>
      `Supported cash deposits, withdrawals, utility bill payments and domestic transfers at ${businessName} in ${location}.`,
    commonRequests: [
      "Money transfers within Pakistan",
      "Supported wallet deposits and withdrawals",
      "Electricity, gas, water and internet bills",
      "Transaction receipts",
    ],
    faqs: [
      {
        question: "Can I pay my utility bills here?",
        answer: "We process supported electricity, gas, water, phone and internet bills. Ask us to confirm your biller.",
      },
    ],
  },
  "railway-airline-bus-tickets": {
    lead: "Tell us your route and date. We check seats and fares, and help you book.",
    heading: () => "Train, Bus & Airline Tickets",
    title: (businessName) => `Train, Bus & Airline Tickets Karachi | ${businessName}`,
    description: (location, businessName) =>
      `Booking assistance for Pakistan Railways, intercity buses and airline tickets at ${businessName} in ${location}.`,
    commonRequests: [
      "Pakistan Railways tickets in economy and AC classes",
      "Intercity bus reservations",
      "Domestic flight enquiries and printed e-tickets",
      "Timetables and fares",
    ],
    faqs: [
      {
        question: "What do I need to book a train ticket?",
        answer: "Bring the passenger’s CNIC and mobile number. Tell us the route, date and preferred class.",
      },
      {
        question: "Can you check train seat availability before booking?",
        answer: "Yes. We can check current seat availability and fares before booking.",
      },
    ],
  },
  "stationery-mobile-accessories": {
    lead: "Ask on WhatsApp if we have it before you come.",
    heading: () => "Stationery & Mobile Accessories",
    title: (businessName) => `Stationery & Mobile Accessories Karachi | ${businessName}`,
    description: (location, businessName) =>
      `School and office stationery, chargers, cables and mobile accessories at ${businessName} in ${location}.`,
    commonRequests: [
      "Box files, clear bags, staplers and registers",
      "A4 printing paper reams and envelopes",
      "USB-C and Lightning cables, chargers and adapters",
      "Earphones and OTG adapters",
    ],
  },
  "windows-software-support": {
    heading: (location) => `Laptop, Windows & Software Support in ${location}`,
    title: (businessName) => `Windows & Laptop Setup Karachi | ${businessName}`,
    description: (location, businessName) =>
      `Get help with Windows setup, drivers, Microsoft Office and laptop software at ${businessName} in ${location}.`,
    commonRequests: [
      "Clean Windows 10 and Windows 11 installation and activation",
      "Display, Wi-Fi, audio, and printer driver installations",
      "Microsoft Office, PDF readers, and essential business software setup",
      "Basic virus cleanup and slow laptop troubleshooting",
    ],
  },
  "website-development-full-stack-seo": {
    lead: "We build new websites for businesses, and fix old ones.",
    heading: () => "Website Development & SEO",
    title: (businessName) => `Web Development & SEO Karachi | ${businessName}`,
    description: (location, businessName) =>
      `Business websites, web apps, redesign, maintenance and SEO support from ${businessName} in ${location}.`,
    commonRequests: [
      "Full-stack websites for shops and businesses",
      "An admin page to change your prices, services and photos yourself",
      "WhatsApp orders and price calculators",
      "Redesign, fixes and speed for an old website",
      "Google Search and Google Maps setup",
    ],
    faqs: [
      {
        question: "Can I see a website you built?",
        answer: "You’re on one. This website shows live shop hours, works out print prices, sends orders to WhatsApp and has an admin page for the shop.",
      },
      {
        question: "What does full-stack mean?",
        answer: "We build the pages your customers see, the database behind them and your admin login. You don’t need a second developer.",
      },
      {
        question: "How long does it take to develop a business website?",
        answer: "A 4 to 8 page business website with WhatsApp enquiries usually takes 5 to 7 working days.",
      },
      {
        question: "Will my website rank on Google for local searches?",
        answer: "We include structured data, local keywords, mobile optimization and fast pages to support search visibility.",
      },
    ],
  },
};

function clean(value: string | null | undefined) {
  return String(value || "").trim();
}

export function getCategorySeo(category: ServiceCategory, settings: BusinessSettings) {
  const location = businessLocationLabel(settings.address);
  const override = categoryOverrides[category.slug];
  const isBiometric = category.slug === "biometric";
  const heading = override?.heading(location) || category.title;
  const title = override?.title(settings.business_name) || `${category.title} in Karachi | ${settings.business_name}`;
  const description =
    override?.description(location, settings.business_name) ||
    `${category.description} Visit ${settings.business_name} in ${location}.`;
  const keywords = [heading, location, settings.business_name];

  return { heading, title, description, location, isBiometric, keywords };
}

export function getServiceSeo(
  category: ServiceCategory,
  service: Service,
  settings: BusinessSettings,
) {
  const location = businessLocationLabel(settings.address);
  const override = serviceOverrides[service.slug];
  const customTitle = clean(service.seo_title);
  const customDescription = clean(service.seo_description);
  const heading = override?.heading(location) || `${service.title} in ${location}`;
  const title =
    customTitle ||
    override?.title(settings.business_name) ||
    `${service.title} in Karachi | ${settings.business_name}`;
  const description =
    customDescription ||
    override?.description(location, settings.business_name) ||
    `${service.short_description} Visit ${settings.business_name} in ${location}.`;

  return {
    heading,
    title,
    description,
    lead: override?.lead,
    commonRequests: override?.commonRequests || [],
    location,
    officialContext: override?.officialContext || null,
    isBiometric: category.slug === "biometric",
    canonicalPath: servicePath(category.slug, service.slug),
    keywords: [heading, location, settings.business_name],
    faqs: override?.faqs || [],
  };
}

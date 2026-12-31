import { SHOP_DIRECTIONS_URL, SHOP_LOCATION } from "../../lib/business-links.ts";
import { chromium } from "playwright";

const baseUrl = (process.env.BASE_URL || "https://yaqoob-enterprises.vercel.app").replace(/\/$/, "");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function normalizeText(value) {
  return String(value || "").replace(/\s+/g, " ").trim().toLowerCase();
}

async function openHealthy(page, path) {
  let lastError;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    try {
      const response = await page.goto(`${baseUrl}${path}`, { waitUntil: "domcontentloaded", timeout: 20_000 });
      if (response && response.status() < 400) {
        await page.waitForFunction(() => Boolean(document.querySelector("h1")?.textContent?.trim()), null, { timeout: 10_000 });
        return response;
      }
      lastError = new Error(`${path} returned ${response?.status() ?? "no response"}`);
    } catch (error) {
      lastError = error;
    }
    await page.waitForTimeout(5_000);
  }
  throw lastError || new Error(`Could not open ${path}`);
}

async function assertNoHorizontalOverflow(page, label) {
  const dimensions = await page.evaluate(() => ({
    // Mobile browsers can expand innerWidth to include overflowing content.
    width: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  assert(dimensions.scrollWidth <= dimensions.width + 1, `${label} overflows horizontally: ${dimensions.scrollWidth}px > ${dimensions.width}px`);
}

async function assertHomepage(page, label, { mobileNav }) {
  await openHealthy(page, "/");
  await assertNoHorizontalOverflow(page, `${label} homepage`);

  const serviceCards = page.locator("#services article, #services [id^='service-card-'], #services .minimal-service-item, #services .home-service-list > li");
  const count = await serviceCards.count();
  assert(count >= 8, `${label}: expected at least 8 main services, found ${count}.`);

  assert((await page.locator("#quick-request form, #get-in-touch form").count()) >= 1, `${label}: homepage quick-request form is missing.`);
  assert((await page.locator("footer").count()) === 1, `${label}: homepage footer is missing.`);
  assert((await page.locator("#rates-preview dl > div").count()) === 6, `${label}: popular prices are missing.`);
  assert((await page.locator('#rates-preview a[href="/rates"]').count()) === 1, `${label}: full rate list link is missing.`);

  if (page.viewportSize().width === 390 || page.viewportSize().width === 1440) {
    const calculator = page.locator("#rates-preview");
    await calculator.getByRole("radio", { name: "Passport Photos · 8" }).check();
    await calculator.getByRole("button", { name: "Increase quantity" }).click();
    assert((await calculator.locator("output").innerText()) === "Rs. 400", `${label}: estimate for two photo sets is incorrect.`);
    const estimateUrl = new URL(await calculator.locator('a[href^="https://wa.me/"]').getAttribute("href"));
    assert(estimateUrl.searchParams.get("text")?.includes("Sets of 8: 2"), `${label}: quote link lost the selected quantity.`);
    await calculator.getByRole("button", { name: "Set quantity to 5", exact: true }).click();
    assert(await calculator.locator("output").innerText() === "Rs. 1,000", `${label}: preset did not update the price.`);
    await calculator.getByRole("radio", { name: "Delivery, Rs. 300" }).check();
    assert(await calculator.locator("output").innerText() === "Rs. 1,300", `${label}: delivery fee is missing from the total.`);
    const deliveryUrl = new URL(await calculator.locator('a[href^="https://wa.me/"]').getAttribute("href"));
    assert(deliveryUrl.searchParams.get("text")?.includes("Delivery (Rs. 300)"), `${label}: WhatsApp message lost the delivery choice.`);
    const presetUrl = new URL(await calculator.locator('a[href^="https://wa.me/"]').getAttribute("href"));
    assert(presetUrl.searchParams.get("text")?.includes("Sets of 8: 5"), `${label}: preset did not update the quote.`);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  }

  if (mobileNav) {
    const mobileToggle = page.locator("#mobileMenuBtn");
    assert((await mobileToggle.count()) >= 1, `${label}: mobile navigation toggle should be available.`);
  } else {
    const whatsapp = page.locator("#header-whatsapp-btn, .header-text-action--primary");
    assert((await whatsapp.count()) >= 1, `${label}: desktop WhatsApp header action is missing.`);
    assert((await whatsapp.innerText()).includes("WhatsApp"), `${label}: desktop WhatsApp action lost its visible label.`);
  }

  // Wait for the *visible* home hero, not a transient/hidden heading during streaming.
  const hero = page.locator("#hero-section h1");
  await hero.waitFor({ state: "visible", timeout: 15_000 });
  const heroHeading = await hero.boundingBox();
  const heroMetrics = await hero.evaluate((element) => ({
    width: element.getBoundingClientRect().width,
    parentWidth: element.parentElement?.getBoundingClientRect().width,
    viewport: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  assert(heroHeading && heroHeading.width > 0 && heroHeading.width <= page.viewportSize().width,
    `${label}: visible hero heading exceeds viewport width: ${JSON.stringify(heroMetrics)}.`);
}

const browser = await chromium.launch({ headless: true });
try {
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await desktop.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.route("**/api/analytics", async (route) => {
    await route.fulfill({ status: 204, body: "" });
  });
  await page.route("https://www.googletagmanager.com/**", (route) => route.abort());
  await page.route(/https:\/\/[^/]*google-analytics\.com\/.*/, (route) => route.abort());

  const homepageResponse = await openHealthy(page, "/");
  const csp = homepageResponse.headers()["content-security-policy"] || "";
  assert(csp.includes("script-src"), "Homepage is missing its Content-Security-Policy script directive.");
  assert(!csp.includes("'unsafe-eval'"), "Production CSP must not allow unsafe-eval.");

  const structuredData = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) =>
    nodes.flatMap((node) => {
      try {
        return [JSON.parse(node.textContent || "{}")];
      } catch {
        return [];
      }
    }),
  );
  const websiteData = structuredData.find((item) => item?.["@type"] === "WebSite");
  const businessData = structuredData.find((item) => Array.isArray(item?.["@type"]) && item["@type"].includes("LocalBusiness"));
  assert(Boolean(websiteData?.name), "Homepage is missing configured WebSite structured data.");
  assert(Boolean(businessData), "Homepage is missing LocalBusiness structured data.");
  assert(businessData.geo?.latitude === SHOP_LOCATION.latitude && businessData.geo?.longitude === SHOP_LOCATION.longitude, "Business schema pin differs from the verified Google location.");
  assert(businessData.address?.postalCode === SHOP_LOCATION.postalCode, "Business schema postcode differs from the verified Google location.");
  assert(Boolean(businessData?.address?.streetAddress), "Homepage is missing LocalBusiness address data.");
  assert(Array.isArray(businessData?.sameAs), "Business entity is missing sameAs identity links.");
  assert(businessData.sameAs.some((url) => String(url).includes("facebook.com/yaqoobenterprises1")), "Facebook profile is missing from business schema.");
  assert(businessData.sameAs.some((url) => String(url).includes("instagram.com/yaqoobenterprises1")), "Instagram profile is missing from business schema.");
  assert(businessData.sameAs.includes("https://maps.app.goo.gl/fxKpDcfcnYVKojGv6"), "Official Google Business Profile identity is missing.");
  assert(businessData.hasMap === SHOP_DIRECTIONS_URL, "LocalBusiness hasMap must point to shop directions.");
  assert((await page.locator('#hero-directions-cta').getAttribute("href")) === SHOP_DIRECTIONS_URL, "Homepage directions point to a stale map.");
  assert((await page.locator('footer a[href="https://maps.app.goo.gl/fxKpDcfcnYVKojGv6"]').count()) === 1, "Footer business profile link is missing.");

  const catalogCategories = businessData?.hasOfferCatalog?.itemListElement || [];
  const catalogServices = catalogCategories.flatMap((category) => category?.itemListElement || []);
  assert(catalogCategories.length >= 7, `Expected at least 7 service categories in OfferCatalog; found ${catalogCategories.length}.`);
  assert(catalogServices.length >= 9, `Expected at least 9 public services in OfferCatalog; found ${catalogServices.length}.`);
  assert((await page.locator("#services article, #services [id^='service-card-'], #services .minimal-service-item, #services .home-service-list > li").count()) >= 8, "Homepage must show main services.");
  assert((await page.title()).includes(websiteData.name), "Homepage title should follow the configured business identity.");
  const visibleBusinessName = normalizeText(businessData.name).replace(/\s+/g, "");
  const visibleBrandText = normalizeText(await page.locator('#brand-logo-link').innerText()).replace(/\s+/g, "");
  assert(visibleBusinessName && visibleBrandText.includes(visibleBusinessName), "Homepage header is missing the configured LocalBusiness name.");
  await assertNoHorizontalOverflow(page, "Desktop homepage");

  const sitemapResponse = await page.request.get(`${baseUrl}/sitemap.xml`);
  assert(sitemapResponse.ok(), `Sitemap returned ${sitemapResponse.status()}.`);
  const sitemapText = await sitemapResponse.text();
  const categoryEntries = sitemapText.match(/<loc>[^<]*\/services\/[^/<]+<\/loc>/g) || [];
  const detailEntries = sitemapText.match(/<loc>[^<]*\/services\/[^/<]+\/[^/<]+<\/loc>/g) || [];
  assert(categoryEntries.length >= 7, `Expected at least 7 active service categories in sitemap; found ${categoryEntries.length}.`);
  assert(detailEntries.length >= 9, `Expected at least 9 public service detail URLs in sitemap; found ${detailEntries.length}.`);

  assert(!/nadra-esahulat|services\/biometric/.test(sitemapText), "Unavailable NADRA pages appear in the sitemap.");
  for (const [source, destination] of [
    ["/services/printing-photos/photocopy-scanning", "/services/printing-photos/colour-black-white-printing"],
    ["/services/typing-online/cv-preparation", "/services/typing-online/urdu-english-typing"],
    ["/services/biometric/fbr-sales-tax-biometric", "/nadra-esahulat"],
    ["/services/biometric/fbr-psw-biometric", "/nadra-esahulat"],
    ["/services/biometric/eto-vehicle-biometric", "/nadra-esahulat"],
  ]) {
    const response = await page.request.get(`${baseUrl}${source}`, { maxRedirects: 0 });
    assert([301, 307, 308].includes(response.status()), `${source} should redirect; received ${response.status()}.`);
    const location = response.headers().location || "";
    assert(location.endsWith(destination), `${source} redirects to the wrong destination: ${location}`);
  }

  await openHealthy(page, "/rates");
  await assertNoHorizontalOverflow(page, "Desktop rate list");
  assert((await page.locator("main section[aria-labelledby$='-title']").count()) === 5, "Rate list must contain five service groups.");
  assert((await page.locator("h1").first().innerText()).includes("Printing & photocopy rates"), "Rate list heading should clearly name printing and photocopy.");
  assert((await page.locator('nav[aria-label="Browse rate categories"] a').count()) === 5, "Rate list category navigation is missing.");
  const rateStructuredData = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) => nodes.map((node) => {
    try { return JSON.parse(node.textContent || "{}"); } catch { return null; }
  }).filter(Boolean));
  const rateBreadcrumbs = rateStructuredData.find((item) => item?.["@type"] === "BreadcrumbList");
  assert(rateBreadcrumbs?.itemListElement?.length === 2, "Rate list breadcrumb structured data is missing.");
  const rateCatalog = rateStructuredData.find((item) => item["@type"] === "OfferCatalog");
  const offers = rateCatalog?.itemListElement.flatMap((group) => group.itemListElement) || [];
  assert(offers.length === 20 && offers.every((offer) => offer.priceSpecification.priceCurrency === "PKR"), "Rate schema must include all published PKR prices.");
  assert(offers.find((offer) => offer.itemOffered.name === "A4 Photocopy")?.priceSpecification.price === 10, "A4 photocopy schema price is incorrect.");
  const range = offers.find((offer) => offer.itemOffered.name === "A3 Colour Print")?.priceSpecification;
  assert(range?.minPrice === 150 && range.maxPrice === 300, "A3 colour schema range is incorrect.");
  assert((await page.locator("main dl > div").count()) === 20, "2026 rate list must include all 20 published prices.");
  assert((await page.locator("#black-and-white dt").first().innerText()) === "A4 Photocopy", "Rate list photocopy label is incorrect.");
  assert((await page.locator("#black-and-white dd").first().innerText()) === "Rs. 10", "2026 A4 photocopy rate is incorrect.");
  assert((await page.locator("#colour-printing dd").last().innerText()) === "Rs. 150–300*", "2026 A3 colour range is incorrect.");
  assert((await page.locator('main a[href^="https://wa.me/"]').count()) > 0, "Rate list quote CTA is missing.");
  const ratesCanonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  assert(Boolean(ratesCanonical?.endsWith("/rates")), "Rate list canonical URL is incorrect.");
  assert((await page.title()).includes("Printing & Photocopy Rates 2026"), "Rate list search title should describe published rates.");

  await openHealthy(page, "/contact");
  await page.waitForLoadState("networkidle", { timeout: 10_000 });
  await assertNoHorizontalOverflow(page, "Desktop contact page");
  const contactHeading = await page.locator("h1").first().innerText();
  assert(contactHeading.toLowerCase().includes("contact"), "Contact page heading is missing: " + contactHeading + " at " + page.url());
  assert((await page.locator('main a[href^="tel:"]').count()) > 0, "Contact page is missing its phone link.");
  assert((await page.locator('main a[href^="https://wa.me/"]').count()) > 0, "Contact page is missing its WhatsApp link.");
  assert((await page.locator(`main a[href="${SHOP_DIRECTIONS_URL}"]`).count()) > 0, "Contact page points to a stale directions link.");

  // All service-specific landing pages must use the customer-confirmed destination,
  // even if CMS settings are stale or the data service is temporarily unavailable.
  for (const path of [
    "/printing", "/photocopying", "/color-printing", "/notes-printing",
    "/bulk-printing", "/office-printing", "/photo-printing", "/lamination-binding", "/document-scanning", "/nadra-esahulat",
  ]) {
    const response = await page.request.get(`${baseUrl}${path}`);
    assert(response.ok(), `Service landing page ${path} returned ${response.status()}.`);
    const html = await response.text();
    assert(html.includes(`href="${SHOP_DIRECTIONS_URL.replaceAll("&", "&amp;")}"`), `${path} has stale customer directions.`);
  }
  // Prices that are a range must stay a range in the total.
  await openHealthy(page, "/color-printing");
  await page.locator("#price").getByRole("radio", { name: "A4 Full Colour" }).check();
  await page.locator("#price").getByRole("button", { name: "Set quantity to 10", exact: true }).click();
  assert((await page.locator("#price output").innerText()) === "Rs. 400–500", "Colour printing estimate lost its price range.");
  assert((await page.locator("#visit-shop address").count()) === 1, "Service page is missing the shop address.");
  await openHealthy(page, "/contact");
  const contactBusinessSchema = (await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) => nodes.flatMap((node) => { try { return [JSON.parse(node.textContent || "{}")]; } catch { return []; } }))).find((item) => item?.["@type"] === "LocalBusiness");
  assert(contactBusinessSchema?.hasMap === SHOP_DIRECTIONS_URL, "Contact schema points to wrong map.");

  await openHealthy(page, "/");
  await page.locator("#quick-request").scrollIntoViewIfNeeded();
  assert((await page.locator("#userName").getAttribute("maxlength")) === "100", "Name input boundary is missing.");
  assert((await page.locator("#userRequirement").getAttribute("maxlength")) === "1600", "Request details boundary is missing.");
  const serviceOptions = await page.locator("#userService option").allTextContents();
  assert(serviceOptions.some((label) => label.toLowerCase().includes("printing")), "Quick request lost its printing option.");
  assert(serviceOptions.some((label) => label.toLowerCase().includes("photocopy")), "Quick request lost its photocopying option.");
  assert(!serviceOptions.some((label) => /nadra|biometric/i.test(label)), "Unavailable NADRA service appears in the quote form.");
  const photocopyOption = serviceOptions.find((label) => label.toLowerCase().includes("photocopy"));
  assert(photocopyOption, "Quick request photocopy option is missing.");
  await page.locator("#userService").selectOption({ label: photocopyOption });
  assert(normalizeText(await page.locator("#userService").inputValue()).includes("photocopy"), "Quick request service selection is not working.");

  const whatsappRequests = [];
  await page.route("https://wa.me/**", async (route) => {
    whatsappRequests.push(route.request().url());
    await route.fulfill({ status: 200, contentType: "text/html", body: "<title>Intercepted WhatsApp request</title>" });
  });
  const requestForm = page.locator("#whatsappForm");
  assert(!(await requestForm.evaluate((form) => form.checkValidity())), "Empty request form should fail required-field validation.");
  await page.locator("#whatsapp-form-submit-btn").click();
  assert(whatsappRequests.length === 0, "Invalid request form must not open WhatsApp.");
  await page.locator("#userRequirement").fill("   ");
  assert(!(await requestForm.evaluate((form) => form.checkValidity())), "Whitespace must not count as a request.");
  await page.locator("#request-error").waitFor({ state: "visible" });
  await page.locator("#userName").fill("Codex QA Test");
  await page.locator("#userRequirement").fill("Automated QA request test.");
  await page.locator("#request-error").waitFor({ state: "hidden" });
  assert(await requestForm.evaluate((form) => form.checkValidity()), "Complete request form should pass required-field validation.");
  const whatsappRequestPromise = page.waitForRequest((request) => request.url().startsWith("https://wa.me/"), { timeout: 5_000 });
  const analyticsRequestPromise = page.waitForRequest((request) => request.url().endsWith("/api/analytics") && (request.postData() || "").includes("whatsapp_click"), { timeout: 5_000 });
  await page.locator("#whatsapp-form-submit-btn").click();
  const [whatsappRequest, analyticsRequest] = await Promise.all([whatsappRequestPromise, analyticsRequestPromise]);
  assert((analyticsRequest.postData() || "").includes("whatsapp_click"), "Request submission analytics event was not sent.");
  const whatsappMessage = new URL(whatsappRequest.url()).searchParams.get("text") || "";
  assert(whatsappMessage.includes("Name: Codex QA Test"), "WhatsApp request omitted the submitted name.");
  assert(whatsappMessage.includes("Requirement: Automated QA request test."), "WhatsApp request omitted the submitted requirement.");

  await openHealthy(page, "/services/printing-photos");
  await assertNoHorizontalOverflow(page, "Desktop printing category page");
  assert((await page.locator("h1").first().innerText()).includes("Printing"), "Printing category page did not render its heading.");
  assert((await page.locator(".service-detail-link").count()) >= 2, "Printing category should expose its public service detail pages.");

  await openHealthy(page, "/services/printing-photos/colour-black-white-printing");
  await assertNoHorizontalOverflow(page, "Desktop printing SEO page");
  assert((await page.locator("h1").first().innerText()).includes("Printing"), "Printing detail page lost its search heading.");
  const printingSearchIntentText = normalizeText(await page.locator("main").innerText()).toLowerCase();
  assert(
    printingSearchIntentText.includes("black-and-white") &&
      printingSearchIntentText.includes("photocopies") &&
      printingSearchIntentText.includes("document scans"),
    "Printing detail page is missing search-intent content.",
  );

  const serviceStructuredData = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) =>
    nodes.flatMap((node) => {
      try {
        return [JSON.parse(node.textContent || "{}")];
      } catch {
        return [];
      }
    }),
  );
  const serviceData = serviceStructuredData.find((item) => item?.["@type"] === "Service");
  assert(Boolean(serviceData), "Service detail page is missing Service structured data.");
  assert(Array.isArray(serviceData?.areaServed) && serviceData.areaServed.length > 1, "Service schema should expose city and configured service areas.");
  assert(serviceStructuredData.some((item) => item?.["@type"] === "BreadcrumbList"), "Service detail page is missing Breadcrumb structured data.");

  await openHealthy(page, "/services/typing-online/online-forms-applications");
  const parents = await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link").evaluateAll(
    (links) => links.map((link) => link.pathname),
  );
  assert(parents.join(",") === "/,/services,/services/typing-online", "Service breadcrumb should expose each parent separately.");
  assert(await page.getByRole("heading", { name: "What to bring" }).isVisible(), "Application requirements are missing.");
  assert(await page.locator("main .guide-questions summary").first().isVisible(), "Application FAQs are missing.");

  await openHealthy(page, "/services/biometric/general-biometric-esahulat");
  assert(new URL(page.url()).pathname === "/nadra-esahulat", "Legacy NADRA service did not redirect to the notice.");
  assert((await page.locator("main").innerText()).includes("currently unavailable"), "Old NADRA links need a clear availability notice.");
  assert((await page.locator('meta[name="robots"]').getAttribute("content")).includes("noindex"), "Unavailable service is indexable.");
  assert((await page.locator('main a[href^="https://wa.me/"]').count()) === 0, "Unavailable service has a WhatsApp order link.");

  const missingResponse = await page.goto(baseUrl + "/unlisted-service-check-404", { waitUntil: "domcontentloaded" });
  assert(missingResponse?.status() === 404, "Missing public routes should return 404.");
  assert((await page.locator('a[href="/rates"]').count()) > 0, "404 page should link to the rate list.");

  await openHealthy(page, "/privacy");
  await assertNoHorizontalOverflow(page, "Desktop privacy page");
  assert((await page.locator("main").innerText()).toLowerCase().includes("campaign"), "Privacy page must disclose campaign attribution cookies.");

  // Search snippets must be concise and the category/detail intent distinct.
  const seoPaths = [
    "/photo-printing", "/services/printing-photos/passport-size-photos",
    "/services/retail", "/services/retail/stationery-mobile-accessories",
    "/printing", "/photocopying", "/office-printing", "/color-printing", "/notes-printing", "/bulk-printing",
    "/lamination-binding", "/document-scanning", "/services/typing-online/urdu-english-typing", "/rates",
    "/contact", "/about", "/services", "/nadra-esahulat",
    "/services/printing-photos/colour-black-white-printing",
  ];
  const seoTitles = new Map();
  for (const path of seoPaths) {
    const response = await page.request.get(`${baseUrl}${path}`);
    assert(response.ok(), `SEO page ${path} returned ${response.status()}.`);
    const html = await response.text();
    const title = (html.match(/<title[^>]*>([^<]*)<\/title>/)?.[1] || "").replaceAll("&amp;", "&");
    const description = (html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/)?.[1] || "").replaceAll("&amp;", "&");
    assert(title.length > 0 && title.length <= 60, `${path}: title length ${title.length} must stay <= 60.`);
    assert(description.length > 0 && description.length <= 160, `${path}: meta description length ${description.length} must stay <= 160.`);
    if (path !== "/nadra-esahulat") {
      assert(html.includes('property="og:image"') && html.includes('name="twitter:image"'),
        `${path}: missing social preview image metadata.`);
    }
    seoTitles.set(path, title);
  }
  assert(seoTitles.get("/photo-printing") !== seoTitles.get("/services/printing-photos/passport-size-photos"), "Passport photo landing and service detail titles must differ.");
  assert(seoTitles.get("/services/retail") !== seoTitles.get("/services/retail/stationery-mobile-accessories"), "Retail category and service detail titles must differ.");

  const adminLoginResponse = await openHealthy(page, "/admin/login");
  await assertNoHorizontalOverflow(page, "Desktop admin login");
  assert(adminLoginResponse.status() < 400, "Admin login route is unavailable.");
  assert((await page.locator('input[type="email"]').count()) === 1, "Admin email input is missing.");
  assert((await page.locator('input[type="password"]').count()) === 1, "Admin must use password authentication, not a magic link.");
  assert(!(await page.locator("main").innerText()).toLowerCase().includes("login link"), "Admin login must not offer magic-link sign-in.");
  for (const protectedPath of ["/admin", "/admin/analytics", "/admin/history", "/admin/settings", "/admin/services", "/admin/gallery", "/admin/coverage", "/admin/announcements"]) {
    await page.goto(baseUrl + protectedPath, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => window.location.pathname === "/admin/login", null, { timeout: 15_000 });
    await page.locator('input[type="email"]').waitFor({ state: "visible", timeout: 10_000 });
    assert((await page.locator('input[type="email"]').count()) > 0, "Protected route did not show the admin email input for " + protectedPath + ".");
    assert((await page.locator('input[type="password"]').count()) > 0, "Protected route did not show the admin password input for " + protectedPath + ".");
  }

  // A signed-out visitor must never receive website records or Storage bytes.
  const anonymousBackup = await page.request.get(baseUrl + "/admin/history/export", { maxRedirects: 0 });
  assert([302, 303, 307, 308, 401, 403].includes(anonymousBackup.status()), "Portable backup is exposed to anonymous visitors.");
  if ([302, 303, 307, 308].includes(anonymousBackup.status())) {
    const destination = anonymousBackup.headers().location || "";
    assert(destination.includes("/admin/login"), "Anonymous backup request did not redirect to the admin login.");
  }
  assert(!((anonymousBackup.headers()["content-disposition"] || "").includes("attachment")), "Anonymous backup request offered an export.");

  assert(pageErrors.length === 0, `Browser page errors detected: ${pageErrors.join(" | ")}`);
  await desktop.close();

  const viewportMatrix = [
    { label: "280px phone", width: 280, height: 653, columns: 1, mobileNav: true, stackedHero: true },
    { label: "320px phone", width: 320, height: 658, columns: 1, mobileNav: true, stackedHero: true },
    { label: "360px phone", width: 360, height: 800, columns: 1, mobileNav: true, stackedHero: true },
    { label: "390px phone", width: 390, height: 844, columns: 1, mobileNav: true, stackedHero: true },
    { label: "430px phone", width: 430, height: 932, columns: 1, mobileNav: true, stackedHero: true },
    { label: "768px tablet", width: 768, height: 1024, columns: 1, mobileNav: true, stackedHero: true },
    { label: "1024px tablet", width: 1024, height: 768, columns: 2, mobileNav: true, stackedHero: false },
    { label: "1366px laptop", width: 1366, height: 768, columns: 2, mobileNav: false, stackedHero: false },
    { label: "1440px desktop", width: 1440, height: 900, columns: 2, mobileNav: false, stackedHero: false },
    { label: "1920px desktop", width: 1920, height: 1080, columns: 2, mobileNav: false, stackedHero: false },
  ];

  for (const viewport of viewportMatrix) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      isMobile: viewport.width <= 430,
      hasTouch: viewport.width <= 1024,
    });
    const viewportPage = await context.newPage();
    await assertHomepage(viewportPage, viewport.label, viewport);
    if (viewport.width <= 430) {
      await openHealthy(viewportPage, "/");
      const snap = await viewportPage.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType);
      assert(snap === "none", `${viewport.label}: phone scrolling must not snap to sections.`);
      await viewportPage.locator("#quick-request").scrollIntoViewIfNeeded();
      await assertNoHorizontalOverflow(viewportPage, `${viewport.label} quick request`);
      const mobileFormFontSizes = await viewportPage
        .locator("#userName, #userService, #userRequirement")
        .evaluateAll((nodes) => nodes.map((node) => ({
          id: node.id,
          size: parseFloat(getComputedStyle(node).fontSize),
        })));
      assert(
        mobileFormFontSizes.length === 3 && mobileFormFontSizes.every((control) => control.size >= 16),
        `${viewport.label}: mobile form controls must stay at 16px to avoid browser zoom (actual: ${mobileFormFontSizes.map((control) => `${control.id}=${control.size}px`).join(", ")}).`,
      );

      if (viewport.width === 360) {
        await viewportPage.setViewportSize({ width: 740, height: 360 });
        await viewportPage.locator("#mobileMenuBtn").tap();
        const drawer = viewportPage.getByRole("navigation", { name: "Mobile navigation" });
        await drawer.waitFor({ state: "visible" });
        const panel = await drawer.boundingBox();
        const bar = await viewportPage.locator(".press-bar").boundingBox();
        assert(panel && bar && panel.y + panel.height <= bar.y + 1, "Landscape menu overlaps the contact bar.");
        await viewportPage.keyboard.press("Escape");
        await drawer.waitFor({ state: "hidden" });
        await viewportPage.setViewportSize({ width: viewport.width, height: viewport.height });
      }

      await openHealthy(viewportPage, "/rates");
      await assertNoHorizontalOverflow(viewportPage, `${viewport.label} rate list`);
      await openHealthy(viewportPage, "/services/biometric/general-biometric-esahulat");
      await assertNoHorizontalOverflow(viewportPage, `${viewport.label} NADRA availability notice`);
      assert((await viewportPage.locator("main").innerText()).includes("currently unavailable"), `${viewport.label}: availability notice is missing.`);
    }
    await context.close();
  }

  console.log(`Browser smoke passed against ${baseUrl}`);
} finally {
  await browser.close();
}

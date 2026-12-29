"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, Search, X } from "lucide-react";
import type { ServiceStatus } from "@/lib/types";
import { serviceStatusLabel } from "@/app/services/status-label";
import { ServiceIcon } from "@/components/service-icon";
import { TrackedLink } from "@/components/tracked-link";
import { BackLink } from "./press/page-head";
import styles from "./services-catalog.module.css";

interface CatalogItem {
  slug: string;
  title: string;
  summary: string;
  status: ServiceStatus;
  href: string;
  searchText: string;
}

interface ServicesCatalogViewProps {
  categories: { slug: string; title: string; iconKey: string; items: CatalogItem[] }[];
  isFallback: boolean;
  whatsappLink: string;
}

const searchTerms: Record<string, string> = {
  "colour-black-white-printing": "copies photocopies bulk notes assignments office black white b&w a4 pdf lamination binding",
  "passport-size-photos": "passport pictures photo prints id photos",
  "urdu-english-typing": "resume curriculum vitae",
  "railway-airline-bus-tickets": "train flight",
  "agreements-document-preparation": "kirayanama affidavit",
  "cash-deposit-withdrawal-transfer": "payments utility bills",
};

function normalize(text: string) {
  return text.toLowerCase().replaceAll("colour", "color").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function ServicesCatalogView({ categories, isFallback, whatsappLink }: ServicesCatalogViewProps) {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const terms = normalize(query).split(" ").filter(Boolean);
  // Normalize the catalogue once, not on each mobile keyboard event.
  const index = useMemo(() => categories.map((category) => ({
    name: normalize(category.title),
    items: category.items.map((item) => ({
      ...item,
      iconKey: category.iconKey,
      searchText: normalize([item.title, item.summary, item.searchText, searchTerms[item.slug]].join(" ")),
    })),
  })), [categories]);

  const results = index.flatMap(({ name, items }) => {
    if (!terms.length) return items;
    const matches = items.filter((item) => terms.every((term) => item.searchText.includes(term)));
    return !matches.length && terms.every((term) => name.includes(term)) ? items : matches;
  });

  function resetSearch() {
    setQuery("");
    input.current?.focus();
  }

  return (
    <main id="main-content">
      <section className={`band band--desk page-head ${styles.hero}`}>
        <div className="wrap">
          <div className="page-head__copy">
            <BackLink />
            <h1>Service directory</h1>
            <p>Find a service and check what to bring to the shop.</p>
          </div>
          <div className={styles.search}>
            <label htmlFor="services-search-input">Find a service</label>
            <div className="finder" role="search">
              <Search size={20} aria-hidden="true" />
              <input
                ref={input}
                id="services-search-input"
                type="text"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                maxLength={120}
                value={query}
                aria-label="Search services"
                aria-controls="service-results"
                placeholder="Search printing, CVs, tickets…"
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.nativeEvent.isComposing) return;
                  if (event.key === "Escape") resetSearch();
                  if (event.key === "Enter") {
                    event.currentTarget.blur();
                    document.getElementById("service-results")?.focus();
                  }
                }}
              />
              {query && (
                <button type="button" onClick={resetSearch} aria-label="Clear search"><X size={18} aria-hidden="true" /></button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className={`band ${styles.catalog}`}>
        <div className={`wrap ${styles.layout}`}>
          <section id="service-results" tabIndex={-1} aria-labelledby="results-title">
            <div className={styles.heading}>
              <h2 id="results-title" aria-live="polite">
                {terms.length ? `${results.length} ${results.length === 1 ? "result" : "results"}` : "All services"}
              </h2>
              <Link href="/rates" className="link">View rates <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
            {results.length ? (
              <ul>
                {results.map((item) => (
                  <li key={item.href} id={`service-card-${item.slug}`} className="service-directory-item">
                    <Link prefetch={false} href={item.href} className={styles.item}>
                      <ServiceIcon iconKey={item.iconKey} serviceSlug={item.slug} size={22} />
                      <div>
                        <h3>{item.title}</h3>
                        {item.summary && <p>{item.summary}</p>}
                        {(isFallback || item.status !== "active") && (
                          <span className="tag">{serviceStatusLabel(item.status, isFallback)}</span>
                        )}
                      </div>
                      <ChevronRight size={20} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="directory__none">
                <p>{terms.length ? "Try a shorter search or ask us on WhatsApp." : "Message us to check what’s available."}</p>
                <div>
                  {terms.length > 0 && <button type="button" className="btn btn--line" onClick={resetSearch}>Show all services</button>}
                  <TrackedLink eventName="whatsapp_click" className="btn btn--key" href={whatsappLink + encodeURIComponent(query.trim() ? ` I need help with ${query.trim()}.` : "")} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</TrackedLink>
                </div>
              </div>
            )}
          </section>
          {categories.length > 0 && (
            <nav className={styles.categories} aria-label="Service categories">
              <h2>Categories</h2>
              {categories.map((category) => (
                <Link key={category.slug} prefetch={false} href={`/services/${category.slug}`}>
                  {category.title}
                  <ChevronRight size={16} aria-hidden="true" />
                </Link>
              ))}
            </nav>
          )}
        </div>
      </div>

      {results.length > 0 && (
        <section className="band band--desk ask">
          <div className="wrap">
            <h2>Need help with a specific job?</h2>
            <TrackedLink eventName="whatsapp_click" className="btn btn--key btn--big" href={whatsappLink} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</TrackedLink>
          </div>
        </section>
      )}
    </main>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ReceiptText } from "lucide-react";
import { DELIVERY_FEE, DELIVERY_RUPEES, DELIVERY_SUMMARY } from "@/lib/delivery";
import { featuredRates, priceBounds, type RateItem } from "@/lib/rate-list";
import { whatsappUrl } from "@/lib/business-links";
import { TrackedLink } from "@/components/tracked-link";
import { BrandIcon } from "@/components/brand-icon";

const units: Record<string, string> = {
  "A4 Photocopy": "Copies",
  "Passport Size Photos (Set of 8)": "Sets of 8",
  "4R Glossy Photo (200 GSM)": "Photos",
  "CNIC Photocopy (4 copies)": "Sets of 4",
  "CNIC Photocopy (8 copies)": "Sets of 8",
  "A4 Glossy Sticker Print": "Sheets",
  "A4 Soft Lamination": "Sheets",
  "A4 Hard Lamination": "Sheets",
  "Tape Binding": "Booklets",
  "Spiral Binding": "Booklets",
};
const smallOrders = new Set(["Sets of 4", "Sets of 8", "Booklets"]);
const rupees = new Intl.NumberFormat("en-PK");

interface PriceDeskProps {
  whatsappNumber: string;
  businessName: string;
  id?: string;
  title?: string;
  rates?: RateItem[];
}

export function PriceDesk({
  whatsappNumber, businessName, id = "rates-preview", title = "Estimate your print cost", rates = featuredRates,
}: PriceDeskProps) {
  const [item, setItem] = useState(rates[0]);
  const [delivery, setDelivery] = useState(false);
  const [quantity, setQuantity] = useState("1");
  const count = Number(quantity);
  const valid = Number.isInteger(count) && count > 0 && count <= 500;
  const { low, high } = priceBounds(item.price);
  const fee = delivery ? DELIVERY_RUPEES : 0;
  const total = !valid ? "" : [...new Set([low, high])].map((price) => rupees.format(count * price + fee)).join("–");
  const name = item.previewLabel || item.label;
  const unit = units[item.label] || "Pages";
  const presets = smallOrders.has(unit) ? [1, 2, 5, 10] : [1, 10, 50, 100];
  const message = `Hello ${businessName}, please confirm my quote for ${name}. ${unit}: ${count}. ${delivery ? `Delivery (${DELIVERY_FEE})` : "Pickup from the shop"}. Estimated total: Rs. ${total}.`;

  return (
    <section id={id} className="band band--desk estimates" aria-labelledby={`${id}-title`}>
      <div className="wrap estimates__grid">
        <div>
          <h2 id={`${id}-title`}>{title}</h2>
          <p>Choose a service, then set your quantity.</p>
          <dl className="estimates__list">
            {rates.map((rate) => (
              <div key={rate.label} data-selected={item.label === rate.label}>
                <dt><label>
                  <input type="radio" name="price-item" checked={item.label === rate.label} onChange={() => setItem(rate)} />
                  {rate.previewLabel || rate.label}
                </label></dt>
                <dd>Rs. {rate.price.replaceAll("*", "")}</dd>
              </div>
            ))}
          </dl>
          <Link className="link" href="/rates">View full rate list <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <div className="estimate">
          <div className="estimate__head">
            <h3>Your estimate</h3><ReceiptText size={24} strokeWidth={1.5} aria-hidden="true" />
          </div>
          <div className="estimate__item"><strong>{name}</strong><span>Rs. {item.price.replaceAll("*", "")} each</span></div>
          <div className="estimate__row">
            <label htmlFor="price-count">{unit}</label>
            <div className="estimate__stepper">
              <button type="button" aria-label="Decrease quantity" disabled={!valid || count === 1} onClick={() => setQuantity(String(count - 1))}><Minus size={17} /></button>
              <input id="price-count" type="number" inputMode="numeric" min={1} max={500} required value={quantity} onChange={(event) => setQuantity(event.target.value)} aria-invalid={!valid} aria-describedby={!valid ? "price-error" : undefined} />
              <button type="button" aria-label="Increase quantity" disabled={!valid || count === 500} onClick={() => setQuantity(String(count + 1))}><Plus size={17} /></button>
            </div>
          </div>
          <div className="estimate__presets" role="group" aria-label="Quick quantities">
            <span>Quick select</span>
            {presets.map((preset) => (
              <button key={preset} type="button" aria-label={`Set quantity to ${preset}`} aria-pressed={valid && count === preset} onClick={() => setQuantity(String(preset))}>
                {preset}
              </button>
            ))}
          </div>
          {!valid && <p id="price-error" role="alert">Enter a whole number from 1 to 500. Contact us for larger orders.</p>}
          <fieldset className="estimate__handover">
            <legend>Pickup or delivery</legend>
            <label><input type="radio" name="handover" checked={!delivery} onChange={() => setDelivery(false)} /> Pickup</label>
            <label><input type="radio" name="handover" checked={delivery} onChange={() => setDelivery(true)} /> Delivery, {DELIVERY_FEE}</label>
          </fieldset>
          {delivery && <p>We deliver in {DELIVERY_SUMMARY}.</p>}
          <div className="estimate__row estimate__total">Estimated total <output htmlFor="price-count"><span key={total}>{valid ? `Rs. ${total}` : "—"}</span></output></div>
          <p>We’ll confirm the final price and any bulk discount on WhatsApp.</p>
          <TrackedLink className="btn btn--key" eventName="whatsapp_click" href={whatsappUrl(whatsappNumber, valid ? message : "Hello, I’d like a quote for " + name + ".")} target="_blank" rel="noopener noreferrer">
            <BrandIcon name="whatsapp" size={18} badge={false} />
            {valid ? "Confirm on WhatsApp" : "Ask for a quote"}
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}

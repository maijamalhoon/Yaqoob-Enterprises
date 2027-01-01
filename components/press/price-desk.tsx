"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { DELIVERY_FEE, DELIVERY_RUPEES, DELIVERY_SUMMARY, SMALL_JOB_TIME } from "@/lib/delivery";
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
  whatsappNumber, businessName, id = "rates-preview", title = "Work out your price", rates = featuredRates,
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
          <Link className="link" href="/rates">All prices <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <div className="estimate">
          <h3 className="estimate__item"><span>{name}</span> <small>Rs. {item.price.replaceAll("*", "")} each</small></h3>
          <div className="estimate__row">
            <label htmlFor="price-count">{unit}</label>
            <div className="estimate__stepper">
              <button type="button" aria-label="Decrease quantity" disabled={!valid || count === 1} onClick={() => setQuantity(String(count - 1))}><Minus size={17} /></button>
              <input id="price-count" type="number" inputMode="numeric" min={1} max={500} required value={quantity} onChange={(event) => setQuantity(event.target.value)} aria-invalid={!valid} aria-describedby={!valid ? "price-error" : undefined} />
              <button type="button" aria-label="Increase quantity" disabled={!valid || count === 500} onClick={() => setQuantity(String(count + 1))}><Plus size={17} /></button>
            </div>
          </div>
          <div className="estimate__presets" role="group" aria-label="Quick quantities">
            {presets.map((preset) => (
              <button key={preset} type="button" aria-label={`Set quantity to ${preset}`} aria-pressed={valid && count === preset} onClick={() => setQuantity(String(preset))}>
                {preset}
              </button>
            ))}
          </div>
          <fieldset className="estimate__handover">
            <legend className="sr-only">Pickup or delivery</legend>
            <label><input type="radio" name="handover" checked={!delivery} onChange={() => setDelivery(false)} /> Pickup</label>
            <label><input type="radio" name="handover" checked={delivery} onChange={() => setDelivery(true)} /> Delivery, {DELIVERY_FEE}</label>
          </fieldset>
          {/* Every message keeps its space, so nothing on the page moves when the choice changes. */}
          <div className="estimate__note">
            <p data-shown={valid && !delivery}>Pick up from our shop in Akhtar Colony, next to Jumma Khan. Small jobs usually take {SMALL_JOB_TIME}.</p>
            <p data-shown={valid && delivery}>We deliver in {DELIVERY_SUMMARY}.</p>
            {!valid && <p id="price-error" role="alert" data-shown>Enter a whole number from 1 to 500. Contact us for larger orders.</p>}
          </div>
          <div className="estimate__row estimate__total">Total <output htmlFor="price-count" data-long={total.length > 8}>{valid ? `Rs. ${total}` : "—"}</output></div>
          <p>We confirm the final price on WhatsApp. Ask about bulk discounts.</p>
          <TrackedLink className="btn btn--key" eventName="whatsapp_click" href={whatsappUrl(whatsappNumber, valid ? message : "Hello, I’d like a quote for " + name + ".")} target="_blank" rel="noopener noreferrer">
            <BrandIcon name="whatsapp" size={18} badge={false} />
            {valid ? "Order on WhatsApp" : "Ask for a quote"}
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}

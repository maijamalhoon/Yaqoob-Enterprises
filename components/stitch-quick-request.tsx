"use client";

import { useState, type FormEvent } from "react";
import { ChevronDown } from "lucide-react";
import { BrandIcon } from "@/components/brand-icon";
import { whatsappUrl } from "@/lib/business-links";
import type { BusinessSettings } from "@/lib/types";

interface StitchQuickRequestProps {
  settings: BusinessSettings;
  serviceOptions: string[];
}

export function StitchQuickRequest({
  settings,
  serviceOptions,
}: StitchQuickRequestProps) {
  const options = [...serviceOptions, "Other"];
  const defaultService =
    serviceOptions.find((title) => title.toLowerCase().includes("printing")) ||
    options[0] ||
    "Printing";
  const [userName, setUserName] = useState("");
  const [userService, setUserService] = useState("");
  const [userRequirement, setUserRequirement] = useState("");
  const selectedService = options.includes(userService)
    ? userService
    : defaultService;

  const message = [
    "Hello " + settings.business_name + ", I need help with " + selectedService + ".",
    ...(userName.trim() ? ["Name: " + userName.trim()] : []),
    "Requirement: " + userRequirement.trim(),
  ].join("\n");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const phone = settings.whatsapp_e164 || settings.phone_e164 || "+923492568864";
    const payload = JSON.stringify({
      eventName: "whatsapp_click",
      pagePath: window.location.pathname,
    });

    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/analytics",
        new Blob([payload], { type: "application/json" }),
      );
    } else {
      void fetch("/api/analytics", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: payload,
        keepalive: true,
      });
    }

    window.location.href = whatsappUrl(phone, message);
  }

  return (
    <div id="quick-request" className="quote-card">
      <h2>Request a quote</h2>
      <form id="whatsappForm" className="slip" onSubmit={handleSubmit}>
          <div className="slip__field">
            <label htmlFor="userName">Name <span className="field-hint">(optional)</span></label>
            <input
              id="userName"
              name="name"
              autoComplete="name"
              maxLength={100}
              type="text"
              placeholder="Your name"
              value={userName}
              onChange={(event) => setUserName(event.target.value)}
            />
          </div>
          <div className="slip__field">
            <label htmlFor="userService">Service</label>
            <div className="slip__service">
              <select id="userService" name="service" required value={selectedService} onChange={(event) => setUserService(event.target.value)}>
                {options.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
              <span aria-hidden="true">{selectedService}<ChevronDown size={18} /></span>
            </div>
          </div>
          <div className="slip__field">
            <label htmlFor="userRequirement">Request details</label>
            <textarea
              id="userRequirement"
              name="requirement"
              maxLength={1600}
              required
              rows={3}
              placeholder="What do you need, how many, and when?"
              value={userRequirement}
              onChange={(event) => {
                const field = event.currentTarget;
                field.setCustomValidity(field.value && !field.value.trim() ? "Describe what you need for your quote." : "");
                setUserRequirement(field.value);
              }}
            />
          </div>
          <div className="slip__tear">
            <button id="whatsapp-form-submit-btn" className="btn btn--key btn--big" type="submit">
              <BrandIcon name="whatsapp" size={18} badge={false} /> Continue on WhatsApp
            </button>
            <small>Review your message and attach any files in WhatsApp.</small>
          </div>
        </form>
    </div>
  );
}

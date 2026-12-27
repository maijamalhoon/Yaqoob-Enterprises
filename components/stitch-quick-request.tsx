"use client";

import { useState, type FormEvent } from "react";
import { BrandIcon } from "@/components/brand-icon";
import { CustomSelect } from "@/components/custom-select";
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
    "Hello Yaqoob Enterprises, I need help with " + selectedService + ".",
    ...(userName.trim() ? ["Name: " + userName.trim()] : []),
    "Requirement: " + userRequirement.trim(),
  ].join("\n");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const phone = (settings.whatsapp_e164 || settings.phone_e164 || "+923492568864").replace(
      /[^0-9]/g,
      "",
    );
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

    window.location.href =
      "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
  }

  return (
    <div id="quick-request">
      <h2>Request a quote</h2>
      <form id="whatsappForm" className="slip" onSubmit={handleSubmit}>
          <div className="slip__field">
            <label htmlFor="userName">Name (optional)</label>
            <input
              id="userName"
              name="name"
              autoComplete="name"
              maxLength={100}
              type="text"
              value={userName}
              onChange={(event) => setUserName(event.target.value)}
            />
          </div>
          <div className="slip__field">
            <label id="userService-label" htmlFor="userService">Service</label>
            <CustomSelect
              id="userService"
              name="service"
              labelledBy="userService-label"
              required
              value={selectedService}
              options={options.map((option) => ({ value: option, label: option }))}
              onChange={setUserService}
            />
          </div>
          <div className="slip__field">
            <label htmlFor="userRequirement">Request details</label>
            <textarea
              id="userRequirement"
              name="requirement"
              maxLength={1600}
              required
              rows={3}
              placeholder="Tell us what you need, the quantity and your preferred pickup time."
              value={userRequirement}
              onChange={(event) => setUserRequirement(event.target.value)}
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

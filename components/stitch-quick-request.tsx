"use client";

import { sendAnalytics } from "@/lib/send-analytics";
import { useState, type FormEvent } from "react";
import { ChevronDown } from "lucide-react";
import { BrandIcon } from "@/components/brand-icon";
import { whatsappUrl } from "@/lib/business-links";
import type { BusinessSettings } from "@/lib/types";

interface StitchQuickRequestProps {
  settings: BusinessSettings;
  serviceOptions: string[];
}

const requestLimit = 1600;
const requestHint = "Tell us what you need so we can give you a price.";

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
  const [showError, setShowError] = useState(false);
  const remaining = requestLimit - userRequirement.length;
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

    sendAnalytics(payload);

    window.location.href = whatsappUrl(phone, message);
  }

  return (
    <div id="quick-request" className="quote-card">
      <h2>Ask for a price</h2>
      <form id="whatsappForm" className="slip" onSubmit={handleSubmit}>
          <div className="slip__field">
            <label htmlFor="userName">Name <span className="field-hint">(optional)</span></label>
            <input
              id="userName"
              name="name"
              autoComplete="name"
              enterKeyHint="next"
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
            <label htmlFor="userRequirement">Request details
              {remaining <= 150 && <span className="slip__remaining">{remaining} characters left</span>}
            </label>
            <textarea
              id="userRequirement"
              name="requirement"
              maxLength={requestLimit}
              required
              aria-invalid={showError}
              aria-describedby={showError ? "request-error" : undefined}
              rows={3}
              placeholder="What do you need, how many, and when?"
              value={userRequirement}
              onInvalid={(event) => {
                event.preventDefault();
                setShowError(true);
                event.currentTarget.focus();
              }}
              onChange={(event) => {
                const field = event.currentTarget;
                field.setCustomValidity(field.value && !field.value.trim() ? requestHint : "");
                if (field.validity.valid) setShowError(false);
                setUserRequirement(field.value);
              }}
            />
            {showError && <p role="alert" id="request-error">{requestHint}</p>}
          </div>
          <div className="slip__tear">
            <button id="whatsapp-form-submit-btn" className="btn btn--key btn--big" type="submit">
              <BrandIcon name="whatsapp" size={18} badge={false} /> Continue on WhatsApp
            </button>
            <small>Add your files in WhatsApp. We delete them after printing.</small>
          </div>
        </form>
    </div>
  );
}

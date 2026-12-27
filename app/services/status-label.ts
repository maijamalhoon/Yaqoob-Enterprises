import type { ServiceStatus } from "@/lib/types";

const labels: Partial<Record<ServiceStatus, string>> = {
  appointment_only: "Book first",
  coming_soon: "Coming soon",
  temporarily_unavailable: "Temporarily unavailable",
};

export function serviceStatusLabel(status: ServiceStatus, isFallback: boolean) {
  return isFallback ? "Confirm availability" : labels[status];
}

/** Fee and areas confirmed by the shop on 30 and 31 December 2026, Defence View on 1 January 2027. */
export const DELIVERY_RUPEES = 300;
export const DELIVERY_FEE = `Rs. ${DELIVERY_RUPEES}`;
export const DELIVERY_AREAS = [
  "DHA, all phases",
  "PECHS, all blocks",
  "Defence View",
  "Mehmoodabad",
  "KDA Scheme 1",
  "SMCHS",
  "KAMCHS",
  "Karsaz",
  "Stadium Road",
  "Dhoraji",
] as const;

export const DELIVERY_SUMMARY = "all of DHA and PECHS, Defence View, Mehmoodabad, KDA Scheme 1, SMCHS, KAMCHS, Karsaz, Stadium Road and Dhoraji";
export const DELIVERY_ANSWER =
  `Yes. We deliver in ${DELIVERY_SUMMARY} for ${DELIVERY_FEE}. For any other area, ask us on WhatsApp.`;

/** Usual time for eight passport photos or a small print job, confirmed by the shop on 31 December 2026. */
export const SMALL_JOB_TIME = "5 to 15 minutes";

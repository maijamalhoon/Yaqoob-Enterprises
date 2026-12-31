/** Fee and areas confirmed by the shop on 30 December 2026. */
export const DELIVERY_RUPEES = 300;
export const DELIVERY_FEE = `Rs. ${DELIVERY_RUPEES}`;
export const DELIVERY_AREAS = ["DHA, all phases", "PECHS, all blocks", "Mehmoodabad", "KDA Scheme 1"] as const;

export const DELIVERY_SUMMARY = "all of DHA, all of PECHS, Mehmoodabad and KDA Scheme 1";
export const DELIVERY_ANSWER =
  `Yes. We deliver in ${DELIVERY_SUMMARY} for ${DELIVERY_FEE}. For any other area, ask us on WhatsApp.`;

/**
 * Launch flags (2026-12-15 user order).
 *
 * FREE_ONLY_LAUNCH: for the first 60 days business submission is free
 * only. Paid plans ($1/$5/$10) stay in code (BUSINESS_PLANS, payment
 * screen, admin payment actions) but are hidden from the submission UI.
 * Set to false to bring paid tiers back.
 *
 * EMAIL_VERIFICATION_REQUIRED: while false, users can register and
 * submit without verifying their email. Set to true to re-enable the
 * verification gates (also restore firestore.rules emailVerified()).
 */
export const FREE_ONLY_LAUNCH = true
export const PAID_PLANS_ENABLED = !FREE_ONLY_LAUNCH
export const EMAIL_VERIFICATION_REQUIRED = false

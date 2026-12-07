/**
 * How long an application link (and its QR code) stays open after it is sent.
 * One value for the seller portal (Create Client Invite) and the MyDMCI admin
 * (Create Link), so both show the same expiry. The BRD leaves the final period
 * TBC (BR-002.4): change it here once DMCI confirms.
 */
export const LINK_EXPIRY_DAYS = 30;

export const LINK_EXPIRY_MS = LINK_EXPIRY_DAYS * 24 * 60 * 60 * 1000;

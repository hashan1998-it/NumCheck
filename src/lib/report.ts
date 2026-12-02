/**
 * This is how a scam reached the person who reports it: a phone call, an SMS
 * or a WhatsApp message. The database only accepts these three values, and
 * the report card, the feed card and later the report form all show or ask
 * for the channel, so they share this one type instead of each writing the
 * list again.
 */
export type ReportChannel = "call" | "sms" | "whatsapp";

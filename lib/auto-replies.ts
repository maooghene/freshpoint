import type { ComplaintCategory } from "@prisma/client";
import { CONTACT_INFO } from "@/lib/contact-config";

/**
 * Ready-made chat replies used while AI is off.
 * Edit the wording here; no other file needs to change.
 */

export type ChatAudience = "customer" | "business";

export type AutoReply =
  /** Answered on the spot; nothing is saved. */
  | { kind: "answer"; text: string }
  /** Needs a person: save it as a ticket, then confirm to the sender. */
  | { kind: "ticket"; category: ComplaintCategory; text: string };

const EMAIL = CONTACT_INFO.supportEmail;
const WHEN = CONTACT_INFO.replyTime;

const GREETING =
  /^(hi+|hello+|hey+|good (day|morning|afternoon|evening)|how far|how are you( doing)?)( (there|team|all|sir|ma|freshpoint))?( how are you( doing)?)?$/;
const THANKS =
  /^(ok(ay)? )?(thanks?|thank you|thank u)( (so|very) much)?( sir| ma)?$/;
const GOODBYE = /^(bye+|good ?bye|good night|see you( later)?)$/;

// Order matters: the first match wins.
const PROBLEMS: { category: ComplaintCategory; pattern: RegExp; opening: string }[] = [
  {
    category: "PAYMENT",
    pattern: /\b(refund|charged|debited|deducted|payment|paid|money)\b/,
    opening: "Sorry for the trouble with your payment. If you have a payment reference, please send it here too.",
  },
  {
    category: "BUSINESS_CONDUCT",
    pattern: /\b(complain\w*|rude|scam\w*|fraud\w*|bad|poor|terrible|unhappy|disappointed)\b/,
    opening: "Sorry to hear about your experience.",
  },
  {
    category: "SERVICE_DELAY",
    pattern: /\b(late|delay\w*|still waiting|no ?show|not delivered|didn t (show|arrive|come)|never (came|arrived))\b/,
    opening: "Sorry for the delay you are facing.",
  },
  {
    category: "APP_BUG",
    pattern: /\b(error|bug|crash\w*|not working|doesn t work|failed|can t|cannot|unable)\b/,
    opening: "Sorry something is not working as it should.",
  },
];

interface HowTo {
  audience: ChatAudience;
  pattern: RegExp;
  answer: string;
}

// Only used for "how / where" questions that do not report a problem.
const HOW_TOS: HowTo[] = [
  {
    audience: "customer",
    pattern: /\b(register|list|add|open)\b.*\b(business|shop|store|salon)\b/,
    answer: "To register your business, open the Register Business page and fill in your details.",
  },
  {
    audience: "customer",
    pattern: /\b(track|see|find|check|where)\b.*\border/,
    answer: "You can see your orders and their status on your Order History page.",
  },
  {
    audience: "customer",
    pattern: /\b(see|find|check|view|where)\b.*\b(booking|appointment)/,
    answer: "You can see your appointments on the Bookings page.",
  },
  {
    audience: "business",
    pattern: /\b(hours|schedule|opening|closing)\b/,
    answer: "Open Business Hours in the sidebar to set the days and times you are open.",
  },
  {
    audience: "business",
    pattern: /\b(add|create|edit|manage)\b.*\b(item|service|product)s?\b/,
    answer: "Use Add New Item to create a listing, and My Items to manage your existing ones.",
  },
  {
    audience: "business",
    pattern: /\b(add|invite|manage)\b.*\bstaff\b/,
    answer: "Open Staff in the sidebar and send an invitation to their email address.",
  },
];

export function getAutoReply(message: string, audience: ChatAudience): AutoReply {
  const clean = message
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

  if (GREETING.test(clean)) {
    return { kind: "answer", text: "Good day, and welcome to FreshPoint. Please type your message and our team will get back to you." };
  }
  if (THANKS.test(clean)) {
    return { kind: "answer", text: "You are welcome. Thank you for using FreshPoint." };
  }
  if (GOODBYE.test(clean)) {
    return { kind: "answer", text: "Goodbye, and have a lovely day." };
  }

  const problem = PROBLEMS.find((p) => p.pattern.test(clean));

  if (!problem && /^(how|where|can i|please how)\b/.test(clean)) {
    const howTo = HOW_TOS.find((h) => h.audience === audience && h.pattern.test(clean));
    if (howTo) return { kind: "answer", text: howTo.answer };
  }

  const opening = problem?.opening ?? "Thank you for your message.";
  return {
    kind: "ticket",
    category: problem?.category ?? "OTHER",
    text: `${opening} We have received it and will reply to you by email ${WHEN}.`,
  };
}

export const SIGN_IN_REPLY = `Thank you for your message. Please sign in and send it again so we can reply to you, or email us at ${EMAIL}.`;

export const SAVE_FAILED_REPLY = `Sorry, we could not save your message. Please email us at ${EMAIL}.`;

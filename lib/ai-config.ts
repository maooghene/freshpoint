/**
 * Master switch for every AI feature (support chat, business assistant,
 * complaint detection and registration vetting).
 *
 * AI is OFF unless the environment variable AI_ENABLED is exactly "true".
 * To turn it back on: set AI_ENABLED=true (plus HF_API_KEY) and redeploy.
 */
export const AI_ENABLED = process.env.AI_ENABLED === "true";

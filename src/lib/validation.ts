/** What a form action returns. `email` and `text` refill the form after an error. */
export type FormState = { error?: string; email?: string; text?: string };

/** The database enforces the same limit (lists_name_length). */
export const LIST_NAME_MAX = 100;
/** The database enforces the same limit (items_text_length). */
export const ITEM_TEXT_MAX = 500;

/** Keep this in step with minimum_password_length in Supabase, locally and live. */
export const PASSWORD_MIN = 8;
/** Supabase can't store passwords longer than this many bytes. */
const PASSWORD_MAX_BYTES = 72;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** A form field as a string ("" when missing). */
export function field(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}

/** The first problem with an email and password, or null. */
export function validateCredentials(email: string, password: string): string | null {
  if (!email && !password) return "Enter your email and password.";
  if (!email) return "Enter your email.";
  if (!EMAIL_RE.test(email)) return "Enter a valid email address, like name@example.com.";
  if (!password) return "Enter your password.";
  return null;
}

/** What's wrong with a new password, or null. */
export function validateNewPassword(password: string): string | null {
  if (password.length < PASSWORD_MIN) {
    return `Use a password with at least ${PASSWORD_MIN} characters.`;
  }
  if (new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES) {
    return "That password is too long. Use a shorter one.";
  }
  return null;
}

/** What's wrong with a list name or similar text, or null. `what` is e.g. "list name". */
export function validateText(text: string, what: string, max: number): string | null {
  if (!text) return `Enter ${/^[aeiou]/i.test(what) ? "an" : "a"} ${what}.`;
  if (text.length > max) return `Keep the ${what} to ${max} characters or fewer.`;
  return null;
}

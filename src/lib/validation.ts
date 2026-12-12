export type FormState = { error?: string; email?: string };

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

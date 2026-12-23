export const CONTACT_EMAIL = "noel@fajanzen.de";
export const limits = { name: 100, email: 254, message: 5000 };

type Contact = Record<keyof typeof limits, string>;
type Issue = "nameRequired" | "emailRequired" | "emailInvalid" |
  "messageRequired" | "messageMinLength" | "invalidInput";

export function validateContact({ name, email, message }: Contact) {
  const errors: Partial<Record<keyof Contact, Issue>> = {};
  if (!name.trim()) errors.name = "nameRequired";
  else if (name.length > limits.name || /[\r\n]/.test(name)) errors.name = "invalidInput";
  if (!email.trim()) errors.email = "emailRequired";
  else if (email.length > limits.email || !/^[^\s@,;<>]+@[^\s@.,;<>]+(?:\.[^\s@.,;<>]+)+$/.test(email.trim())) {
    errors.email = "emailInvalid";
  }
  if (!message.trim()) errors.message = "messageRequired";
  else if (message.trim().length < 10) errors.message = "messageMinLength";
  else if (message.length > limits.message) errors.message = "invalidInput";
  return errors;
}

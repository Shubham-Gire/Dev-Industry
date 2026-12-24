export type FieldErrors<T extends string> = Partial<Record<T, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HAS_LETTER_RE = /[A-Za-z]/;

function countDigits(phone: string): number {
  return phone.replace(/\D/g, "").length;
}

export function validateBuyerOrderForm(values: {
  name: string;
  phone: string;
  company: string;
  city: string;
  note: string;
}): FieldErrors<"name" | "phone" | "company" | "city" | "note"> {
  const errors: FieldErrors<"name" | "phone" | "company" | "city" | "note"> = {};
  const name = values.name.trim();
  const phone = values.phone.trim();
  const company = values.company.trim();
  const city = values.city.trim();
  const note = values.note.trim();

  if (!name) {
    errors.name = "Full name is required.";
  } else if (name.length < 2 || !HAS_LETTER_RE.test(name)) {
    errors.name = "Enter a valid full name (at least 2 letters).";
  }

  const digits = countDigits(phone);
  if (!phone) {
    errors.phone = "Phone / WhatsApp number is required.";
  } else if (!/^[+\d\s\-()]+$/.test(phone) || digits < 10 || digits > 15) {
    errors.phone = "Enter a valid 10–15 digit phone or WhatsApp number.";
  }

  if (company && company.length < 2) {
    errors.company = "Company name must be at least 2 characters.";
  }

  if (city && (city.length < 2 || !HAS_LETTER_RE.test(city))) {
    errors.city = "Enter a valid delivery city name.";
  }

  if (note.length > 1000) {
    errors.note = "Notes must be 1,000 characters or fewer.";
  }

  return errors;
}

export function validateContactEnquiryForm(values: {
  name: string;
  company: string;
  phone: string;
  email: string;
  quantity: string;
  message: string;
}): FieldErrors<"name" | "company" | "phone" | "email" | "quantity" | "message"> {
  const errors: FieldErrors<"name" | "company" | "phone" | "email" | "quantity" | "message"> = {};
  const name = values.name.trim();
  const company = values.company.trim();
  const phone = values.phone.trim();
  const email = values.email.trim();
  const quantity = values.quantity.trim();
  const message = values.message.trim();

  if (!name) {
    errors.name = "Full name is required.";
  } else if (name.length < 2 || !HAS_LETTER_RE.test(name)) {
    errors.name = "Enter a valid full name (at least 2 letters).";
  }

  const digits = countDigits(phone);
  if (!phone) {
    errors.phone = "Phone / WhatsApp number is required.";
  } else if (!/^[+\d\s\-()]+$/.test(phone) || digits < 10 || digits > 15) {
    errors.phone = "Enter a valid 10–15 digit phone or WhatsApp number.";
  }

  if (email && !EMAIL_RE.test(email)) {
    errors.email = "Enter a valid email address (e.g. name@company.com).";
  }

  if (company && company.length < 2) {
    errors.company = "Company name must be at least 2 characters.";
  }

  if (quantity && quantity.length > 80) {
    errors.quantity = "Keep quantity / gauge under 80 characters.";
  }

  if (message.length > 1000) {
    errors.message = "Message must be 1,000 characters or fewer.";
  }

  return errors;
}

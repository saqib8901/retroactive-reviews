const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ParsedContact =
  | { channel: "email"; value: string; raw: string }
  | { channel: "sms"; value: string; raw: string }
  | { channel: "invalid"; raw: string };

// Normalizes bare US 10-digit numbers to E.164; leaves already-international
// numbers (leading +) alone. Anything else is flagged invalid rather than guessed at.
export function parseContact(raw: string): ParsedContact {
  const trimmed = raw.trim();

  if (trimmed.includes("@")) {
    return EMAIL_PATTERN.test(trimmed)
      ? { channel: "email", value: trimmed, raw: trimmed }
      : { channel: "invalid", raw: trimmed };
  }

  const digits = trimmed.replace(/[^\d+]/g, "");
  let normalized: string | null = null;
  if (/^\+\d{8,15}$/.test(digits)) {
    normalized = digits;
  } else if (/^\d{10}$/.test(digits)) {
    normalized = `+1${digits}`;
  } else if (/^1\d{10}$/.test(digits)) {
    normalized = `+${digits}`;
  }

  return normalized
    ? { channel: "sms", value: normalized, raw: trimmed }
    : { channel: "invalid", raw: trimmed };
}

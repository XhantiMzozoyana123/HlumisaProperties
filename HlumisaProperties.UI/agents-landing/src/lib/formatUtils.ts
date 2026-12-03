export function formatZaPhone(value: string): string {
  const cleaned = value.replace(/[^\d+]/g, "");

  if (cleaned.startsWith("+27")) {
    const rest = cleaned.replace("+27", "").replace(/^0/, "");
    return `+27 ${formatLocalDigits(rest)}`;
  }

  if (cleaned.startsWith("27") && cleaned.length > 2) {
    const rest = cleaned.replace(/^27/, "").replace(/^0/, "");
    return `+27 ${formatLocalDigits(rest)}`;
  }

  if (cleaned.startsWith("0")) {
    return formatLocalDigits(cleaned);
  }

  return formatLocalDigits(cleaned);
}

function formatLocalDigits(digits: string): string {
  if (!digits) return "";

  if (digits.startsWith("0")) {
    const d = digits.slice(0, 10);
    if (d.length <= 3) return d;
    if (d.length <= 6) return `${d.slice(0, 3)} ${d.slice(3)}`;
    return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 10)}`;
  }

  const d = digits.slice(0, 9);
  const parts: string[] = [];
  for (let i = 0; i < d.length; i += 3) {
    parts.push(d.slice(i, i + 3));
  }
  return parts.join(" ");
}

export function validateZaPhone(value: string): { valid: boolean; normalized: string } {
  const digits = value.replace(/\D/g, "");

  if (digits.startsWith("27") && digits.length === 11) {
    return { valid: true, normalized: `0${digits.slice(2)}` };
  }

  if (digits.startsWith("0") && digits.length === 10) {
    return { valid: true, normalized: digits };
  }

  return { valid: false, normalized: "" };
}

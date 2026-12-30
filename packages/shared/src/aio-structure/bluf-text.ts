/** Format a US phone for display: (863) 646-4370 */
export function formatUsPhone(raw: string): string {
  const d = raw.replace(/\D/g, "");
  const ten =
    d.length === 11 && d.startsWith("1") ? d.slice(1) : d.length >= 10 ? d.slice(-10) : "";
  if (ten.length !== 10) return raw.trim();
  return `(${ten.slice(0, 3)}) ${ten.slice(3, 6)}-${ten.slice(6)}`;
}

export function summaryContainsPhone(summary: string, phone: string | null): boolean {
  if (!phone) return true;
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (digits.length < 10) return summary.includes(phone);
  return summary.replace(/\D/g, "").includes(digits);
}

export function truncateToWords(text: string, maxWords: number): string {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return text.trim();
  return words.slice(0, maxWords).join(" ");
}

/** Replace raw digit phones and generic "our business" leads with verified branding. */
export function polishBlufSummary(
  summary: string,
  businessName: string,
  phone: string | null,
): { text: string; warnings: string[] } {
  const warnings: string[] = [];
  let text = summary.trim();
  const name = businessName.trim();
  if (!text || !name) return { text, warnings };

  if (/^our business\b/i.test(text)) {
    warnings.push("Removed generic 'Our business' lead");
    text = text.replace(/^our business,?\s*/i, "");
  }
  text = text.replace(/^we\s+(are|provide|offer)\s+/i, "");
  text = text.replace(/^this business\s+/i, "");

  if (phone) {
    const formatted = formatUsPhone(phone);
    const digits = phone.replace(/\D/g, "").slice(-10);
    if (digits.length === 10) {
      text = text.replace(new RegExp(`\\b1?${digits}\\b`, "g"), formatted);
      text = text.replace(
        new RegExp(
          `\\(?${digits.slice(0, 3)}\\)?[-.\\s]?${digits.slice(3, 6)}[-.\\s]?${digits.slice(6)}`,
          "g",
        ),
        formatted,
      );
    }
  }

  if (!text.toLowerCase().startsWith(name.toLowerCase())) {
    warnings.push("Prefixed summary with canonical business name");
    text = `${name} — ${text}`;
  }

  return { text: text.replace(/\s+/g, " ").trim(), warnings };
}

export function ensurePhoneInSummary(
  summary: string,
  phone: string | null,
  maxWords = 100,
): { text: string; warnings: string[] } {
  const warnings: string[] = [];
  if (!phone) return { text: summary, warnings };
  const displayPhone = formatUsPhone(phone);
  if (summaryContainsPhone(summary, phone)) return { text: summary, warnings };

  let text = summary.replace(/[.!?]*$/, "").trim();
  const append = `. Call ${displayPhone}.`;
  const words = text.split(/\s+/).filter(Boolean);
  const appendWords = append.split(/\s+/).filter(Boolean).length;
  if (words.length + appendWords > maxWords) {
    text = truncateToWords(text, Math.max(1, maxWords - appendWords));
  }
  warnings.push("Phone appended to summary");
  return { text: `${text}${append}`, warnings };
}
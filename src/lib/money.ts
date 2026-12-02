const formatters = new Map<string, Intl.NumberFormat>();

function getFormatter(locale: string, currency: string): Intl.NumberFormat {
  const key = `${locale}:${currency}`;
  const cached = formatters.get(key);
  if (cached) return cached;

  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    // £1,890 for whole-pound amounts, £19.99 when there's a pence remainder —
    // matches the catalogue mockup, which never shows ".00".
    trailingZeroDisplay: 'stripIfInteger',
  });
  formatters.set(key, formatter);
  return formatter;
}

/** `minorUnits` is an integer amount in pence (or the target currency's minor unit). */
export function formatPrice(minorUnits: number, locale = 'en-GB', currency = 'GBP'): string {
  return getFormatter(locale, currency).format(minorUnits / 100);
}

// Numbers and dates for both languages. Dates are read from their parts, so the
// server and the browser print the same text in any time zone.
export type Lang = 'es' | 'en';

const MONTHS = {
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

export const EMPTY = '—';

export function createFormat(lang: Lang) {
  const locale = lang === 'es' ? 'es-CO' : 'en-US';
  const number = (value: number | null | undefined, decimals = 0) =>
    value === null || value === undefined
      ? EMPTY
      : new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
  const percent = (value: number | null | undefined, decimals = 0) =>
    value === null || value === undefined ? EMPTY : `${number(value, decimals)}${lang === 'es' ? ' %' : '%'}`;
  const shortDate = (iso: string | null) => {
    if (!iso) return EMPTY;
    const [, month, day] = iso.slice(0, 10).split('-').map(Number);
    return lang === 'es' ? `${day} ${MONTHS.es[month! - 1]}` : `${MONTHS.en[month! - 1]} ${day}`;
  };
  const date = (iso: string | null) => {
    if (!iso) return EMPTY;
    const year = iso.slice(0, 4);
    return lang === 'es' ? `${shortDate(iso)} ${year}` : `${shortDate(iso)}, ${year}`;
  };
  const time = (iso: string | null) => (iso ? iso.slice(11, 16) : EMPTY);
  const duration = (minutes: number | null) => {
    if (minutes === null) return EMPTY;
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (hours < 48) return rest ? `${hours} h ${rest} min` : `${hours} h`;
    return `${Math.floor(hours / 24)} ${lang === 'es' ? 'días' : 'days'}`;
  };
  const minutesBetween = (from: string, to: string) => Math.round((Date.parse(`${to}Z`) - Date.parse(`${from}Z`)) / 60000);
  const ago = (iso: string | null, now: string) => {
    if (!iso) return EMPTY;
    const text = duration(minutesBetween(iso, now));
    return lang === 'es' ? `hace ${text}` : `${text} ago`;
  };
  return { number, percent, date, shortDate, time, duration, ago };
}

export type Format = ReturnType<typeof createFormat>;

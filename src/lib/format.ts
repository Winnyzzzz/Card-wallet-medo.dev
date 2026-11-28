const MONTHS = [
  'Tháng 1',
  'Tháng 2',
  'Tháng 3',
  'Tháng 4',
  'Tháng 5',
  'Tháng 6',
  'Tháng 7',
  'Tháng 8',
  'Tháng 9',
  'Tháng 10',
  'Tháng 11',
  'Tháng 12',
];

const MONTHS_SHORT = ['Th1', 'Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7', 'Th8', 'Th9', 'Th10', 'Th11', 'Th12'];

const pad = (n: number) => String(n).padStart(2, '0');

const groupThousands = (value: number) =>
  Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export function formatCurrency(value: number, options: { compact?: boolean; signed?: boolean } = {}) {
  const { compact = false, signed = false } = options;
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : signed ? '+' : '';

  if (compact && abs >= 1_000_000) {
    const scaled = abs / 1_000_000;
    const text = scaled >= 100 ? scaled.toFixed(0) : scaled.toFixed(1).replace('.', ',');
    return `${sign}${text}tr ₫`;
  }

  if (compact && abs >= 1000) {
    return `${sign}${groupThousands(abs / 1000)}k ₫`;
  }

  return `${sign}${groupThousands(abs)} ₫`;
}

export function formatAmountInput(value: string) {
  return value.replace(/[^0-9]/g, '').slice(0, 12);
}

export function groupCardNumber(raw: string) {
  const digits = raw.replace(/\s+/g, '');
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

export function maskCardNumber(raw: string) {
  const digits = raw.replace(/\s+/g, '');
  if (!digits) return '•••• •••• •••• ••••';
  const last4 = digits.slice(-4);
  return `•••• •••• •••• ${last4}`;
}

export function last4(raw: string) {
  const digits = raw.replace(/\s+/g, '');
  return digits.slice(-4) || '••••';
}

export function formatDate(iso: string | null | undefined) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export function formatDateTime(iso: string | null | undefined) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatTime(iso: string | null | undefined) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatMonthLabel(date: Date) {
  return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatMonthShort(date: Date) {
  return MONTHS_SHORT[date.getMonth()];
}

export function toDateInputValue(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0);
}

export function endOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
}

export function addMonths(date: Date, delta: number) {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

export function relativeDayLabel(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diffDays = Math.round((startOfDay(now) - startOfDay(d)) / 86400000);
  if (diffDays === 0) return 'Hôm nay';
  if (diffDays === 1) return 'Hôm qua';
  return formatDate(iso);
}

// School fee payment options for Pakistani parents: JazzCash, Easypaisa and
// bank transfer. There is no public UPI-style deep link for JazzCash or
// Easypaisa: both wallets only accept payments through a merchant account
// registered with the wallet provider. The school puts its real account
// numbers in env config; until it does, a method shows as not configured
// and parents are told to pay at the school office. Payments are verified
// manually by the school office through the existing verification queue.

export type PaymentMethod = 'JAZZCASH' | 'EASYPAISA' | 'BANK_TRANSFER' | 'CASH';

// Legacy values still sent by the mobile app (apps/mobile), which has not
// been updated yet. The web UI never sends these. Remove them when the
// mobile pay button is updated.
export type LegacyPaymentMethod = 'UPI' | 'NET_BANKING';

export type AnyPaymentMethod = PaymentMethod | LegacyPaymentMethod;

export interface PaymentOption {
  id: PaymentMethod;
  label: string;
  hint: string;
  accountNumber: string;
  accountTitle: string;
  bankName: string;
  iban: string;
  configured: boolean;
}

function env(name: string): string {
  return (process.env[name] || '').trim();
}

export function getPaymentOptions(): PaymentOption[] {
  const jazzcashNumber = env('JAZZCASH_ACCOUNT_NUMBER');
  const easypaisaNumber = env('EASYPAISA_ACCOUNT_NUMBER');
  const bankNumber = env('BANK_ACCOUNT_NUMBER');
  const bankIban = env('BANK_IBAN');
  return [
    {
      id: 'JAZZCASH',
      label: 'JazzCash',
      hint: 'Send the fee from your JazzCash app to the school JazzCash account below.',
      accountNumber: jazzcashNumber,
      accountTitle: env('JAZZCASH_ACCOUNT_TITLE'),
      bankName: '',
      iban: '',
      configured: jazzcashNumber.length > 0,
    },
    {
      id: 'EASYPAISA',
      label: 'Easypaisa',
      hint: 'Send the fee from your Easypaisa app to the school Easypaisa account below.',
      accountNumber: easypaisaNumber,
      accountTitle: env('EASYPAISA_ACCOUNT_TITLE'),
      bankName: '',
      iban: '',
      configured: easypaisaNumber.length > 0,
    },
    {
      id: 'BANK_TRANSFER',
      label: 'Bank Transfer',
      hint: 'Transfer the fee to the school bank account below, then enter the transaction reference.',
      accountNumber: bankNumber,
      accountTitle: env('BANK_ACCOUNT_TITLE'),
      bankName: env('BANK_NAME'),
      iban: bankIban,
      configured: bankNumber.length > 0 || bankIban.length > 0,
    },
  ];
}

// The link carried on an invoice and in WhatsApp fee reminders. It points
// at this portal's pay page, where the parent picks JazzCash, Easypaisa or
// bank transfer. NEXT_PUBLIC_APP_URL makes it absolute for WhatsApp; when
// it is empty the link stays relative.
export function buildPaymentLink(invoiceNumber: string): string {
  const base = (process.env.NEXT_PUBLIC_APP_URL || '').replace(/\/$/, '');
  return `${base}/pay/${encodeURIComponent(invoiceNumber)}`;
}

export function formatPkr(amount: number): string {
  return `Rs. ${Number(amount).toLocaleString('en-PK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function isPaymentMethod(value: unknown): value is AnyPaymentMethod {
  return (
    value === 'JAZZCASH' ||
    value === 'EASYPAISA' ||
    value === 'BANK_TRANSFER' ||
    value === 'CASH' ||
    value === 'UPI' ||
    value === 'NET_BANKING'
  );
}

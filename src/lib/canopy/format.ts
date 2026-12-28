import { format, parseISO } from "date-fns";

export const formatNaira = (amount: number) => `${amount < 0 ? "-" : ""}₦${Math.abs(amount).toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;

export const formatAmount = (amount: number, currency: string) =>
  currency === "NGN" ? formatNaira(amount) : `$${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

export const formatDate = (date: string | null) => (date ? format(parseISO(date), "d MMM yyyy") : null);

export const countOf = (count: number, one: string, many = `${one}s`) => `${count.toLocaleString("en-NG")} ${count === 1 ? one : many}`;

/** A property's ID and address, leaving out an address that is also its name. */
export const describeProperty = ({ code, name, address }: { code: string | null; name: string; address: string | null }) =>
  [code, address !== name && address].filter(Boolean).join(" · ");

// "60,0000" is refused rather than guessed at, as in the sheet.
const AMOUNT = /^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/;

export const AMOUNT_ERROR = "Enter an amount like 300,000.";

/** A typed naira amount as a number, or null if it isn't one. */
export function parseAmount(typed: string) {
  const amount = typed.replace(/[₦\s]/g, "");
  return AMOUNT.test(amount) ? Number(amount.replace(/,/g, "")) : null;
}

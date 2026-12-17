import { getAllPurchasableItems, getSiteData } from "@/lib/content";

/**
 * True when the site is built as a plain static export (no Next.js server).
 * Static hosting uses PayPal's hosted checkout directly without /api routes.
 */
export const IS_STATIC_EXPORT = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

export interface PreparedOrderDetails {
  itemId: string;
  itemTitle: string;
  itemType: "course" | "gift";
  unitPriceEur: number;
  quantity: number;
  totalEur: number;
  paypalReceiverEmail: string;
}

export function sanitizePayPalItemName(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u20AC/g, "EUR ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 127);
}

export function prepareCatalogOrder(
  itemId: string,
  requestedQuantity: number,
  requestedCustomPrice?: number
): PreparedOrderDetails {
  const item = getAllPurchasableItems().find((i) => i.id === itemId);
  if (!item) {
    throw new Error("Sorry, that item is not available for online purchase.");
  }

  // Price always comes from the catalogue, except for flexible-value gift tokens
  const unit = item.allowCustomAmount
    ? Math.min(2000, Math.max(item.unitPriceEur, Number(requestedCustomPrice) || 0))
    : item.unitPriceEur;
  const qty = Math.min(10, Math.max(1, Math.floor(Number(requestedQuantity) || 1)));
  const totalEur = Math.round(unit * qty * 100) / 100;
  const site = getSiteData();
  const paypalReceiverEmail =
    process.env.NEXT_PUBLIC_PAYPAL_BUSINESS_EMAIL || site.email;

  return {
    itemId: item.id,
    itemTitle: item.title,
    itemType: item.itemType,
    unitPriceEur: unit,
    quantity: qty,
    totalEur,
    paypalReceiverEmail,
  };
}

export function buildPayPalCheckoutUrl(params: {
  orderId: string;
  itemId: string;
  itemTitle: string;
  itemType: "course" | "gift";
  unitPriceEur: number;
  quantity: number;
  paypalReceiverEmail: string;
  poemChoice?: string;
  origin: string;
  staticRoutes?: boolean;
  receiptToken?: string;
}): string {
  const url = new URL("https://www.paypal.com/cgi-bin/webscr");
  const rawName = params.poemChoice
    ? `${params.itemTitle} (${params.poemChoice})`
    : params.itemTitle;
  url.searchParams.set("cmd", "_xclick");
  url.searchParams.set("business", params.paypalReceiverEmail);
  url.searchParams.set("item_name", sanitizePayPalItemName(rawName));
  url.searchParams.set("item_number", params.orderId);
  url.searchParams.set("amount", params.unitPriceEur.toFixed(2));
  url.searchParams.set("quantity", String(params.quantity));
  url.searchParams.set("currency_code", "EUR");
  url.searchParams.set("charset", "utf-8");
  url.searchParams.set("lc", "IE");
  url.searchParams.set("rm", "1");
  url.searchParams.set("no_shipping", params.itemType === "course" ? "1" : "2");
  const successPath = params.staticRoutes
    ? "/checkout/success/"
    : "/checkout/success";
  const checkoutPath = params.staticRoutes ? "/checkout/" : "/checkout";
  const tokenQuery = params.receiptToken
    ? `&token=${encodeURIComponent(params.receiptToken)}`
    : "";
  url.searchParams.set(
    "return",
    `${params.origin}${successPath}?orderId=${encodeURIComponent(params.orderId)}${tokenQuery}`
  );
  url.searchParams.set(
    "cancel_return",
    `${params.origin}${checkoutPath}?item=${encodeURIComponent(params.itemId)}&cancelled=1`
  );
  url.searchParams.set("custom", params.orderId);
  return url.toString();
}

import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const poemFields = {
  id: v.string(),
  slug: v.string(),
  title: v.string(),
  subtitle: v.string(),
  featured: v.boolean(),
  epigraph: v.string(),
  layout: v.string(),
  stanzas: v.array(v.array(v.string())),
  publication: v.string(),
  externalUrl: v.string(),
  description: v.string(),
  originalImage: v.string(),
  order: v.number(),
};

export const offeringItemValidator = v.object({
  id: v.string(),
  title: v.string(),
  advert: v.object({
    colorTheme: v.string(),
    badge: v.string(),
    heading: v.string(),
    subheading: v.string(),
    facilitator: v.string(),
    level: v.string(),
    date: v.string(),
    venue: v.string(),
    time: v.string(),
    price: v.string(),
    notes: v.string(),
    bookingContact: v.string(),
    emblemImage: v.optional(v.string()),
    emblemCredit: v.optional(v.string()),
  }),
  longDescription: v.string(),
  bullets: v.array(v.string()),
  photos: v.array(
    v.object({
      src: v.string(),
      caption: v.string(),
      credit: v.optional(v.string()),
    })
  ),
  testimonials: v.array(
    v.object({
      quote: v.string(),
      author: v.string(),
      role: v.string(),
    })
  ),
  bookingEmail: v.string(),
  bookingSubject: v.string(),
  bookingPhone: v.optional(v.string()),
  payOnline: v.optional(v.boolean()),
  ctaLabel: v.optional(v.string()),
  waitingList: v.optional(v.boolean()),
  banner: v.optional(
    v.object({
      text: v.string(),
      tone: v.string(),
    })
  ),
});

export const offeringCategoryFields = {
  id: v.string(),
  slug: v.string(),
  title: v.string(),
  shortTitle: v.string(),
  tagline: v.string(),
  intro: v.string(),
  order: v.number(),
  items: v.array(offeringItemValidator),
};

export const giftItemValidator = v.object({
  id: v.string(),
  title: v.string(),
  subtitle: v.string(),
  price: v.string(),
  edition: v.string(),
  description: v.string(),
  features: v.array(v.string()),
  poemPreview: v.string(),
  poemSlug: v.optional(v.string()),
  inStock: v.boolean(),
  statusLabel: v.optional(v.string()),
});

export const giftCategoryFields = {
  id: v.string(),
  slug: v.string(),
  categoryTitle: v.string(),
  shortTitle: v.string(),
  tagline: v.string(),
  description: v.string(),
  order: v.number(),
  items: v.array(giftItemValidator),
};

export default defineSchema({
  submissions: defineTable({
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    category: v.string(),
    subject: v.string(),
    offering: v.optional(v.string()),
    message: v.string(),
    recipientEmail: v.string(),
    status: v.union(
      v.literal("new"),
      v.literal("read"),
      v.literal("replied"),
      v.literal("archived")
    ),
    emailSent: v.boolean(),
    createdAt: v.string(),
  })
    .index("by_createdAt", ["createdAt"])
    .index("by_status_and_createdAt", ["status", "createdAt"]),

  orders: defineTable({
    itemId: v.string(),
    itemTitle: v.string(),
    itemType: v.union(v.literal("course"), v.literal("gift")),
    unitPriceEur: v.number(),
    quantity: v.number(),
    totalEur: v.number(),
    customerName: v.string(),
    customerEmail: v.string(),
    customerPhone: v.optional(v.string()),
    shippingAddress: v.optional(v.string()),
    poemChoice: v.optional(v.string()),
    dedicationNotes: v.optional(v.string()),
    paypalOrderId: v.optional(v.string()),
    paypalReceiverEmail: v.string(),
    paymentMethod: v.union(
      v.literal("paypal_sdk"),
      v.literal("paypal_standard")
    ),
    status: v.union(
      v.literal("pending_payment"),
      v.literal("paid"),
      v.literal("fulfilled"),
      v.literal("cancelled")
    ),
    createdAt: v.string(),
  })
    .index("by_createdAt", ["createdAt"])
    .index("by_status_and_createdAt", ["status", "createdAt"]),

  poems: defineTable(poemFields)
    .index("by_slug", ["slug"])
    .index("by_order", ["order"])
    .index("by_featured", ["featured"]),

  offerings: defineTable(offeringCategoryFields)
    .index("by_slug", ["slug"])
    .index("by_order", ["order"]),

  gifts: defineTable(giftCategoryFields)
    .index("by_slug", ["slug"])
    .index("by_order", ["order"]),

  siteContent: defineTable({
    key: v.string(),
    data: v.any(),
    updatedAt: v.string(),
  }).index("by_key", ["key"]),
});




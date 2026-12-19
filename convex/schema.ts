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
  artworkImage: v.optional(v.string()),
  artworkAlt: v.optional(v.string()),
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

export const siteDataValidator = v.object({
  siteTitle: v.string(),
  tagline: v.string(),
  email: v.string(),
  workshopEmail: v.string(),
  phone: v.string(),
  location: v.string(),
  social: v.object({
    instagram: v.string(),
    facebook: v.string(),
    handle: v.string(),
  }),
  home: v.object({
    heroHeading: v.string(),
    heroSubheading: v.string(),
    portraitImage: v.string(),
    portraitAlt: v.string(),
    welcomeParagraphs: v.array(v.string()),
  }),
  about: v.object({
    paragraphs: v.array(v.string()),
    highlights: v.array(
      v.object({
        year: v.string(),
        title: v.string(),
        detail: v.string(),
      })
    ),
  }),
  testimonials: v.array(
    v.object({
      id: v.string(),
      quote: v.string(),
      author: v.string(),
      role: v.string(),
    })
  ),
  gallery: v.array(
    v.object({
      id: v.string(),
      src: v.string(),
      title: v.string(),
      caption: v.string(),
    })
  ),
  newsEvents: v.array(
    v.object({
      id: v.string(),
      date: v.string(),
      category: v.string(),
      title: v.string(),
      location: v.string(),
      summary: v.string(),
      ctaText: v.string(),
      ctaLink: v.string(),
      image: v.optional(v.string()),
    })
  ),
  teachingEndorsements: v.optional(
    v.object({
      heading: v.string(),
      intro: v.string(),
      images: v.array(
        v.object({
          src: v.string(),
          caption: v.string(),
        })
      ),
    })
  ),
  artwork: v.optional(
    v.object({
      artist: v.string(),
      link: v.string(),
      bio: v.string(),
      pieces: v.array(
        v.object({
          src: v.string(),
          title: v.string(),
        })
      ),
    })
  ),
});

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
    privacyNoticeVersion: v.optional(v.string()),
    consentTimestamp: v.optional(v.string()),
    retentionExpiresAt: v.optional(v.string()),
  })
    .index("by_createdAt", ["createdAt"])
    .index("by_status_and_createdAt", ["status", "createdAt"])
    .index("by_email", ["email"])
    .index("by_retentionExpiresAt", ["retentionExpiresAt"]),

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
    termsAcceptedAt: v.optional(v.string()),
    privacyNoticeVersion: v.optional(v.string()),
  })
    .index("by_createdAt", ["createdAt"])
    .index("by_status_and_createdAt", ["status", "createdAt"])
    .index("by_customerEmail", ["customerEmail"]),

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
    data: siteDataValidator,
    updatedAt: v.string(),
  }).index("by_key", ["key"]),

  auditLogs: defineTable({
    action: v.string(),
    resourceType: v.string(),
    resourceId: v.optional(v.string()),
    actor: v.string(),
    createdAt: v.string(),
  }).index("by_createdAt", ["createdAt"]),

  rateLimits: defineTable({
    key: v.string(),
    windowStart: v.number(),
    count: v.number(),
  }).index("by_key", ["key"]),
});

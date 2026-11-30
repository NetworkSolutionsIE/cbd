import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import schema, {
  poemFields,
  offeringCategoryFields,
  giftCategoryFields,
  siteDataValidator,
} from "./schema";
import { assertAdminKey } from "./adminGuard";

export const getPoems = query({
  args: {},
  returns: v.array(schema.doc("poems")),
  handler: async (ctx) => {
    return await ctx.db.query("poems").withIndex("by_order").take(100);
  },
});

export const getPoemBySlug = query({
  args: { slug: v.string() },
  returns: v.union(v.null(), schema.doc("poems")),
  handler: async (ctx, args) => {
    return await ctx.db
      .query("poems")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
  },
});

export const getOfferings = query({
  args: {},
  returns: v.array(schema.doc("offerings")),
  handler: async (ctx) => {
    return await ctx.db.query("offerings").withIndex("by_order").take(50);
  },
});

export const getOfferingBySlug = query({
  args: { slug: v.string() },
  returns: v.union(v.null(), schema.doc("offerings")),
  handler: async (ctx, args) => {
    return await ctx.db
      .query("offerings")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
  },
});

export const getGifts = query({
  args: {},
  returns: v.array(schema.doc("gifts")),
  handler: async (ctx) => {
    return await ctx.db.query("gifts").withIndex("by_order").take(50);
  },
});

export const getGiftBySlug = query({
  args: { slug: v.string() },
  returns: v.union(v.null(), schema.doc("gifts")),
  handler: async (ctx, args) => {
    return await ctx.db
      .query("gifts")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
  },
});

export const getSiteData = query({
  args: {},
  returns: v.union(siteDataValidator, v.null()),
  handler: async (ctx) => {
    const row = await ctx.db
      .query("siteContent")
      .withIndex("by_key", (q) => q.eq("key", "site"))
      .first();
    return row ? row.data : null;
  },
});

export const savePoems = mutation({
  args: {
    adminKey: v.string(),
    items: v.array(v.object(poemFields)),
  },
  returns: v.object({ count: v.number() }),
  handler: async (ctx, args) => {
    assertAdminKey(args.adminKey);

    const existing = await ctx.db.query("poems").take(200);
    for (const doc of existing) {
      await ctx.db.delete(doc._id);
    }

    for (let i = 0; i < args.items.length; i++) {
      const item = args.items[i];
      await ctx.db.insert("poems", {
        ...item,
        order: typeof item.order === "number" ? item.order : i,
      });
    }

    await ctx.db.insert("auditLogs", {
      action: "cms_save_poems",
      resourceType: "poems",
      actor: "admin",
      createdAt: new Date().toISOString(),
    });

    return { count: args.items.length };
  },
});

export const saveOfferings = mutation({
  args: {
    adminKey: v.string(),
    items: v.array(v.object(offeringCategoryFields)),
  },
  returns: v.object({ count: v.number() }),
  handler: async (ctx, args) => {
    assertAdminKey(args.adminKey);

    const existing = await ctx.db.query("offerings").take(100);
    for (const doc of existing) {
      await ctx.db.delete(doc._id);
    }

    for (let i = 0; i < args.items.length; i++) {
      const item = args.items[i];
      await ctx.db.insert("offerings", {
        ...item,
        order: typeof item.order === "number" ? item.order : i,
      });
    }

    await ctx.db.insert("auditLogs", {
      action: "cms_save_offerings",
      resourceType: "offerings",
      actor: "admin",
      createdAt: new Date().toISOString(),
    });

    return { count: args.items.length };
  },
});

export const saveGifts = mutation({
  args: {
    adminKey: v.string(),
    items: v.array(v.object(giftCategoryFields)),
  },
  returns: v.object({ count: v.number() }),
  handler: async (ctx, args) => {
    assertAdminKey(args.adminKey);

    const existing = await ctx.db.query("gifts").take(100);
    for (const doc of existing) {
      await ctx.db.delete(doc._id);
    }

    for (let i = 0; i < args.items.length; i++) {
      const item = args.items[i];
      await ctx.db.insert("gifts", {
        ...item,
        order: typeof item.order === "number" ? item.order : i,
      });
    }

    await ctx.db.insert("auditLogs", {
      action: "cms_save_gifts",
      resourceType: "gifts",
      actor: "admin",
      createdAt: new Date().toISOString(),
    });

    return { count: args.items.length };
  },
});

export const saveSiteData = mutation({
  args: {
    adminKey: v.string(),
    data: siteDataValidator,
  },
  returns: v.object({ ok: v.boolean() }),
  handler: async (ctx, args) => {
    assertAdminKey(args.adminKey);

    const existing = await ctx.db
      .query("siteContent")
      .withIndex("by_key", (q) => q.eq("key", "site"))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        data: args.data,
        updatedAt: new Date().toISOString(),
      });
    } else {
      await ctx.db.insert("siteContent", {
        key: "site",
        data: args.data,
        updatedAt: new Date().toISOString(),
      });
    }

    await ctx.db.insert("auditLogs", {
      action: "cms_save_site",
      resourceType: "siteContent",
      actor: "admin",
      createdAt: new Date().toISOString(),
    });

    return { ok: true };
  },
});

export const seedAll = mutation({
  args: {
    adminKey: v.string(),
    poems: v.array(v.object(poemFields)),
    offerings: v.array(v.object(offeringCategoryFields)),
    gifts: v.array(v.object(giftCategoryFields)),
    site: siteDataValidator,
    overwrite: v.optional(v.boolean()),
  },
  returns: v.object({
    seeded: v.boolean(),
    poems: v.number(),
    offerings: v.number(),
    gifts: v.number(),
    site: v.boolean(),
  }),
  handler: async (ctx, args) => {
    assertAdminKey(args.adminKey);

    const currentPoems = await ctx.db.query("poems").take(5);
    const shouldSeedPoems = args.overwrite || currentPoems.length === 0;
    if (shouldSeedPoems) {
      const existing = await ctx.db.query("poems").take(200);
      for (const doc of existing) {
        await ctx.db.delete(doc._id);
      }
      for (let i = 0; i < args.poems.length; i++) {
        await ctx.db.insert("poems", {
          ...args.poems[i],
          order: typeof args.poems[i].order === "number" ? args.poems[i].order : i,
        });
      }
    }

    const currentOfferings = await ctx.db.query("offerings").take(5);
    const shouldSeedOfferings = args.overwrite || currentOfferings.length === 0;
    if (shouldSeedOfferings) {
      const existing = await ctx.db.query("offerings").take(100);
      for (const doc of existing) {
        await ctx.db.delete(doc._id);
      }
      for (let i = 0; i < args.offerings.length; i++) {
        await ctx.db.insert("offerings", {
          ...args.offerings[i],
          order:
            typeof args.offerings[i].order === "number"
              ? args.offerings[i].order
              : i,
        });
      }
    }

    const currentGifts = await ctx.db.query("gifts").take(5);
    const shouldSeedGifts = args.overwrite || currentGifts.length === 0;
    if (shouldSeedGifts) {
      const existing = await ctx.db.query("gifts").take(100);
      for (const doc of existing) {
        await ctx.db.delete(doc._id);
      }
      for (let i = 0; i < args.gifts.length; i++) {
        await ctx.db.insert("gifts", {
          ...args.gifts[i],
          order:
            typeof args.gifts[i].order === "number" ? args.gifts[i].order : i,
        });
      }
    }

    const currentSite = await ctx.db
      .query("siteContent")
      .withIndex("by_key", (q) => q.eq("key", "site"))
      .first();
    const shouldSeedSite = args.overwrite || !currentSite;
    if (shouldSeedSite) {
      if (currentSite) {
        await ctx.db.patch(currentSite._id, {
          data: args.site,
          updatedAt: new Date().toISOString(),
        });
      } else {
        await ctx.db.insert("siteContent", {
          key: "site",
          data: args.site,
          updatedAt: new Date().toISOString(),
        });
      }
    }

    return {
      seeded: true,
      poems: args.poems.length,
      offerings: args.offerings.length,
      gifts: args.gifts.length,
      site: true,
    };
  },
});

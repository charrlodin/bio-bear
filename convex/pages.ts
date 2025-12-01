import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const MAX_PAGES = 5;

export const getUserPages = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user) return [];

    const pages = await ctx.db
      .query("pages")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    return pages.sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0));
  },
});

export const getPage = query({
  args: { pageId: v.id("pages") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.pageId);
  },
});

export const getPageBySlug = query({
  args: { username: v.string(), slug: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();

    if (!user || !user.isPublic) return null;

    const page = await ctx.db
      .query("pages")
      .withIndex("by_user_slug", (q) => 
        q.eq("userId", user._id).eq("slug", args.slug)
      )
      .unique();

    if (!page) return null;

    return { ...page, user };
  },
});

export const createPage = mutation({
  args: {
    slug: v.string(),
    title: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user) throw new Error("User not found");

    const existingPages = await ctx.db
      .query("pages")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    if (existingPages.length >= MAX_PAGES) {
      throw new Error(`Maximum ${MAX_PAGES} pages allowed`);
    }

    // Check for duplicate slug
    const slugExists = existingPages.some((p) => p.slug === args.slug.toLowerCase());
    if (slugExists) {
      throw new Error("A page with this slug already exists");
    }

    const now = Date.now();
    const pageId = await ctx.db.insert("pages", {
      userId: user._id,
      slug: args.slug.toLowerCase().replace(/[^a-z0-9-]/g, ""),
      title: args.title,
      isDefault: existingPages.length === 0,
      theme: {
        name: "minimal_light",
        accentColor: "#E85D4C",
        buttonStyle: "filled",
        showAvatar: true,
        showUsername: true,
        showSocials: true,
        showClickCounts: false,
        backgroundAnimation: "none",
      },
      createdAt: now,
      updatedAt: now,
    });

    return await ctx.db.get(pageId);
  },
});

export const updatePage = mutation({
  args: {
    pageId: v.id("pages"),
    title: v.optional(v.string()),
    bio: v.optional(v.string()),
    slug: v.optional(v.string()),
    theme: v.optional(v.object({
      name: v.string(),
      accentColor: v.string(),
      buttonStyle: v.string(),
      showAvatar: v.boolean(),
      showUsername: v.boolean(),
      showSocials: v.boolean(),
      showClickCounts: v.optional(v.boolean()),
      backgroundAnimation: v.optional(v.union(
        v.literal("none"),
        v.literal("gradient"),
        v.literal("particles"),
        v.literal("waves")
      )),
    })),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const page = await ctx.db.get(args.pageId);
    if (!page) throw new Error("Page not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user || page.userId !== user._id) {
      throw new Error("Not authorized");
    }

    const updates: Record<string, unknown> = { updatedAt: Date.now() };
    if (args.title !== undefined) updates.title = args.title;
    if (args.bio !== undefined) updates.bio = args.bio;
    if (args.theme !== undefined) updates.theme = args.theme;
    if (args.slug !== undefined) {
      const newSlug = args.slug.toLowerCase().replace(/[^a-z0-9-]/g, "");
      const existingPages = await ctx.db
        .query("pages")
        .withIndex("by_user", (q) => q.eq("userId", user._id))
        .collect();
      const slugExists = existingPages.some((p) => p._id !== args.pageId && p.slug === newSlug);
      if (slugExists) throw new Error("Slug already exists");
      updates.slug = newSlug;
    }

    await ctx.db.patch(args.pageId, updates);
    return await ctx.db.get(args.pageId);
  },
});

export const setDefaultPage = mutation({
  args: { pageId: v.id("pages") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const page = await ctx.db.get(args.pageId);
    if (!page) throw new Error("Page not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user || page.userId !== user._id) {
      throw new Error("Not authorized");
    }

    // Unset current default
    const pages = await ctx.db
      .query("pages")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    for (const p of pages) {
      if (p.isDefault && p._id !== args.pageId) {
        await ctx.db.patch(p._id, { isDefault: false });
      }
    }

    await ctx.db.patch(args.pageId, { isDefault: true });
    return await ctx.db.get(args.pageId);
  },
});

export const deletePage = mutation({
  args: { pageId: v.id("pages") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const page = await ctx.db.get(args.pageId);
    if (!page) throw new Error("Page not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user || page.userId !== user._id) {
      throw new Error("Not authorized");
    }

    // Delete all page links
    const pageLinks = await ctx.db
      .query("pageLinks")
      .withIndex("by_page", (q) => q.eq("pageId", args.pageId))
      .collect();

    for (const link of pageLinks) {
      await ctx.db.delete(link._id);
    }

    await ctx.db.delete(args.pageId);

    // If this was the default, set another as default
    if (page.isDefault) {
      const remainingPages = await ctx.db
        .query("pages")
        .withIndex("by_user", (q) => q.eq("userId", user._id))
        .first();
      
      if (remainingPages) {
        await ctx.db.patch(remainingPages._id, { isDefault: true });
      }
    }
  },
});

// Page Links
export const getPageLinks = query({
  args: { pageId: v.id("pages") },
  handler: async (ctx, args) => {
    const links = await ctx.db
      .query("pageLinks")
      .withIndex("by_page", (q) => q.eq("pageId", args.pageId))
      .collect();

    return links.sort((a, b) => a.position - b.position);
  },
});

export const getPublicPageLinks = query({
  args: { pageId: v.id("pages") },
  handler: async (ctx, args) => {
    const links = await ctx.db
      .query("pageLinks")
      .withIndex("by_page", (q) => q.eq("pageId", args.pageId))
      .collect();

    const now = Date.now();
    return links
      .filter((link) => {
        if (!link.isVisible) return false;
        if (link.startsAt && link.startsAt > now) return false;
        if (link.endsAt && link.endsAt < now) return false;
        return true;
      })
      .sort((a, b) => a.position - b.position);
  },
});

export const createPageLink = mutation({
  args: {
    pageId: v.id("pages"),
    title: v.string(),
    url: v.string(),
    linkType: v.optional(v.union(
      v.literal("link"),
      v.literal("header"),
      v.literal("divider"),
      v.literal("text")
    )),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const page = await ctx.db.get(args.pageId);
    if (!page) throw new Error("Page not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user || page.userId !== user._id) {
      throw new Error("Not authorized");
    }

    const existingLinks = await ctx.db
      .query("pageLinks")
      .withIndex("by_page", (q) => q.eq("pageId", args.pageId))
      .collect();

    const maxPosition = existingLinks.reduce(
      (max, link) => Math.max(max, link.position),
      -1
    );

    const now = Date.now();
    const linkId = await ctx.db.insert("pageLinks", {
      pageId: args.pageId,
      linkType: args.linkType || "link",
      title: args.title,
      url: args.url,
      position: maxPosition + 1,
      isVisible: true,
      isPrimary: false,
      createdAt: now,
      updatedAt: now,
    });

    return await ctx.db.get(linkId);
  },
});

export const updatePageLink = mutation({
  args: {
    linkId: v.id("pageLinks"),
    title: v.optional(v.string()),
    url: v.optional(v.string()),
    icon: v.optional(v.string()),
    isPrimary: v.optional(v.boolean()),
    isVisible: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const link = await ctx.db.get(args.linkId);
    if (!link) throw new Error("Link not found");

    const page = await ctx.db.get(link.pageId);
    if (!page) throw new Error("Page not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user || page.userId !== user._id) {
      throw new Error("Not authorized");
    }

    const updates: Record<string, unknown> = { updatedAt: Date.now() };
    if (args.title !== undefined) updates.title = args.title;
    if (args.url !== undefined) updates.url = args.url;
    if (args.icon !== undefined) updates.icon = args.icon;
    if (args.isPrimary !== undefined) updates.isPrimary = args.isPrimary;
    if (args.isVisible !== undefined) updates.isVisible = args.isVisible;

    await ctx.db.patch(args.linkId, updates);
    return await ctx.db.get(args.linkId);
  },
});

export const deletePageLink = mutation({
  args: { linkId: v.id("pageLinks") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const link = await ctx.db.get(args.linkId);
    if (!link) throw new Error("Link not found");

    const page = await ctx.db.get(link.pageId);
    if (!page) throw new Error("Page not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user || page.userId !== user._id) {
      throw new Error("Not authorized");
    }

    await ctx.db.delete(args.linkId);
  },
});

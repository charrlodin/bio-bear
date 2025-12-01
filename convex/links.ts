import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const MAX_LINKS = 50;

export const getUserLinks = query({
  args: { userId: v.optional(v.id("users")) },
  handler: async (ctx, args) => {
    let targetUserId = args.userId;

    if (!targetUserId) {
      const identity = await ctx.auth.getUserIdentity();
      if (!identity) {
        return [];
      }

      const user = await ctx.db
        .query("users")
        .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
        .unique();

      if (!user) {
        return [];
      }

      targetUserId = user._id;
    }

    const links = await ctx.db
      .query("links")
      .withIndex("by_user", (q) => q.eq("userId", targetUserId))
      .collect();

    return links.sort((a, b) => a.position - b.position);
  },
});

export const getPublicLinks = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const links = await ctx.db
      .query("links")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const now = Date.now();
    const visibleLinks = links
      .filter((link) => {
        if (!link.isVisible) return false;
        if (link.startsAt && link.startsAt > now) return false;
        if (link.endsAt && link.endsAt < now) return false;
        return true;
      })
      .sort((a, b) => a.position - b.position);

    // Get click counts for each link
    const clickEvents = await ctx.db
      .query("analyticsEvents")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const clickCounts: Record<string, number> = {};
    for (const event of clickEvents) {
      if (event.type === "click" && event.linkId) {
        const linkIdStr = event.linkId.toString();
        clickCounts[linkIdStr] = (clickCounts[linkIdStr] || 0) + 1;
      }
    }

    return visibleLinks.map((link) => ({
      ...link,
      clickCount: clickCounts[link._id.toString()] || 0,
    }));
  },
});

export const createLink = mutation({
  args: {
    title: v.string(),
    url: v.string(),
    icon: v.optional(v.string()),
    isPrimary: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    const existingLinks = await ctx.db
      .query("links")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    if (existingLinks.length >= MAX_LINKS) {
      throw new Error(`Maximum ${MAX_LINKS} links allowed`);
    }

    if (!args.title.trim()) {
      throw new Error("Title is required");
    }

    try {
      new URL(args.url);
    } catch {
      throw new Error("Invalid URL");
    }

    const maxPosition = existingLinks.reduce(
      (max, link) => Math.max(max, link.position),
      -1
    );

    const now = Date.now();
    const linkId = await ctx.db.insert("links", {
      userId: user._id,
      linkType: "link",
      title: args.title.trim(),
      url: args.url,
      icon: args.icon,
      position: maxPosition + 1,
      isVisible: true,
      isPrimary: args.isPrimary ?? false,
      createdAt: now,
      updatedAt: now,
    });

    return await ctx.db.get(linkId);
  },
});

export const createBlock = mutation({
  args: {
    blockType: v.union(v.literal("header"), v.literal("divider"), v.literal("text")),
    title: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    const existingLinks = await ctx.db
      .query("links")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    if (existingLinks.length >= MAX_LINKS) {
      throw new Error(`Maximum ${MAX_LINKS} items allowed`);
    }

    const maxPosition = existingLinks.reduce(
      (max, link) => Math.max(max, link.position),
      -1
    );

    const now = Date.now();
    const blockId = await ctx.db.insert("links", {
      userId: user._id,
      linkType: args.blockType,
      title: args.title.trim() || (args.blockType === "divider" ? "---" : ""),
      url: "",
      position: maxPosition + 1,
      isVisible: true,
      isPrimary: false,
      createdAt: now,
      updatedAt: now,
    });

    return await ctx.db.get(blockId);
  },
});

export const updateLink = mutation({
  args: {
    linkId: v.id("links"),
    title: v.optional(v.string()),
    url: v.optional(v.string()),
    icon: v.optional(v.string()),
    isPrimary: v.optional(v.boolean()),
    startsAt: v.optional(v.union(v.number(), v.null())),
    endsAt: v.optional(v.union(v.number(), v.null())),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const link = await ctx.db.get(args.linkId);
    if (!link) {
      throw new Error("Link not found");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user || link.userId !== user._id) {
      throw new Error("Not authorized");
    }

    const updates: Record<string, unknown> = { updatedAt: Date.now() };

    if (args.title !== undefined) {
      if (!args.title.trim()) {
        throw new Error("Title is required");
      }
      updates.title = args.title.trim();
    }

    if (args.url !== undefined) {
      try {
        new URL(args.url);
      } catch {
        throw new Error("Invalid URL");
      }
      updates.url = args.url;
    }

    if (args.icon !== undefined) updates.icon = args.icon;
    if (args.isPrimary !== undefined) updates.isPrimary = args.isPrimary;
    if (args.startsAt !== undefined) updates.startsAt = args.startsAt ?? undefined;
    if (args.endsAt !== undefined) updates.endsAt = args.endsAt ?? undefined;

    await ctx.db.patch(args.linkId, updates);
    return await ctx.db.get(args.linkId);
  },
});

export const deleteLink = mutation({
  args: { linkId: v.id("links") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const link = await ctx.db.get(args.linkId);
    if (!link) {
      throw new Error("Link not found");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user || link.userId !== user._id) {
      throw new Error("Not authorized");
    }

    await ctx.db.delete(args.linkId);
    return { success: true };
  },
});

export const toggleVisibility = mutation({
  args: {
    linkId: v.id("links"),
    isVisible: v.boolean(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const link = await ctx.db.get(args.linkId);
    if (!link) {
      throw new Error("Link not found");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user || link.userId !== user._id) {
      throw new Error("Not authorized");
    }

    await ctx.db.patch(args.linkId, {
      isVisible: args.isVisible,
      updatedAt: Date.now(),
    });
    return await ctx.db.get(args.linkId);
  },
});

export const reorderLinks = mutation({
  args: {
    orderedIds: v.array(v.id("links")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    for (let i = 0; i < args.orderedIds.length; i++) {
      const link = await ctx.db.get(args.orderedIds[i]);
      if (!link || link.userId !== user._id) {
        throw new Error("Not authorized");
      }

      await ctx.db.patch(args.orderedIds[i], {
        position: i,
        updatedAt: Date.now(),
      });
    }

    return { success: true };
  },
});

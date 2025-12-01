import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getReactions = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const reactions = await ctx.db
      .query("reactions")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const counts = {
      fire: 0,
      heart: 0,
      clap: 0,
    };

    for (const reaction of reactions) {
      counts[reaction.type]++;
    }

    return {
      counts,
      total: reactions.length,
    };
  },
});

export const addReaction = mutation({
  args: {
    username: v.string(),
    type: v.union(v.literal("fire"), v.literal("heart"), v.literal("clap")),
    visitorId: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();

    if (!user || !user.isPublic) {
      return null;
    }

    // Check if visitor already reacted (rate limit: 1 reaction per type per visitor)
    const existingReaction = await ctx.db
      .query("reactions")
      .withIndex("by_visitor", (q) => q.eq("visitorId", args.visitorId))
      .filter((q) => 
        q.and(
          q.eq(q.field("userId"), user._id),
          q.eq(q.field("type"), args.type)
        )
      )
      .first();

    if (existingReaction) {
      // Remove existing reaction (toggle off)
      await ctx.db.delete(existingReaction._id);
      return { action: "removed" };
    }

    // Add new reaction
    await ctx.db.insert("reactions", {
      userId: user._id,
      type: args.type,
      visitorId: args.visitorId,
      createdAt: Date.now(),
    });

    return { action: "added" };
  },
});

export const getVisitorReactions = query({
  args: {
    username: v.string(),
    visitorId: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();

    if (!user) {
      return [];
    }

    const reactions = await ctx.db
      .query("reactions")
      .withIndex("by_visitor", (q) => q.eq("visitorId", args.visitorId))
      .filter((q) => q.eq(q.field("userId"), user._id))
      .collect();

    return reactions.map((r) => r.type);
  },
});

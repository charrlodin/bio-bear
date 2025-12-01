import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const captureEmail = mutation({
  args: {
    username: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();

    if (!user || !user.isPublic || !user.emailCaptureEnabled) {
      return { success: false, error: "Email capture not enabled" };
    }

    // Check for duplicate
    const existing = await ctx.db
      .query("emailCaptures")
      .withIndex("by_user_email", (q) => 
        q.eq("userId", user._id).eq("email", args.email.toLowerCase())
      )
      .first();

    if (existing) {
      return { success: true, message: "Already subscribed" };
    }

    await ctx.db.insert("emailCaptures", {
      userId: user._id,
      email: args.email.toLowerCase(),
      createdAt: Date.now(),
    });

    return { success: true, message: "Subscribed!" };
  },
});

export const getEmailCaptures = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user) return [];

    const captures = await ctx.db
      .query("emailCaptures")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .collect();

    return captures;
  },
});

export const deleteEmailCapture = mutation({
  args: { captureId: v.id("emailCaptures") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const capture = await ctx.db.get(args.captureId);
    if (!capture) return;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user || capture.userId !== user._id) {
      throw new Error("Not authorized");
    }

    await ctx.db.delete(args.captureId);
  },
});

export const exportEmailsCSV = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return "";

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user) return "";

    const captures = await ctx.db
      .query("emailCaptures")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .collect();

    const header = "email,captured_at";
    const rows = captures.map((c) => 
      `${c.email},${new Date(c.createdAt).toISOString()}`
    );

    return [header, ...rows].join("\n");
  },
});

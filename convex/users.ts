import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const DEFAULT_THEME = {
  name: "minimal_light",
  accentColor: "#E85D4C",
  buttonStyle: "filled",
  showAvatar: true,
  showUsername: true,
  showSocials: true,
};

function generateUsername(email: string): string {
  const base = email.split("@")[0].toLowerCase().replace(/[^a-z0-9]/g, "");
  const suffix = Math.floor(Math.random() * 1000);
  return `${base}${suffix}`;
}

export const getOrCreateCurrentUser = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (existingUser) {
      return existingUser;
    }

    const email = identity.email ?? "";
    let username = generateUsername(email);

    let isUnique = false;
    while (!isUnique) {
      const existing = await ctx.db
        .query("users")
        .withIndex("by_username", (q) => q.eq("username", username))
        .unique();
      if (!existing) {
        isUnique = true;
      } else {
        username = generateUsername(email);
      }
    }

    const now = Date.now();
    const userId = await ctx.db.insert("users", {
      clerkUserId: identity.subject,
      email,
      username,
      displayName: identity.name ?? username,
      bio: "",
      avatarUrl: identity.pictureUrl ?? undefined,
      theme: DEFAULT_THEME,
      socialLinks: [],
      isPublic: true,
      createdAt: now,
      updatedAt: now,
    });

    return await ctx.db.get(userId);
  },
});

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }

    return await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();
  },
});

export const getUserByUsername = query({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();
  },
});

export const updateProfile = mutation({
  args: {
    displayName: v.optional(v.string()),
    bio: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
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

    const updates: Record<string, unknown> = { updatedAt: Date.now() };
    if (args.displayName !== undefined) updates.displayName = args.displayName;
    if (args.bio !== undefined) {
      if (args.bio.length > 300) {
        throw new Error("Bio must be 300 characters or less");
      }
      updates.bio = args.bio;
    }
    if (args.avatarUrl !== undefined) updates.avatarUrl = args.avatarUrl;

    await ctx.db.patch(user._id, updates);
    return await ctx.db.get(user._id);
  },
});

export const updateUsername = mutation({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const username = args.username.toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (username.length < 3 || username.length > 30) {
      throw new Error("Username must be 3-30 characters");
    }

    const existing = await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", username))
      .unique();

    if (existing && existing.clerkUserId !== identity.subject) {
      throw new Error("Username already taken");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    await ctx.db.patch(user._id, { username, updatedAt: Date.now() });
    return await ctx.db.get(user._id);
  },
});

export const updateTheme = mutation({
  args: {
    theme: v.object({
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
    }),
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

    await ctx.db.patch(user._id, { theme: args.theme, updatedAt: Date.now() });
    return await ctx.db.get(user._id);
  },
});

export const updateSocialLinks = mutation({
  args: {
    socialLinks: v.array(
      v.object({
        type: v.union(
          v.literal("twitter"),
          v.literal("instagram"),
          v.literal("github"),
          v.literal("linkedin"),
          v.literal("website"),
          v.literal("youtube"),
          v.literal("tiktok")
        ),
        url: v.string(),
      })
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    if (args.socialLinks.length > 10) {
      throw new Error("Maximum 10 social links allowed");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    await ctx.db.patch(user._id, {
      socialLinks: args.socialLinks,
      updatedAt: Date.now(),
    });
    return await ctx.db.get(user._id);
  },
});

export const togglePublic = mutation({
  args: { isPublic: v.boolean() },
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

    await ctx.db.patch(user._id, {
      isPublic: args.isPublic,
      updatedAt: Date.now(),
    });
    return await ctx.db.get(user._id);
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }
    return await ctx.storage.generateUploadUrl();
  },
});

export const updateAvatar = mutation({
  args: { storageId: v.id("_storage") },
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

    // Delete old avatar if exists
    if (user.avatarStorageId) {
      await ctx.storage.delete(user.avatarStorageId);
    }

    // Get the URL for the new avatar
    const avatarUrl = await ctx.storage.getUrl(args.storageId);

    await ctx.db.patch(user._id, {
      avatarStorageId: args.storageId,
      avatarUrl: avatarUrl ?? undefined,
      updatedAt: Date.now(),
    });

    return await ctx.db.get(user._id);
  },
});

export const deleteAvatar = mutation({
  args: {},
  handler: async (ctx) => {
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

    if (user.avatarStorageId) {
      await ctx.storage.delete(user.avatarStorageId);
    }

    await ctx.db.patch(user._id, {
      avatarStorageId: undefined,
      avatarUrl: undefined,
      updatedAt: Date.now(),
    });

    return await ctx.db.get(user._id);
  },
});

export const updateAnnouncement = mutation({
  args: {
    text: v.string(),
    link: v.optional(v.string()),
    isActive: v.boolean(),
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

    if (args.text.length > 200) {
      throw new Error("Announcement must be 200 characters or less");
    }

    await ctx.db.patch(user._id, {
      announcement: {
        text: args.text,
        link: args.link,
        isActive: args.isActive,
      },
      updatedAt: Date.now(),
    });

    return await ctx.db.get(user._id);
  },
});

export const deleteAnnouncement = mutation({
  args: {},
  handler: async (ctx) => {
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

    await ctx.db.patch(user._id, {
      announcement: undefined,
      updatedAt: Date.now(),
    });

    return await ctx.db.get(user._id);
  },
});

export const updateEmailCapture = mutation({
  args: {
    enabled: v.boolean(),
    message: v.optional(v.string()),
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

    await ctx.db.patch(user._id, {
      emailCaptureEnabled: args.enabled,
      emailCaptureMessage: args.message || "Subscribe for updates!",
      updatedAt: Date.now(),
    });

    return await ctx.db.get(user._id);
  },
});

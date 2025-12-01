import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkUserId: v.string(),
    email: v.string(),
    username: v.string(),
    displayName: v.string(),
    bio: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    avatarStorageId: v.optional(v.id("_storage")),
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
    emailCaptureEnabled: v.optional(v.boolean()),
    emailCaptureMessage: v.optional(v.string()),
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
    isPublic: v.boolean(),
    announcement: v.optional(v.object({
      text: v.string(),
      link: v.optional(v.string()),
      isActive: v.boolean(),
    })),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_clerk_id", ["clerkUserId"])
    .index("by_username", ["username"]),

  links: defineTable({
    userId: v.id("users"),
    linkType: v.optional(v.union(
      v.literal("link"),
      v.literal("header"),
      v.literal("divider"),
      v.literal("text")
    )),
    title: v.string(),
    url: v.string(),
    icon: v.optional(v.string()),
    position: v.number(),
    isVisible: v.boolean(),
    isPrimary: v.boolean(),
    startsAt: v.optional(v.number()),
    endsAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  pages: defineTable({
    userId: v.id("users"),
    slug: v.string(),
    title: v.string(),
    bio: v.optional(v.string()),
    isDefault: v.boolean(),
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
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_slug", ["userId", "slug"]),

  pageLinks: defineTable({
    pageId: v.id("pages"),
    linkType: v.optional(v.union(
      v.literal("link"),
      v.literal("header"),
      v.literal("divider"),
      v.literal("text")
    )),
    title: v.string(),
    url: v.string(),
    icon: v.optional(v.string()),
    position: v.number(),
    isVisible: v.boolean(),
    isPrimary: v.boolean(),
    startsAt: v.optional(v.number()),
    endsAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_page", ["pageId"]),

  emailCaptures: defineTable({
    userId: v.id("users"),
    email: v.string(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_email", ["userId", "email"]),

  reactions: defineTable({
    userId: v.id("users"),
    type: v.union(v.literal("fire"), v.literal("heart"), v.literal("clap")),
    visitorId: v.string(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_visitor", ["visitorId"]),

  analyticsEvents: defineTable({
    userId: v.id("users"),
    pageId: v.optional(v.id("pages")),
    type: v.union(v.literal("view"), v.literal("click")),
    linkId: v.optional(v.id("links")),
    pageLinkId: v.optional(v.id("pageLinks")),
    timestamp: v.number(),
    date: v.string(),
    hour: v.number(),
    referrer: v.optional(v.string()),
    device: v.optional(v.union(v.literal("mobile"), v.literal("desktop"), v.literal("tablet"))),
    country: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_date", ["userId", "date"])
    .index("by_link", ["linkId"])
    .index("by_page", ["pageId"]),
});

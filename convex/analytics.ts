import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

function getDateString(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toISOString().split("T")[0];
}

function getHour(timestamp: number): number {
  return new Date(timestamp).getHours();
}

function getDaysAgo(days: number): number {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

function parseReferrer(referrer: string | undefined): string | undefined {
  if (!referrer) return undefined;
  try {
    const url = new URL(referrer);
    return url.hostname.replace("www.", "");
  } catch {
    return undefined;
  }
}

export const recordView = mutation({
  args: {
    username: v.string(),
    referrer: v.optional(v.string()),
    device: v.optional(v.union(v.literal("mobile"), v.literal("desktop"), v.literal("tablet"))),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();

    if (!user || !user.isPublic) {
      return null;
    }

    const now = Date.now();
    await ctx.db.insert("analyticsEvents", {
      userId: user._id,
      type: "view",
      timestamp: now,
      date: getDateString(now),
      hour: getHour(now),
      referrer: parseReferrer(args.referrer),
      device: args.device,
    });

    return { success: true };
  },
});

export const recordClick = mutation({
  args: {
    linkId: v.id("links"),
    referrer: v.optional(v.string()),
    device: v.optional(v.union(v.literal("mobile"), v.literal("desktop"), v.literal("tablet"))),
  },
  handler: async (ctx, args) => {
    const link = await ctx.db.get(args.linkId);
    if (!link) {
      return null;
    }

    const now = Date.now();
    await ctx.db.insert("analyticsEvents", {
      userId: link.userId,
      type: "click",
      linkId: args.linkId,
      timestamp: now,
      date: getDateString(now),
      hour: getHour(now),
      referrer: parseReferrer(args.referrer),
      device: args.device,
    });

    return { url: link.url };
  },
});

// Page-specific analytics
export const recordPageView = mutation({
  args: {
    username: v.string(),
    pageSlug: v.string(),
    referrer: v.optional(v.string()),
    device: v.optional(v.union(v.literal("mobile"), v.literal("desktop"), v.literal("tablet"))),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();

    if (!user || !user.isPublic) {
      return null;
    }

    const page = await ctx.db
      .query("pages")
      .withIndex("by_user_slug", (q) => 
        q.eq("userId", user._id).eq("slug", args.pageSlug)
      )
      .unique();

    if (!page) {
      return null;
    }

    const now = Date.now();
    await ctx.db.insert("analyticsEvents", {
      userId: user._id,
      pageId: page._id,
      type: "view",
      timestamp: now,
      date: getDateString(now),
      hour: getHour(now),
      referrer: parseReferrer(args.referrer),
      device: args.device,
    });

    return { success: true };
  },
});

export const recordPageLinkClick = mutation({
  args: {
    pageLinkId: v.id("pageLinks"),
    referrer: v.optional(v.string()),
    device: v.optional(v.union(v.literal("mobile"), v.literal("desktop"), v.literal("tablet"))),
  },
  handler: async (ctx, args) => {
    const link = await ctx.db.get(args.pageLinkId);
    if (!link) {
      return null;
    }

    const page = await ctx.db.get(link.pageId);
    if (!page) {
      return null;
    }

    const now = Date.now();
    await ctx.db.insert("analyticsEvents", {
      userId: page.userId,
      pageId: page._id,
      type: "click",
      pageLinkId: args.pageLinkId,
      timestamp: now,
      date: getDateString(now),
      hour: getHour(now),
      referrer: parseReferrer(args.referrer),
      device: args.device,
    });

    return { url: link.url };
  },
});

export const getAnalyticsSummary = query({
  args: { 
    range: v.optional(v.union(v.literal("7d"), v.literal("14d"), v.literal("30d"))),
    pageId: v.optional(v.id("pages")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    if (!user) {
      return null;
    }

    let allEvents = await ctx.db
      .query("analyticsEvents")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    // Filter by page if specified
    if (args.pageId) {
      allEvents = allEvents.filter((e) => e.pageId === args.pageId);
    }

    const now = Date.now();
    const range = args.range || "7d";
    const rangeDays = range === "7d" ? 7 : range === "14d" ? 14 : 30;
    const rangeStart = getDaysAgo(rangeDays);
    const previousRangeStart = getDaysAgo(rangeDays * 2);

    const views = allEvents.filter((e) => e.type === "view");
    const clicks = allEvents.filter((e) => e.type === "click");

    const viewsInRange = views.filter((e) => e.timestamp >= rangeStart).length;
    const viewsPrevRange = views.filter((e) => e.timestamp >= previousRangeStart && e.timestamp < rangeStart).length;
    const clicksInRange = clicks.filter((e) => e.timestamp >= rangeStart).length;
    const clicksPrevRange = clicks.filter((e) => e.timestamp >= previousRangeStart && e.timestamp < rangeStart).length;

    const viewsChange = viewsPrevRange === 0 ? 100 : Math.round(((viewsInRange - viewsPrevRange) / viewsPrevRange) * 100);
    const clicksChange = clicksPrevRange === 0 ? 100 : Math.round(((clicksInRange - clicksPrevRange) / clicksPrevRange) * 100);

    const ctr = viewsInRange === 0 ? 0 : Math.round((clicksInRange / viewsInRange) * 100);
    const prevCtr = viewsPrevRange === 0 ? 0 : Math.round((clicksPrevRange / viewsPrevRange) * 100);
    const ctrChange = prevCtr === 0 ? 100 : Math.round(((ctr - prevCtr) / prevCtr) * 100);

    const dailyData: { date: string; views: number; clicks: number }[] = [];
    for (let i = rangeDays - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = getDateString(date.getTime());
      dailyData.push({
        date: dateStr,
        views: 0,
        clicks: 0,
      });
    }

    for (const event of allEvents) {
      if (event.timestamp >= rangeStart) {
        const dayEntry = dailyData.find((d) => d.date === event.date);
        if (dayEntry) {
          if (event.type === "view") {
            dayEntry.views++;
          } else {
            dayEntry.clicks++;
          }
        }
      }
    }

    const hourlyData: number[] = Array(24).fill(0);
    for (const event of allEvents) {
      if (event.timestamp >= rangeStart && event.hour !== undefined) {
        hourlyData[event.hour]++;
      }
    }

    const referrers: Record<string, number> = {};
    const devices: Record<string, number> = { mobile: 0, desktop: 0, tablet: 0 };
    
    for (const event of allEvents) {
      if (event.timestamp >= rangeStart) {
        if (event.referrer) {
          referrers[event.referrer] = (referrers[event.referrer] || 0) + 1;
        }
        if (event.device) {
          devices[event.device]++;
        }
      }
    }

    const topReferrers = Object.entries(referrers)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([source, count]) => ({ source, count }));

    return {
      totalViews: views.length,
      totalClicks: clicks.length,
      viewsInRange,
      clicksInRange,
      viewsChange,
      clicksChange,
      ctr,
      ctrChange,
      dailyData,
      hourlyData,
      topReferrers,
      devices,
      range,
    };
  },
});

export const getLinkAnalytics = query({
  args: { range: v.optional(v.union(v.literal("7d"), v.literal("14d"), v.literal("30d"))) },
  handler: async (ctx, args) => {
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

    const links = await ctx.db
      .query("links")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    const range = args.range || "7d";
    const rangeDays = range === "7d" ? 7 : range === "14d" ? 14 : 30;
    const rangeStart = getDaysAgo(rangeDays);
    const previousRangeStart = getDaysAgo(rangeDays * 2);

    const clickEvents = await ctx.db
      .query("analyticsEvents")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    const clicksByLink: Record<string, { total: number; inRange: number; prevRange: number }> = {};

    for (const event of clickEvents) {
      if (event.type === "click" && event.linkId) {
        const linkIdStr = event.linkId.toString();
        if (!clicksByLink[linkIdStr]) {
          clicksByLink[linkIdStr] = { total: 0, inRange: 0, prevRange: 0 };
        }
        clicksByLink[linkIdStr].total++;
        if (event.timestamp >= rangeStart) {
          clicksByLink[linkIdStr].inRange++;
        } else if (event.timestamp >= previousRangeStart) {
          clicksByLink[linkIdStr].prevRange++;
        }
      }
    }

    const maxClicks = Math.max(...Object.values(clicksByLink).map((c) => c.inRange), 1);

    return links
      .sort((a, b) => {
        const aClicks = clicksByLink[a._id.toString()]?.inRange || 0;
        const bClicks = clicksByLink[b._id.toString()]?.inRange || 0;
        return bClicks - aClicks;
      })
      .map((link) => {
        const stats = clicksByLink[link._id.toString()] || { total: 0, inRange: 0, prevRange: 0 };
        const change = stats.prevRange === 0 ? 100 : Math.round(((stats.inRange - stats.prevRange) / stats.prevRange) * 100);
        return {
          ...link,
          clicks: stats.inRange,
          totalClicks: stats.total,
          change,
          percentage: Math.round((stats.inRange / maxClicks) * 100),
        };
      });
  },
});

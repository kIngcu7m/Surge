import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const submitDemoRequest = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    companyName: v.string(),
    workersCount: v.string(),
    message: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("demoRequests", {
      ...args,
      status: "new",
    });
    return id;
  },
});

export const subscribe = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    // Check if already subscribed
    const existing = await ctx.db
      .query("subscribers")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (existing) {
      return existing._id;
    }

    const id = await ctx.db.insert("subscribers", {
      email: args.email,
    });
    return id;
  },
});

import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,
  demoRequests: defineTable({
    name: v.string(),
    email: v.string(),
    companyName: v.string(),
    workersCount: v.string(),
    message: v.optional(v.string()),
    status: v.string(),
  }).index("by_status", ["status"]),

  subscribers: defineTable({
    email: v.string(),
  }).index("by_email", ["email"]),
});

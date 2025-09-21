import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  // User profiles extending auth
  profiles: defineTable({
    userId: v.id("users"),
    userType: v.union(v.literal("farmer"), v.literal("buyer")),
    name: v.string(),
    phone: v.optional(v.string()),
    address: v.string(),
    city: v.string(),
    state: v.string(),
    pincode: v.string(),
    // Farmer specific fields
    farmSize: v.optional(v.number()), // in acres
    farmingExperience: v.optional(v.number()), // in years
    // Buyer specific fields
    businessName: v.optional(v.string()),
    businessType: v.optional(v.string()),
  }).index("by_user_id", ["userId"])
    .index("by_user_type", ["userType"]),

  // Product categories
  categories: defineTable({
    name: v.string(),
    description: v.string(),
    imageId: v.optional(v.id("_storage")),
  }),

  // Products listed by farmers
  products: defineTable({
    farmerId: v.id("users"),
    categoryId: v.id("categories"),
    name: v.string(),
    description: v.string(),
    pricePerUnit: v.number(),
    unit: v.string(), // kg, quintal, ton, piece, etc.
    availableQuantity: v.number(),
    harvestDate: v.optional(v.number()),
    expiryDate: v.optional(v.number()),
    isOrganic: v.boolean(),
    location: v.string(),
    imageIds: v.array(v.id("_storage")),
    status: v.union(v.literal("available"), v.literal("sold"), v.literal("expired")),
  }).index("by_farmer", ["farmerId"])
    .index("by_category", ["categoryId"])
    .index("by_status", ["status"])
    .searchIndex("search_products", {
      searchField: "name",
      filterFields: ["categoryId", "status", "isOrganic"]
    }),

  // Orders placed by buyers
  orders: defineTable({
    buyerId: v.id("users"),
    farmerId: v.id("users"),
    productId: v.id("products"),
    quantity: v.number(),
    pricePerUnit: v.number(),
    totalAmount: v.number(),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("shipped"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
    orderDate: v.number(),
    deliveryDate: v.optional(v.number()),
    deliveryAddress: v.string(),
    notes: v.optional(v.string()),
  }).index("by_buyer", ["buyerId"])
    .index("by_farmer", ["farmerId"])
    .index("by_product", ["productId"])
    .index("by_status", ["status"]),

  // Messages between farmers and buyers
  messages: defineTable({
    senderId: v.id("users"),
    receiverId: v.id("users"),
    orderId: v.optional(v.id("orders")),
    content: v.string(),
    isRead: v.boolean(),
  }).index("by_conversation", ["senderId", "receiverId"])
    .index("by_receiver", ["receiverId"]),

  // Market trends and price history
  priceHistory: defineTable({
    productName: v.string(),
    categoryId: v.id("categories"),
    averagePrice: v.number(),
    location: v.string(),
    date: v.number(),
  }).index("by_category_date", ["categoryId", "date"])
    .index("by_location_date", ["location", "date"]),

  // Reviews and ratings
  reviews: defineTable({
    orderId: v.id("orders"),
    reviewerId: v.id("users"),
    revieweeId: v.id("users"),
    rating: v.number(), // 1-5
    comment: v.string(),
    reviewType: v.union(v.literal("farmer_review"), v.literal("buyer_review")),
  }).index("by_reviewee", ["revieweeId"])
    .index("by_order", ["orderId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});

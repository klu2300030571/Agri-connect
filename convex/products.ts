import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const listProducts = query({
  args: {
    categoryId: v.optional(v.id("categories")),
    searchTerm: v.optional(v.string()),
    isOrganic: v.optional(v.boolean()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let products;

    if (args.searchTerm) {
      products = await ctx.db
        .query("products")
        .withSearchIndex("search_products", (q) => {
          let searchQuery = q.search("name", args.searchTerm!);
          if (args.categoryId) {
            searchQuery = searchQuery.eq("categoryId", args.categoryId);
          }
          if (args.isOrganic !== undefined) {
            searchQuery = searchQuery.eq("isOrganic", args.isOrganic);
          }
          return searchQuery.eq("status", "available");
        })
        .take(args.limit || 50);
    } else {
      products = await ctx.db
        .query("products")
        .withIndex("by_status", (q) => q.eq("status", "available"))
        .take(args.limit || 50);
    }

    return Promise.all(
      products.map(async (product) => {
        const farmer = await ctx.db.get(product.farmerId);
        const category = await ctx.db.get(product.categoryId);
        const imageUrls = await Promise.all(
          product.imageIds.map(id => ctx.storage.getUrl(id))
        );

        return {
          ...product,
          farmerName: farmer?.name || "Unknown Farmer",
          categoryName: category?.name || "Unknown Category",
          imageUrls: imageUrls.filter(Boolean),
        };
      })
    );
  },
});

export const getProduct = query({
  args: { productId: v.id("products") },
  handler: async (ctx, args) => {
    const product = await ctx.db.get(args.productId);
    if (!product) return null;

    const farmer = await ctx.db.get(product.farmerId);
    const category = await ctx.db.get(product.categoryId);
    const imageUrls = await Promise.all(
      product.imageIds.map(id => ctx.storage.getUrl(id))
    );

    return {
      ...product,
      farmerName: farmer?.name || "Unknown Farmer",
      categoryName: category?.name || "Unknown Category",
      imageUrls: imageUrls.filter(Boolean),
    };
  },
});

export const getFarmerProducts = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const products = await ctx.db
      .query("products")
      .withIndex("by_farmer", (q) => q.eq("farmerId", userId))
      .collect();

    return Promise.all(
      products.map(async (product) => {
        const category = await ctx.db.get(product.categoryId);
        const imageUrls = await Promise.all(
          product.imageIds.map(id => ctx.storage.getUrl(id))
        );

        return {
          ...product,
          categoryName: category?.name || "Unknown Category",
          imageUrls: imageUrls.filter(Boolean),
        };
      })
    );
  },
});

export const createProduct = mutation({
  args: {
    categoryId: v.id("categories"),
    name: v.string(),
    description: v.string(),
    pricePerUnit: v.number(),
    unit: v.string(),
    availableQuantity: v.number(),
    harvestDate: v.optional(v.number()),
    expiryDate: v.optional(v.number()),
    isOrganic: v.boolean(),
    location: v.string(),
    imageIds: v.array(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    return await ctx.db.insert("products", {
      farmerId: userId,
      status: "available",
      ...args,
    });
  },
});

export const updateProduct = mutation({
  args: {
    productId: v.id("products"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    pricePerUnit: v.optional(v.number()),
    availableQuantity: v.optional(v.number()),
    status: v.optional(v.union(v.literal("available"), v.literal("sold"), v.literal("expired"))),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const { productId, ...updates } = args;
    const product = await ctx.db.get(productId);
    
    if (!product || product.farmerId !== userId) {
      throw new Error("Product not found or unauthorized");
    }

    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    );

    return await ctx.db.patch(productId, filteredUpdates);
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

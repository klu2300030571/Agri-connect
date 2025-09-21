import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const listCategories = query({
  args: {},
  handler: async (ctx) => {
    const categories = await ctx.db.query("categories").collect();
    
    return Promise.all(
      categories.map(async (category) => ({
        ...category,
        imageUrl: category.imageId ? await ctx.storage.getUrl(category.imageId) : null,
      }))
    );
  },
});

export const createCategory = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    imageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("categories", args);
  },
});

// Initialize default categories
export const initializeCategories = mutation({
  args: {},
  handler: async (ctx) => {
    const existingCategories = await ctx.db.query("categories").collect();
    if (existingCategories.length > 0) return;

    const defaultCategories = [
      { name: "Grains & Cereals", description: "Rice, wheat, corn, barley, oats" },
      { name: "Vegetables", description: "Fresh vegetables and leafy greens" },
      { name: "Fruits", description: "Fresh seasonal fruits" },
      { name: "Pulses & Legumes", description: "Lentils, beans, chickpeas" },
      { name: "Spices & Herbs", description: "Fresh and dried spices" },
      { name: "Dairy Products", description: "Milk, cheese, butter" },
      { name: "Organic Products", description: "Certified organic produce" },
      { name: "Seeds & Nuts", description: "Various seeds and nuts" },
    ];

    for (const category of defaultCategories) {
      await ctx.db.insert("categories", category);
    }
  },
});

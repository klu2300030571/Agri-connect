import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const createOrder = mutation({
  args: {
    productId: v.id("products"),
    quantity: v.number(),
    deliveryAddress: v.string(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const product = await ctx.db.get(args.productId);
    if (!product) throw new Error("Product not found");

    if (product.availableQuantity < args.quantity) {
      throw new Error("Insufficient quantity available");
    }

    const totalAmount = product.pricePerUnit * args.quantity;

    const orderId = await ctx.db.insert("orders", {
      buyerId: userId,
      farmerId: product.farmerId,
      productId: args.productId,
      quantity: args.quantity,
      pricePerUnit: product.pricePerUnit,
      totalAmount,
      status: "pending",
      orderDate: Date.now(),
      deliveryAddress: args.deliveryAddress,
      notes: args.notes,
    });

    // Update product quantity
    await ctx.db.patch(args.productId, {
      availableQuantity: product.availableQuantity - args.quantity,
    });

    return orderId;
  },
});

export const getBuyerOrders = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const orders = await ctx.db
      .query("orders")
      .withIndex("by_buyer", (q) => q.eq("buyerId", userId))
      .order("desc")
      .collect();

    return Promise.all(
      orders.map(async (order) => {
        const product = await ctx.db.get(order.productId);
        const farmer = await ctx.db.get(order.farmerId);

        return {
          ...order,
          productName: product?.name || "Unknown Product",
          farmerName: farmer?.name || "Unknown Farmer",
        };
      })
    );
  },
});

export const getFarmerOrders = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const orders = await ctx.db
      .query("orders")
      .withIndex("by_farmer", (q) => q.eq("farmerId", userId))
      .order("desc")
      .collect();

    return Promise.all(
      orders.map(async (order) => {
        const product = await ctx.db.get(order.productId);
        const buyer = await ctx.db.get(order.buyerId);

        return {
          ...order,
          productName: product?.name || "Unknown Product",
          buyerName: buyer?.name || "Unknown Buyer",
        };
      })
    );
  },
});

export const updateOrderStatus = mutation({
  args: {
    orderId: v.id("orders"),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("shipped"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const order = await ctx.db.get(args.orderId);
    if (!order) throw new Error("Order not found");

    // Only farmer can update order status (except cancellation by buyer)
    if (order.farmerId !== userId && !(args.status === "cancelled" && order.buyerId === userId)) {
      throw new Error("Unauthorized to update order status");
    }

    return await ctx.db.patch(args.orderId, {
      status: args.status,
      ...(args.status === "delivered" && { deliveryDate: Date.now() }),
    });
  },
});

export const getOrderStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) return null;

    if (profile.userType === "farmer") {
      const orders = await ctx.db
        .query("orders")
        .withIndex("by_farmer", (q) => q.eq("farmerId", userId))
        .collect();

      const totalOrders = orders.length;
      const totalRevenue = orders
        .filter(o => o.status === "delivered")
        .reduce((sum, o) => sum + o.totalAmount, 0);
      const pendingOrders = orders.filter(o => o.status === "pending").length;

      return { totalOrders, totalRevenue, pendingOrders };
    } else {
      const orders = await ctx.db
        .query("orders")
        .withIndex("by_buyer", (q) => q.eq("buyerId", userId))
        .collect();

      const totalOrders = orders.length;
      const totalSpent = orders
        .filter(o => o.status === "delivered")
        .reduce((sum, o) => sum + o.totalAmount, 0);
      const activeOrders = orders.filter(o => 
        ["pending", "confirmed", "shipped"].includes(o.status)
      ).length;

      return { totalOrders, totalSpent, activeOrders };
    }
  },
});

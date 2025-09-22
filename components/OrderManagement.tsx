import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface OrderManagementProps {
  userType: "farmer" | "buyer";
}

export function OrderManagement({ userType }: OrderManagementProps) {
  const orders = useQuery(
    userType === "farmer" ? api.orders.getFarmerOrders : api.orders.getBuyerOrders
  ) || [];
  
  const updateOrderStatus = useMutation(api.orders.updateOrderStatus);

  const handleStatusUpdate = async (orderId: string, status: string) => {
    try {
      await updateOrderStatus({ orderId: orderId as any, status: status as any });
      toast.success("Order status updated");
    } catch (error) {
      toast.error("Failed to update order status");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "confirmed": return "bg-blue-100 text-blue-800";
      case "shipped": return "bg-purple-100 text-purple-800";
      case "delivered": return "bg-green-100 text-green-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📦</div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">No Orders Yet</h3>
        <p className="text-gray-600">
          {userType === "farmer" 
            ? "Orders from buyers will appear here." 
            : "Your orders will appear here once you make a purchase."
          }
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800">
        {userType === "farmer" ? "Customer Orders" : "My Orders"} ({orders.length})
      </h3>
      
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="bg-white border rounded-lg p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="font-semibold text-lg text-gray-800">
                  {userType === "farmer" ? (order as any).buyerName : order.productName}
                </h4>
                <p className="text-gray-600">
                  {userType === "farmer" ? order.productName : `From: ${(order as any).farmerName}`}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <span className="text-sm text-gray-600">Quantity:</span>
                <p className="font-semibold">{order.quantity} units</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Price per Unit:</span>
                <p className="font-semibold">₹{order.pricePerUnit}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Total Amount:</span>
                <p className="font-semibold text-green-600">₹{order.totalAmount.toLocaleString()}</p>
              </div>
            </div>
            
            <div className="mb-4">
              <span className="text-sm text-gray-600">Delivery Address:</span>
              <p className="text-gray-800">{order.deliveryAddress}</p>
            </div>
            
            {order.notes && (
              <div className="mb-4">
                <span className="text-sm text-gray-600">Notes:</span>
                <p className="text-gray-800">{order.notes}</p>
              </div>
            )}
            
            <div className="flex justify-between items-center text-sm text-gray-600">
              <span>Order Date: {new Date(order.orderDate).toLocaleDateString()}</span>
              {order.deliveryDate && (
                <span>Delivered: {new Date(order.deliveryDate).toLocaleDateString()}</span>
              )}
            </div>
            
            {/* Status Update Controls */}
            {userType === "farmer" && order.status !== "delivered" && order.status !== "cancelled" && (
              <div className="mt-4 pt-4 border-t">
                <div className="flex gap-2">
                  {order.status === "pending" && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate(order._id, "confirmed")}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                      >
                        Confirm Order
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(order._id, "cancelled")}
                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  {order.status === "confirmed" && (
                    <button
                      onClick={() => handleStatusUpdate(order._id, "shipped")}
                      className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
                    >
                      Mark as Shipped
                    </button>
                  )}
                  {order.status === "shipped" && (
                    <button
                      onClick={() => handleStatusUpdate(order._id, "delivered")}
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                    >
                      Mark as Delivered
                    </button>
                  )}
                </div>
              </div>
            )}
            
            {userType === "buyer" && order.status === "pending" && (
              <div className="mt-4 pt-4 border-t">
                <button
                  onClick={() => handleStatusUpdate(order._id, "cancelled")}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                >
                  Cancel Order
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

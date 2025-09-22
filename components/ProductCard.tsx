import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface Product {
  _id: string;
  name: string;
  description: string;
  pricePerUnit: number;
  unit: string;
  availableQuantity: number;
  isOrganic: boolean;
  location: string;
  farmerName: string;
  categoryName: string;
  imageUrls: (string | null)[];
  harvestDate?: number;
}

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");

  const createOrder = useMutation(api.orders.createOrder);

  const handleOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!deliveryAddress.trim()) {
      toast.error("Please enter delivery address");
      return;
    }

    try {
      await createOrder({
        productId: product._id as any,
        quantity,
        deliveryAddress,
        notes: notes || undefined,
      });
      
      toast.success("Order placed successfully!");
      setShowOrderForm(false);
      setQuantity(1);
      setDeliveryAddress("");
      setNotes("");
    } catch (error) {
      toast.error("Failed to place order");
      console.error(error);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {/* Product Image */}
      <div className="h-48 bg-gray-200 relative">
        {product.imageUrls[0] ? (
          <img
            src={product.imageUrls[0]}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <div className="text-6xl">🌾</div>
          </div>
        )}
        {product.isOrganic && (
          <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
            Organic
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-800">{product.name}</h3>
          <span className="text-sm text-gray-500">{product.categoryName}</span>
        </div>
        
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
        
        <div className="space-y-2 mb-4">
          <div className="flex justify-between">
            <span className="text-2xl font-bold text-green-600">
              ₹{product.pricePerUnit}
            </span>
            <span className="text-sm text-gray-500">per {product.unit}</span>
          </div>
          
          <div className="flex justify-between text-sm text-gray-600">
            <span>Available: {product.availableQuantity} {product.unit}</span>
            <span>📍 {product.location}</span>
          </div>
          
          <div className="text-sm text-gray-600">
            <span>👨‍🌾 {product.farmerName}</span>
          </div>
          
          {product.harvestDate && (
            <div className="text-sm text-gray-600">
              Harvested: {new Date(product.harvestDate).toLocaleDateString()}
            </div>
          )}
        </div>

        {!showOrderForm ? (
          <button
            onClick={() => setShowOrderForm(true)}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
          >
            Order Now
          </button>
        ) : (
          <form onSubmit={handleOrder} className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quantity ({product.unit})
              </label>
              <input
                type="number"
                min="1"
                max={product.availableQuantity}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Delivery Address
              </label>
              <textarea
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={2}
                placeholder="Enter your delivery address"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={2}
                placeholder="Any special requirements"
              />
            </div>
            
            <div className="text-sm font-semibold text-gray-800">
              Total: ₹{(product.pricePerUnit * quantity).toLocaleString()}
            </div>
            
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowOrderForm(false)}
                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
              >
                Place Order
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

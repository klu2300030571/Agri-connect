import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function ProductList() {
  const products = useQuery(api.products.getFarmerProducts) || [];
  const updateProduct = useMutation(api.products.updateProduct);

  const handleStatusChange = async (productId: string, status: "available" | "sold" | "expired") => {
    try {
      await updateProduct({ productId: productId as any, status });
      toast.success("Product status updated");
    } catch (error) {
      toast.error("Failed to update product status");
    }
  };

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📦</div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">No Products Yet</h3>
        <p className="text-gray-600">Start by adding your first product to the marketplace.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800">My Products ({products.length})</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <div key={product._id} className="bg-gray-50 rounded-lg p-4 border">
            {/* Product Image */}
            <div className="h-32 bg-gray-200 rounded-md mb-3 relative">
              {product.imageUrls[0] ? (
                <img
                  src={product.imageUrls[0]}
                  alt={product.name}
                  className="w-full h-full object-cover rounded-md"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  <div className="text-4xl">🌾</div>
                </div>
              )}
              {product.isOrganic && (
                <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
                  Organic
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-start">
                <h4 className="font-semibold text-gray-800">{product.name}</h4>
                <span className="text-xs text-gray-500">{product.categoryName}</span>
              </div>
              
              <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>
              
              <div className="flex justify-between text-sm">
                <span className="font-semibold text-green-600">₹{product.pricePerUnit}/{product.unit}</span>
                <span className="text-gray-600">{product.availableQuantity} {product.unit} left</span>
              </div>
              
              <div className="flex justify-between items-center">
                <select
                  value={product.status}
                  onChange={(e) => handleStatusChange(product._id, e.target.value as any)}
                  className={`px-2 py-1 rounded text-xs font-semibold ${
                    product.status === "available"
                      ? "bg-green-100 text-green-800"
                      : product.status === "sold"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  <option value="available">Available</option>
                  <option value="sold">Sold</option>
                  <option value="expired">Expired</option>
                </select>
                
                <span className="text-xs text-gray-500">
                  {new Date(product._creationTime).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

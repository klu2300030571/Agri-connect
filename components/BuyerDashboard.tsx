import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Marketplace } from "./Marketplace";
import { OrderManagement } from "./OrderManagement";

export function BuyerDashboard() {
  const [activeTab, setActiveTab] = useState("marketplace");
  const stats = useQuery(api.orders.getOrderStats);

  const tabs = [
    { id: "marketplace", label: "Marketplace", icon: "🛒" },
    { id: "orders", label: "My Orders", icon: "📦" },
    { id: "favorites", label: "Favorites", icon: "❤️" },
  ];

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Buyer Dashboard</h1>
        <p className="text-gray-600">Discover fresh products directly from farmers</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
              </div>
              <div className="text-3xl">📦</div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Spent</p>
                <p className="text-2xl font-bold text-blue-600">₹{stats.totalSpent?.toLocaleString() || 0}</p>
              </div>
              <div className="text-3xl">💳</div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Orders</p>
                <p className="text-2xl font-bold text-orange-600">{stats.activeOrders}</p>
              </div>
              <div className="text-3xl">🚚</div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow-md mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === "marketplace" && <Marketplace />}
          {activeTab === "orders" && <OrderManagement userType="buyer" />}
          {activeTab === "favorites" && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">❤️</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Favorites Coming Soon</h3>
              <p className="text-gray-600">Save your favorite products and farmers here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

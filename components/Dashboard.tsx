import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { FarmerDashboard } from "./FarmerDashboard";
import { BuyerDashboard } from "./BuyerDashboard";

export function Dashboard() {
  const profile = useQuery(api.profiles.getCurrentProfile);

  if (!profile) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return profile.userType === "farmer" ? <FarmerDashboard /> : <BuyerDashboard />;
}

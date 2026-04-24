import { useAuth } from "@/lib/contexts/AuthContext";

export function usePermission() {
  const { user } = useAuth();

  const isAdmin = user?.role === "ADMIN";
  const isSeller = user?.role === "SELLER" || isAdmin;
  const isCustomer = user?.role === "CUSTOMER";

  return { isAdmin, isSeller, isCustomer };
}

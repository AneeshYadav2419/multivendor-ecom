import { useQuery } from "@tanstack/react-query";
import {
  getAdminProducts,
  getPendingProducts,
  getAdminProductById,
} from "@/lib/api/products.api";
import { ProductQueryParams } from "@/features/products/types";

export const useAdminProducts = (params?: ProductQueryParams) => {
  const productsQuery = useQuery({
    queryKey: ["admin", "products", params],
    queryFn: () => getAdminProducts(params),
  });

  const pendingProductsQuery = useQuery({
    queryKey: ["admin", "products", "pending"],
    queryFn: getPendingProducts,
  });

  return {
    productsData: productsQuery.data,
    pendingProductsData: pendingProductsQuery.data,
    isLoadingProducts: productsQuery.isLoading,
    isLoadingPending: pendingProductsQuery.isLoading,
  };
};

export const useAdminProduct = (id: string) => {
  return useQuery({
    queryKey: ["admin", "product", id],
    queryFn: () => getAdminProductById(id),
    enabled: !!id,
  });
};

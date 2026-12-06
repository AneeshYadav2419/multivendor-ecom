"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchOrders, OrderQueryParams } from "@/lib/api/order";
import { Order } from "@/types/order";

export const useOrders = (params?: OrderQueryParams) => {
  const [page, setPage] = useState(params?.page || 1);
  const limit = params?.limit || 10;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin", "orders", params?.search, params?.status, page, limit],
    queryFn: async () => {
      const res = await fetchOrders({
        search: params?.search,
        status: params?.status,
        page,
        limit,
      });
      return (Array.isArray(res?.data) ? res.data : []) as Order[];
    },
  });

  return {
    orders: data ?? [],
    loading: isLoading,
    error: error instanceof Error ? error.message : error ? "Failed to fetch orders" : null,
    page,
    limit,
    nextPage: () => setPage((p) => p + 1),
    prevPage: () => setPage((p) => Math.max(1, p - 1)),
    refetch,
  };
};

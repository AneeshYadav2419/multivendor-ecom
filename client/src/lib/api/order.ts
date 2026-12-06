import { api } from "@/lib/api/axios";

export interface OrderQueryParams {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export const fetchOrders = async (params?: OrderQueryParams) => {
  const res = await api.get("/admin/orders", { params });
  return res.data;
};

export const fetchOrderById = async (id: string) => {
  const res = await api.get(`/admin/orders/${id}`);
  return res.data;
};

export const updateOrder = async (
  id: string,
  data: {
    fulfillmentStatus?: string;
    paymentStatus?: string;
    trackingId?: string;
  }
) => {
  const res = await api.patch(`/admin/orders/${id}`, data);
  return res.data;
};

export const cancelOrder = async (id: string) => {
  const res = await api.patch(`/admin/orders/${id}`, {
    fulfillmentStatus: "CANCELLED",
  });
  return res.data;
};

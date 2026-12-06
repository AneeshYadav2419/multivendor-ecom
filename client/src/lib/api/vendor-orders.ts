import { api } from "@/lib/api/axios";
import { Order } from "@/types/order";

export interface VendorOrdersResponse {
  success: boolean;
  results: number;
  data: Order[];
}

export interface VendorOrderItem {
  name: string;
  image?: string;
  quantity: number;
  price: number;
}

export interface VendorShippingAddress {
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode?: string;
  pincode?: string;
  country: string;
}

export interface VendorOrderDetailResponse {
  success: boolean;
  data: Order & {
    orderItems: VendorOrderItem[];
    shippingAddress?: VendorShippingAddress;
    billingAddress?: VendorShippingAddress;
  };
}

export interface VendorOrderUpdateResponse {
  success: boolean;
  message: string;
  data: Order;
}

export const getVendorOrders = async (): Promise<VendorOrdersResponse> => {
  const response = await api.get<VendorOrdersResponse>("/vendors/orders");
  return response.data;
};

export const getVendorOrderById = async (
  id: string
): Promise<VendorOrderDetailResponse> => {
  const response = await api.get<VendorOrderDetailResponse>(
    `/vendors/orders/${id}`
  );
  return response.data;
};

export const updateVendorOrderStatus = async (
  id: string,
  data: { fulfillmentStatus: string }
): Promise<VendorOrderUpdateResponse> => {
  const response = await api.patch<VendorOrderUpdateResponse>(
    `/vendors/orders/${id}/status`,
    data
  );
  return response.data;
};

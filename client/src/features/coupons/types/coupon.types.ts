export interface Coupon {
  id: string;
  code: string;
  description?: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minOrderAmount?: number;
  usageLimit?: number;
  usedCount: number;
  isActive: boolean;
  expiresAt?: string | null;
  createdAt: string;
}

export interface CreateCouponPayload {
  code: string;
  description?: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minOrderAmount?: number;
  usageLimit?: number;
  startsAt?: string | null;
  expiresAt?: string | null;
}

export interface UpdateCouponPayload {
  code?: string;
  description?: string;
  discountType?: "PERCENTAGE" | "FIXED";
  discountValue?: number;
  minOrderAmount?: number;
  usageLimit?: number;
  isActive?: boolean;
  startsAt?: string | null;
  expiresAt?: string | null;
}

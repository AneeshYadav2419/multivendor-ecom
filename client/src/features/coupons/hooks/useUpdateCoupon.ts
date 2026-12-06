import { useMutation, useQueryClient } from "@tanstack/react-query";
import { couponsApi } from "../api/coupons.api";
import { UpdateCouponPayload } from "../types/coupon.types";

export const useUpdateCoupon = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCouponPayload }) =>
      couponsApi.updateCoupon(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
    },
  });
};

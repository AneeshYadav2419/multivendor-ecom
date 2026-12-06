import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { approveProduct, rejectProduct } from "@/lib/api/products.api";
import { getApiErrorMessage } from "@/lib/api/get-api-error";

export const useAdminProductActions = () => {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "products", "pending"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
  };

  const approveMutation = useMutation({
    mutationFn: (id: string) => approveProduct(id),
    onSuccess: () => {
      toast.success("Product approved");
      invalidate();
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, "Approval failed"));
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => rejectProduct(id),
    onSuccess: () => {
      toast.success("Product rejected");
      invalidate();
    },
    onError: (err: unknown) => {
      toast.error(getApiErrorMessage(err, "Rejection failed"));
    },
  });

  return {
    approveProduct: approveMutation.mutateAsync,
    rejectProduct: rejectMutation.mutateAsync,
    isApproving: approveMutation.isPending,
    isRejecting: rejectMutation.isPending,
  };
};

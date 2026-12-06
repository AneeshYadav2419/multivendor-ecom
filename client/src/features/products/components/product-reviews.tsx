"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Trash2, Loader2, MessageSquarePlus } from "lucide-react";
import { toast } from "sonner";

import { useAuthStore } from "@/store/useAuthStore";
import {
  getProductReviews,
  createReview,
  deleteReview,
  Review,
} from "@/lib/api/review.api";
import { getApiErrorMessage } from "@/lib/api/get-api-error";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useHasMounted } from "@/hooks/use-has-mounted";

const StarRating: React.FC<{
  rating: number;
  size?: "sm" | "md";
  interactive?: boolean;
  onRate?: (rating: number) => void;
}> = ({ rating, size = "md", interactive = false, onRate }) => {
  const [hovered, setHovered] = useState(0);
  const iconClass = size === "sm" ? "h-3.5 w-3.5" : "h-5 w-5";
  const active = hovered || rating;

  if (!interactive) {
    return (
      <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${iconClass} ${
              star <= active ? "fill-amber-400 text-amber-400" : "text-slate-700"
            }`}
            aria-hidden="true"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Select rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={rating === star}
          aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
          onClick={() => onRate?.(star)}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <Star
            className={`${iconClass} transition-colors ${
              star <= active ? "fill-amber-400 text-amber-400" : "text-slate-600"
            }`}
            aria-hidden="true"
          />
        </button>
      ))}
    </div>
  );
};

const ReviewForm: React.FC<{ productId: string; onSuccess: () => void }> = ({
  productId,
  onSuccess,
}) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: () => createReview(productId, { rating, comment }),
    onSuccess: () => {
      toast.success("Review submitted!");
      queryClient.invalidateQueries({ queryKey: ["reviews", productId] });
      setRating(0);
      setComment("");
      setIsOpen(false);
      onSuccess();
    },
    onError: (err: unknown) => {
      toast.error(
        getApiErrorMessage(err, "Couldn't submit review. Please try again.")
      );
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error("Please select a star rating");
      return;
    }
    mutate();
  };

  if (!isOpen) {
    return (
      <Button
        type="button"
        variant="outline"
        onClick={() => setIsOpen(true)}
        className="mt-6 border-indigo-500/30 bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20 hover:text-white"
      >
        <MessageSquarePlus className="mr-2 h-4 w-4" aria-hidden="true" />
        Write a review
      </Button>
    );
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="mt-6 rounded-2xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl"
    >
      <h3 className="mb-4 text-base font-semibold text-white">Your review</h3>

      <div className="mb-4">
        <p className="mb-2 text-sm text-slate-300">
          Rating <span className="text-rose-400">*</span>
        </p>
        <StarRating rating={rating} size="md" interactive onRate={setRating} />
      </div>

      <div className="mb-4">
        <label htmlFor="review-comment" className="mb-2 block text-sm text-slate-300">
          Comment <span className="text-slate-500">(optional)</span>
        </label>
        <textarea
          id="review-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          maxLength={1000}
          placeholder="Share your experience with this product…"
          className="w-full resize-none rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
        />
        <p className="mt-1 text-right text-xs text-slate-500">
          {comment.length}/1000
        </p>
      </div>

      <div className="flex gap-3">
        <Button
          type="submit"
          isLoading={isPending}
          loadingText="Submitting…"
          className="bg-indigo-600 text-white hover:bg-indigo-500"
        >
          Submit review
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => setIsOpen(false)}
          className="border-slate-700 bg-slate-900/60 text-slate-300 hover:bg-slate-800"
        >
          Cancel
        </Button>
      </div>
    </motion.form>
  );
};

const ReviewCard: React.FC<{
  review: Review;
  currentUserId?: string;
  onRequestDelete: (reviewId: string) => void;
  isDeleting: boolean;
}> = ({ review, currentUserId, onRequestDelete, isDeleting }) => {
  const formattedDate = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(review.createdAt));

  const reviewerInitial =
    review.user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-semibold text-white">
            {reviewerInitial}
          </div>
          <div>
            <p className="font-medium text-white">{review.user?.name || "Customer"}</p>
            <p className="text-xs text-slate-500">{formattedDate}</p>
          </div>
        </div>

        {currentUserId === review.user?.id && (
          <button
            type="button"
            aria-label="Delete your review"
            onClick={() => onRequestDelete(review.id)}
            disabled={isDeleting}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-50"
          >
            {isDeleting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      <div className="mt-3">
        <StarRating rating={review.rating} size="sm" />
      </div>

      {review.comment && (
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
          {review.comment}
        </p>
      )}
    </motion.article>
  );
};

interface ProductReviewsProps {
  productId: string;
  productName: string;
}

export const ProductReviews: React.FC<ProductReviewsProps> = ({
  productId,
  productName,
}) => {
  const mounted = useHasMounted();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const isLoggedIn = mounted && Boolean(user && accessToken);

  const [reviewToDelete, setReviewToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["reviews", productId],
    queryFn: () => getProductReviews(productId),
    enabled: Boolean(productId),
  });

  const reviews = data?.reviews ?? [];
  const average = data?.average ?? 0;
  const total = data?.total ?? 0;

  const confirmDelete = async () => {
    if (!reviewToDelete) return;
    setIsDeleting(true);
    try {
      await deleteReview(reviewToDelete);
      toast.success("Review deleted");
      queryClient.invalidateQueries({ queryKey: ["reviews", productId] });
      setReviewToDelete(null);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Couldn't delete review"));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section id="reviews" className="scroll-mt-24 pt-6">
      <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Customer reviews
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Verified feedback on {productName}
          </p>
        </div>

        {total > 0 && (
          <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-slate-900/50 px-5 py-3.5">
            <span className="text-3xl font-bold tracking-tight text-white">
              {average.toFixed(1)}
            </span>
            <div>
              <StarRating rating={Math.round(average)} size="sm" />
              <p className="mt-1 text-xs text-slate-400">
                {total} review{total !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        )}
      </div>

      {isLoggedIn ? (
        <ReviewForm productId={productId} onSuccess={() => {}} />
      ) : (
        <p className="text-sm text-slate-400">
          <Link
            href={`/login?redirect=/products/${productId}`}
            className="font-medium text-indigo-400 hover:underline"
          >
            Sign in
          </Link>{" "}
          to share a review.
        </p>
      )}

      {isLoading ? (
        <div className="mt-8 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-800/50" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900/30 px-6 py-12 text-center">
          <p className="text-slate-400">
            No reviews yet. Be the first to share your thoughts.
          </p>
        </div>
      ) : (
        <div className="mt-8 divide-y divide-white/10 rounded-2xl border border-white/10 bg-slate-900/30">
          <AnimatePresence>
            {reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                currentUserId={user?.id}
                onRequestDelete={(id) => setReviewToDelete(id)}
                isDeleting={isDeleting && reviewToDelete === review.id}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      <Separator className="mt-10 bg-white/10" />

      <ConfirmDialog
        open={Boolean(reviewToDelete)}
        onOpenChange={(open) => !open && setReviewToDelete(null)}
        title="Delete review?"
        description="Are you sure you want to permanently remove your review?"
        confirmLabel="Delete"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
      />
    </section>
  );
};

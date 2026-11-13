import { useState } from "react";
import { StarIcon } from "@heroicons/react/20/solid";
import { toast } from "react-toastify";
import { saveProductReview } from "../utils/review";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

// Inline review box shown under a purchased item on the orders page.
// The customer's existing review is owned by the parent (keyed by product id)
// so the same product stays consistent when it appears in several orders.
const Orderitemreview = ({
  productId,
  user,
  review,
  reviewsLoaded,
  onSaved,
}) => {
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(0);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Wait until the customer's reviews have loaded so we never flash the
  // "Write a review" button over an existing review.
  if (!productId || !reviewsLoaded) return null;

  const startEditing = () => {
    setRating(review?.rating || 0);
    setContent(review?.content || "");
    setEditing(true);
  };

  const cancelEditing = () => {
    if (submitting) return;
    setEditing(false);
    setRating(0);
    setContent("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!rating) {
      toast.error("Please select a star rating.");
      return;
    }
    if (!content.trim()) {
      toast.error("Please write a few words about the product.");
      return;
    }
    setSubmitting(true);
    try {
      const saved = await saveProductReview({
        clerkId: user.id,
        userName: user.fullName || user.username || "Anonymous",
        productId,
        rating,
        content: content.trim(),
      });
      onSaved?.(saved);
      setEditing(false);
      setRating(0);
      setContent("");
      toast.success(review ? "Review updated!" : "Review submitted!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Already reviewed — show it compactly with an edit affordance.
  if (review && !editing) {
    return (
      <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div
              className="flex items-center"
              aria-label={`You rated this ${review.rating} out of 5`}
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <StarIcon
                  key={star}
                  aria-hidden="true"
                  className={classNames(
                    review.rating >= star ? "text-yellow-400" : "text-gray-300",
                    "size-4",
                  )}
                />
              ))}
            </div>
            <span className="text-xs font-medium text-gray-600">
              Your review
            </span>
          </div>
          <button
            type="button"
            onClick={startEditing}
            className="text-xs font-medium text-indigo-600 hover:text-indigo-500"
          >
            Edit review
          </button>
        </div>
        <p className="mt-1.5 text-sm text-gray-600">{review.content}</p>
      </div>
    );
  }

  // Collapsed: offer the review action.
  if (!editing) {
    return (
      <button
        type="button"
        onClick={startEditing}
        className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
      >
        <StarIcon aria-hidden="true" className="size-4 text-yellow-400" />
        Write a review
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3"
    >
      <p className="text-xs font-medium text-gray-700">
        {review ? "Update your review" : "Rate this product"}
      </p>
      <div className="mt-1.5 flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            className="p-0.5"
          >
            <StarIcon
              aria-hidden="true"
              className={classNames(
                rating >= star ? "text-yellow-400" : "text-gray-300",
                "size-6 hover:text-yellow-400",
              )}
            />
          </button>
        ))}
      </div>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={2}
        required
        placeholder="What did you like or dislike?"
        className="mt-2 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
      />
      <div className="mt-2 flex items-center gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? "Saving..."
            : review
              ? "Update review"
              : "Submit review"}
        </button>
        <button
          type="button"
          onClick={cancelEditing}
          disabled={submitting}
          className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default Orderitemreview;

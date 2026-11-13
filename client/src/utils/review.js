import { API_BASE_URL } from "../constants";
import { apiFetch } from "./api";

// Parse a response defensively so a non-JSON error page (e.g. a stale server
// without the route) still surfaces a useful message.
const readJson = async (res, fallbackMessage) => {
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(fallbackMessage);
  }
  let json;
  try {
    json = await res.json();
  } catch {
    throw new Error(fallbackMessage);
  }
  if (!res.ok || json.success === false) {
    throw new Error(json.message || fallbackMessage);
  }
  return json;
};

// Every review written by the signed-in customer, keyed by product id.
// Used on the orders page to show "Your review" under an item the customer
// has already reviewed (one review per user per product).
export const getMyReviews = async (clerkId) => {
  const res = await apiFetch(
    `${API_BASE_URL}/api/reviews/getreviews?clerkId=${encodeURIComponent(
      clerkId,
    )}`,
  );
  const json = await readJson(res, "Could not load your reviews");
  const byProduct = {};
  (json.data || []).forEach((review) => {
    if (review.productId) byProduct[String(review.productId)] = review;
  });
  return byProduct;
};

// Create or update this customer's review for a product. The server upserts
// on (clerkId, productId), so the same call handles both cases.
export const saveProductReview = async ({
  clerkId,
  userName,
  productId,
  rating,
  content,
}) => {
  const res = await apiFetch(`${API_BASE_URL}/api/reviews/createreview`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ clerkId, userName, productId, rating, content }),
  });
  const json = await readJson(res, "Could not save your review");
  return json.data;
};

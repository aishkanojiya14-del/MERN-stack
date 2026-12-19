const getReviews = () => {
  return JSON.parse(localStorage.getItem("productReviews")) || {};
};

export const getProductReviews = (productId) => {
  const reviews = getReviews();
  return reviews[productId] || [];
};

export const addProductReview = (productId, review) => {
  const reviews = getReviews();

  if (!reviews[productId]) {
    reviews[productId] = [];
  }

  reviews[productId].push({
    id: Date.now(),
    rating: review.rating,
    comment: review.comment,
    date: new Date().toLocaleDateString(),
  });

  localStorage.setItem("productReviews", JSON.stringify(reviews));
};
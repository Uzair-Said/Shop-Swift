import React, { useState, useEffect } from "react";
import { api } from "../../services/api";
import { FaStar, FaRegStar, FaCheckCircle } from "react-icons/fa";
import { toast } from "react-toastify";
import "./ProductReviews.css";

const ProductReviews = ({ product, user, isAuthenticated }) => {
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState("");
  const [rating, setRating] = useState(5);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch reviews for this product
    const fetchReviews = async () => {
      try {
        const data = await api.getReviews(product.id);
        if (data) {
          const reviewList = Object.keys(data).map(key => ({ id: key, ...data[key] }));
          reviewList.sort((a, b) => new Date(b.date) - new Date(a.date));
          setReviews(reviewList);
        } else {
          setReviews([]);
        }
      } catch (error) {
        console.error("Failed to fetch reviews:", error);
      }
    };
    fetchReviews();
  }, [product.id]);

  useEffect(() => {
    // Check if user has purchased this item
    const checkPurchase = async () => {
      if (isAuthenticated && user?.email) {
        try {
          const data = await api.getOrders();
          if (data) {
            const allOrders = Object.values(data);
            const userBought = allOrders.some(order => 
              order.user === user.email && 
              order.items && 
              order.items.some(item => item.id === product.id)
            );
            setHasPurchased(userBought);
          }
        } catch (error) {
          console.error("Failed to check purchases:", error);
        }
      }
    };
    checkPurchase();
  }, [isAuthenticated, user, product.id]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!newReview.trim()) return;
    
    setLoading(true);
    try {
      const newReviewData = {
        userId: user.sub,
        userName: user.name || "Anonymous",
        userPicture: user.picture || "",
        rating: rating,
        comment: newReview,
        date: new Date().toISOString(),
        verified: hasPurchased
      };
      
      const createdReview = await api.createReview(product.id, newReviewData);
      setReviews(prev => [{ id: createdReview.id, ...newReviewData }, ...prev]);
      setNewReview("");
      setRating(5);
      toast.success("Review submitted successfully!");
    } catch (error) {
      console.error("Failed to submit review:", error);
      toast.error("Failed to submit review.");
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (count) => {
    return [...Array(5)].map((_, i) => (
      i < count ? <FaStar key={i} className="star-filled" /> : <FaRegStar key={i} className="star-empty" />
    ));
  };

  const avgRating = reviews.length > 0 
    ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <div className="product-reviews-container">
      <div className="reviews-header">
        <h3>Customer Reviews</h3>
        <div className="reviews-summary">
          <div className="summary-stars">
            {renderStars(Math.round(avgRating))}
          </div>
          <span className="summary-text">
            {avgRating} out of 5 ({reviews.length} reviews)
          </span>
        </div>
      </div>

      <div className="reviews-list">
        {reviews.length === 0 ? (
          <p className="no-reviews">No reviews yet. Be the first to review!</p>
        ) : (
          reviews.map(review => (
            <div key={review.id} className="review-card">
              <div className="review-card-header">
                <div className="reviewer-info">
                  {review.userPicture ? (
                    <img src={review.userPicture} alt={review.userName} className="reviewer-avatar" />
                  ) : (
                    <div className="reviewer-avatar-placeholder">{review.userName.charAt(0)}</div>
                  )}
                  <div>
                    <span className="reviewer-name">{review.userName}</span>
                    {review.verified && (
                      <span className="verified-badge">
                        <FaCheckCircle /> Verified Purchase
                      </span>
                    )}
                  </div>
                </div>
                <span className="review-date">{new Date(review.date).toLocaleDateString()}</span>
              </div>
              <div className="review-rating">
                {renderStars(review.rating)}
              </div>
              <p className="review-comment">{review.comment}</p>
            </div>
          ))
        )}
      </div>

      {isAuthenticated ? (
        <div className="review-form-container">
          <h4>Write a Review</h4>
          <form onSubmit={handleSubmitReview} className="review-form">
            <div className="rating-selector">
              <span>Your Rating: </span>
              {[1, 2, 3, 4, 5].map((star) => (
                <span 
                  key={star} 
                  className={`star-select ${star <= rating ? 'selected' : ''}`}
                  onClick={() => setRating(star)}
                >
                  {star <= rating ? <FaStar /> : <FaRegStar />}
                </span>
              ))}
            </div>
            <textarea 
              placeholder="What did you think about this product?"
              value={newReview}
              onChange={(e) => setNewReview(e.target.value)}
              rows={4}
              required
            />
            <button type="submit" disabled={loading} className="submit-review-btn">
              {loading ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>
      ) : (
        <div className="login-prompt">
          <p>Please log in to write a review.</p>
        </div>
      )}
    </div>
  );
};

export default ProductReviews;

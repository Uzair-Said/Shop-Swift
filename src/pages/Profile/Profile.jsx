import React, { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { useUser } from "../../context/UserContext";
import { useCart } from "../../context/CartContext";
import "./Profile.css";

const Profile = () => {
  const { wishlist, toggleWishlist, shippingDetails, saveShippingDetails } = useUser();
  const { addToCart } = useCart();
  const { user, isAuthenticated, isLoading } = useAuth0();
  
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: ""
  });

  useEffect(() => {
    if (shippingDetails) {
      setFormData({
        fullName: shippingDetails.fullName || user?.name || "",
        phone: shippingDetails.phone || "",
        address: shippingDetails.address || "",
        city: shippingDetails.city || ""
      });
    }
  }, [shippingDetails, user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveShippingDetails(formData);
  };

  if (isLoading) return <div className="profile-loading">Loading Profile...</div>;

  if (!isAuthenticated) {
    return (
      <div className="profile-container">
        <h2>Please login to view your profile</h2>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <img src={user.picture} alt={user.name} className="profile-avatar" />
        <div className="profile-info">
          <h2>{user.name}</h2>
          <p>{user.email}</p>
        </div>
      </div>

      <div className="profile-content">
        <div className="profile-section shipping-section">
          <h3>Saved Shipping Details</h3>
          <p className="section-desc">Save your details here for a faster checkout experience.</p>
          <form onSubmit={handleSubmit} className="shipping-form-profile">
            <div className="form-group">
              <label>Full Name</label>
              <input 
                type="text" 
                name="fullName" 
                value={formData.fullName} 
                onChange={handleChange} 
                placeholder="Enter your full name"
                required
              />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input 
                type="text" 
                name="phone" 
                value={formData.phone} 
                onChange={handleChange} 
                placeholder="e.g. 03xx-xxxxxxx"
                required
              />
            </div>
            <div className="form-group">
              <label>Address</label>
              <textarea 
                name="address" 
                value={formData.address} 
                onChange={handleChange} 
                placeholder="Enter complete house/street address"
                required
              />
            </div>
            <div className="form-group">
              <label>City</label>
              <input 
                type="text" 
                name="city" 
                value={formData.city} 
                onChange={handleChange} 
                placeholder="Enter city"
                required
              />
            </div>
            <button type="submit" className="save-btn">Save Details</button>
          </form>
        </div>

        <div className="profile-section wishlist-section">
          <h3>My Wishlist</h3>
          <p className="section-desc">Products you've saved for later.</p>
          
          {wishlist.length === 0 ? (
            <div className="empty-wishlist">
              <p>Your wishlist is empty.</p>
            </div>
          ) : (
            <div className="wishlist-grid">
              {wishlist.map((item) => (
                <div key={item.id} className="wishlist-card">
                  <div className="wishlist-img">
                    <img src={Array.isArray(item.images) ? item.images[0] : item.image} alt={item.Name} />
                  </div>
                  <div className="wishlist-details">
                    <h4>{item.Name}</h4>
                    <p className="price">Rs. {item.price}</p>
                    <div className="wishlist-actions">
                      <button 
                        className="add-cart-btn" 
                        onClick={() => addToCart(item, 1)}
                      >
                        Add to Cart
                      </button>
                      <button 
                        className="remove-btn" 
                        onClick={() => toggleWishlist(item)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;

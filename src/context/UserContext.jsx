import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { api } from '../services/api';
import { toast } from 'react-toastify';

const UserContext = createContext();

export const useUser = () => {
  return useContext(UserContext);
};

export const UserProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth0();
  const [wishlist, setWishlist] = useState([]);
  const [shippingDetails, setShippingDetails] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: ""
  });

  // Sync user profile on login
  useEffect(() => {
    const syncUser = async () => {
      if (isAuthenticated && user) {
        const sanitizedId = user.sub.replace(/[|]/g, "_");
        try {
          const data = await api.getUser(sanitizedId);
          if (data) {
            if (data.wishlist) setWishlist(data.wishlist);
            if (data.shippingDetails) setShippingDetails(data.shippingDetails);
          }
          
          await api.updateUser(sanitizedId, {
            name: user.name,
            email: user.email,
            lastLogin: new Date().toISOString(),
          });
        } catch (error) {
          console.error("Failed to sync user data with API", error);
        }
      } else {
        // Clear state on logout
        setWishlist([]);
        setShippingDetails({ fullName: "", phone: "", address: "", city: "" });
      }
    };
    syncUser();
  }, [isAuthenticated, user]);

  // Sync wishlist to backend on change
  useEffect(() => {
    const syncWishlist = async () => {
      if (isAuthenticated && user && wishlist.length >= 0) {
        const sanitizedId = user.sub.replace(/[|]/g, "_");
        try {
          await api.updateUser(sanitizedId, { wishlist });
        } catch (error) {
          console.error("Failed to sync wishlist", error);
        }
      }
    };
    syncWishlist();
  }, [wishlist, isAuthenticated, user]);

  // Sync shipping to backend on change
  useEffect(() => {
    const syncShipping = async () => {
      if (isAuthenticated && user && (shippingDetails.address || shippingDetails.phone)) {
        const sanitizedId = user.sub.replace(/[|]/g, "_");
        try {
          await api.updateUser(sanitizedId, { shippingDetails });
        } catch (error) {
          console.error("Failed to sync shipping", error);
        }
      }
    };
    syncShipping();
  }, [shippingDetails, isAuthenticated, user]);

  const toggleWishlist = (product) => {
    if (!isAuthenticated || !user) {
      toast.info("Please login to save items to your wishlist");
      return;
    }
    
    let newWishlist = [...wishlist];
    const exists = newWishlist.find((x) => x.id === product.id);
    if (exists) {
      newWishlist = newWishlist.filter((x) => x.id !== product.id);
      toast.info("Removed from wishlist");
    } else {
      newWishlist.push(product);
      toast.success("Added to wishlist");
    }
    setWishlist(newWishlist);
  };

  const saveShippingDetails = (details) => {
    setShippingDetails(details);
    toast.success("Profile details saved!");
  };

  const value = {
    wishlist,
    setWishlist,
    toggleWishlist,
    shippingDetails,
    saveShippingDetails
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

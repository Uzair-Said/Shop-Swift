import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const CartContext = createContext();

export const useCart = () => {
  return useContext(CartContext);
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem("cart");
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // Save cart to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, qty = 1, selectedVariant = null) => {
    // Determine the effective stock and price
    const maxStock = selectedVariant ? Number(selectedVariant.quantity || 0) : Number(product.quantity || 0);
    const cartItemId = selectedVariant ? `${product.id}-${selectedVariant.id}` : product.id;
    const priceToUse = selectedVariant && selectedVariant.price ? selectedVariant.price : product.price;

    if (maxStock <= 0) {
      toast.error("Product is out of stock");
      return;
    }
    
    const exist = cart.find((x) => x.cartItemId === cartItemId || (!x.cartItemId && x.id === cartItemId));

    if (exist) {
      if (exist.qty + qty > maxStock) {
        toast.error(`Only ${maxStock} items available in stock`);
        return;
      }
      setCart(cart.map((x) => (x.cartItemId || x.id) === cartItemId ? { ...exist, qty: exist.qty + qty } : x));
      toast.success(`Added ${qty} to cart`);
    } else {
      if (qty > maxStock) {
        toast.error(`Only ${maxStock} items available in stock`);
        return;
      }
      setCart([...cart, { 
        ...product, 
        cartItemId: cartItemId,
        qty: qty,
        price: priceToUse,
        variantId: selectedVariant ? selectedVariant.id : null,
        variantName: selectedVariant ? selectedVariant.name : null
      }]);
      toast.success(`Added ${qty} to cart`);
    }
  };

  const removeFromCart = (cartItem) => {
    const targetId = cartItem.cartItemId || cartItem.id;
    setCart(cart.filter((x) => (x.cartItemId || x.id) !== targetId));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("cart");
  };

  const value = {
    cart,
    setCart,
    addToCart,
    removeFromCart,
    clearCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

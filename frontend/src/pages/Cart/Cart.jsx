import React from "react";
import "./Cart.css";
import { Link } from "react-router-dom";
import { IoIosClose } from "react-icons/io";
import { toast } from "react-toastify";
import { useSettings } from '../../context/SettingsContext';
import { useCart } from "../../context/CartContext";
import { useCurrency } from "../../context/CurrencyContext";
import { useTranslation } from "react-i18next";

const Cart = () => {
  const { cart, setCart, removeFromCart } = useCart();
  const { formatCurrency } = useCurrency();
  const { t } = useTranslation();
  const { settings } = useSettings();

  const getTargetId = (item) => item.cartItemId || item.id;

  const incqty = (product) => {
    const exist = cart.find((inc) => getTargetId(inc) === getTargetId(product));
    const maxStock = product.variantId 
      ? (product.variants?.find(v => v.id === product.variantId)?.quantity || product.quantity)
      : product.quantity;

    if (maxStock !== undefined && exist.qty >= Number(maxStock)) {
       toast.error(`Only ${maxStock} items available in stock`);
       return;
    }
    setCart(
      cart.map((curElm) => {
        return getTargetId(curElm) === getTargetId(product)
          ? { ...exist, qty: exist.qty + 1 }
          : curElm;
      })
    );
  };

  const decqty = (product) => {
    const exist = cart.find((dec) => getTargetId(dec) === getTargetId(product));
    if (exist.qty <= 1) return;
    setCart(
      cart.map((curElm) => {
        return getTargetId(curElm) === getTargetId(product)
          ? { ...exist, qty: exist.qty - 1 }
          : curElm;
      })
    );
  };
  
  const handleQtyChange = (product, newQty) => {
    let qty = Number(newQty);
    if (isNaN(qty) || qty < 1) return;

    const maxStock = product.variantId 
      ? (product.variants?.find(v => v.id === product.variantId)?.quantity || product.quantity)
      : product.quantity;

    if (maxStock !== undefined && qty > Number(maxStock)) {
      qty = Number(maxStock);
      toast.error(`Only ${maxStock} items available in stock`);
    }

    setCart(
      cart.map((curElm) => {
        return getTargetId(curElm) === getTargetId(product) ? { ...curElm, qty: qty } : curElm;
      })
    );
  };

  const removeproduct = (product) => {
    removeFromCart(product);
  };

  const total = cart.reduce((price, item) => price + item.qty * item.price, 0);
  const shipping = Number(settings?.shippingRate) || 0;

  return (
    <div className="cart-container">
      <h2 className="cart-header">Shopping Cart</h2>
      
      {cart.length === 0 ? (
        <div className="empty-cart-state">
          <h3>Your cart is empty</h3>
          <p>Looks like you haven't added anything to your cart yet.</p>
          <Link to="/shop" className="hero-btn">Continue Shopping</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map((curElm) => (
              <div className="cart-item-card" key={getTargetId(curElm)}>
                <div className="cart-item-img-wrapper">
                  <img 
                    src={Array.isArray(curElm.images) ? curElm.images[0] : curElm.images} 
                    alt={curElm.Name} 
                    className="cart-item-img"
                  />
                </div>
                <div className="cart-item-info">
                  <div className="cart-item-category">{curElm.categ}</div>
                  <h3 className="cart-item-title">
                    {curElm.Name} 
                    {curElm.variantName && <span className="cart-item-variant"> ({curElm.variantName})</span>}
                  </h3>
                  <p className="cart-item-price">{formatCurrency(curElm.price)}</p>
                </div>
                <div className="cart-item-actions">
                  <button className="cart-remove-btn" onClick={() => removeproduct(curElm)}>
                    <IoIosClose />
                  </button>
                  <div className="cart-qty-controls">
                    <button className="cart-qty-btn" onClick={() => decqty(curElm)}>-</button>
                    <input 
                      className="cart-qty-input"
                      type="number" 
                      value={curElm.qty} 
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '') {
                           setCart(cart.map(x => getTargetId(x) === getTargetId(curElm) ? { ...x, qty: '' } : x));
                        } else {
                           handleQtyChange(curElm, val);
                        }
                      }}
                      onBlur={(e) => {
                        if (e.target.value === '' || e.target.value < 1) {
                           handleQtyChange(curElm, 1);
                        }
                      }}
                    />
                    <button className="cart-qty-btn" onClick={() => incqty(curElm)}>+</button>
                  </div>
                  <p style={{ fontWeight: '600', color: '#1e293b', margin: '4px 0 0 0' }}>
                    {formatCurrency(curElm.price * curElm.qty)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <aside className="cart-summary">
            <h3 className="summary-title">Order Summary</h3>
            <div className="summary-row">
              <span>Subtotal</span>
              <span style={{ color: '#1e293b', fontWeight: '500' }}>{formatCurrency(total)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span style={{ color: '#1e293b', fontWeight: '500' }}>{formatCurrency(shipping)}</span>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <span>{formatCurrency(total + shipping)}</span>
            </div>
            <Link to="/pay" className="checkout-btn">
              Proceed to Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
};

export default Cart;

import React, { useState, useEffect } from "react";
import { api } from "../../services/api";
import { useAuth0 } from "@auth0/auth0-react";
import { NotificationService } from '../../services/NotificationService';
import { useSettings } from '../../context/SettingsContext';
import { useCart } from "../../context/CartContext";
import { useUser } from "../../context/UserContext";
import "./PaymentPage.css";

const PaymentPage = () => {
  const { cart, setCart } = useCart();
  const { shippingDetails: savedShippingDetails } = useUser();
  const { settings } = useSettings();
  const [method, setMethod] = useState("COD");
  const [paymentStep, setPaymentStep] = useState("form");
  const [orderId, setOrderId] = useState("");
  const [finalAmount, setFinalAmount] = useState("");
  const [mockCardDetails, setMockCardDetails] = useState({
    cardNumber: "",
    expiry: "",
    cvv: ""
  });
  const { user } = useAuth0();

  // New state for customer details
  const [shippingDetails, setShippingDetails] = useState({
    fullName: user?.name || "",
    phone: "",
    address: "",
    city: "",
  });

  useEffect(() => {
    if (savedShippingDetails && (savedShippingDetails.address || savedShippingDetails.phone)) {
      setShippingDetails({
        fullName: savedShippingDetails.fullName || user?.name || "",
        phone: savedShippingDetails.phone || "",
        address: savedShippingDetails.address || "",
        city: savedShippingDetails.city || ""
      });
    }
  }, [savedShippingDetails, user]);

  const subTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shippingFee = Number(settings?.shippingRate) || 0;
  const total = subTotal + shippingFee;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingDetails({ ...shippingDetails, [name]: value });
  };

  const handleCardChange = (e) => {
    const { name, value } = e.target;
    setMockCardDetails({ ...mockCardDetails, [name]: value });
  };

  const handlePayment = async () => {
    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    // Validation
    if (!shippingDetails.phone || !shippingDetails.address || !shippingDetails.city) {
      alert("Please fill in all shipping details!");
      return;
    }

    if (method === "Credit/Debit Card (Mock)") {
      if (!mockCardDetails.cardNumber || !mockCardDetails.expiry || !mockCardDetails.cvv) {
        alert("Please fill in all credit card details!");
        return;
      }
    }

    try {
      const orderData = {
        user: user.email,
        items: cart,
        totalAmount: finalAmount || total,
        shipping: shippingDetails,
        paymentMethod: method,
        status: (method === "COD" || method === "Credit/Debit Card (Mock)") ? "processing" : "pending_verification",
        time: new Date().toISOString()
      };

      const result = await api.createOrder(orderData);
      
      const generatedOrderId = result.id;
      setOrderId(generatedOrderId);
      setFinalAmount(finalAmount || total);
      
      // Send Order Confirmation Notification
      await NotificationService.sendOrderConfirmation(
        user.email, 
        shippingDetails.phone, 
        { id: generatedOrderId, total: finalAmount || total }
      );

      if (method === "Credit/Debit Card (Mock)") {
        setPaymentStep("success_card");
      } else if (method === "COD") {
        setPaymentStep("success_cod");
      } else {
        setPaymentStep("instructions");
      }

      setCart([]); // Clear cart
      localStorage.removeItem("cart");

    } catch (error) {
      console.error("Error confirming order:", error);
      alert("There was an error processing your order. Please try again.");
    }
  };

  if (paymentStep === "instructions" || paymentStep === "success_cod" || paymentStep === "success_card") {
    return (
      <div className="payment-page" style={{ padding: '40px', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
        <div style={{ padding: '30px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <h2 style={{ color: '#10b981', fontSize: '28px', marginBottom: '10px' }}>Order Placed!</h2>
          <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '20px' }}>
            Order ID: <strong style={{ color: '#0f172a' }}>#{orderId.slice(-8)}</strong>
          </p>
          
          <p style={{ fontSize: '18px', color: '#334155', marginBottom: '15px' }}>
            Thank you, <strong style={{ color: '#0f172a' }}>{shippingDetails.fullName}</strong>. Your order has been recorded.
          </p>
          <p style={{ fontSize: '16px', color: '#475569', marginBottom: '20px' }}>
            Shipping to: {shippingDetails.address}, {shippingDetails.city}
          </p>
          
          <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '20px 0' }} />
          
          {paymentStep === "success_cod" && (
            <>
              <p style={{ fontSize: '18px', color: '#334155', marginBottom: '15px' }}>
                You have selected <strong style={{ color: '#0f172a' }}>Cash on Delivery (COD)</strong>.
              </p>
              <p style={{ fontSize: '16px', color: '#475569', marginBottom: '20px' }}>
                Please keep <strong style={{ color: '#10b981', fontSize: '20px' }}>Rs. {finalAmount}</strong> ready when our rider arrives.
              </p>
              <div style={{ background: '#ecfdf5', padding: '15px', borderRadius: '8px', display: 'inline-block', margin: '15px 0' }}>
                <p style={{ color: '#059669', margin: 0, fontWeight: 'bold' }}>Your order is now processing and will be dispatched soon.</p>
              </div>
            </>
          )}

          {paymentStep === "success_card" && (
            <>
              <p style={{ fontSize: '18px', color: '#334155', marginBottom: '15px' }}>
                Your payment of <strong style={{ color: '#10b981', fontSize: '22px' }}>Rs. {finalAmount}</strong> was successful!
              </p>
              <div style={{ background: '#ecfdf5', padding: '15px', borderRadius: '8px', display: 'inline-block', margin: '15px 0' }}>
                <p style={{ color: '#059669', margin: 0, fontWeight: 'bold' }}>Paid securely via Credit/Debit Card.</p>
              </div>
              <p style={{ fontSize: '14px', color: '#64748b', marginTop: '15px', lineHeight: '1.6' }}>
                Your order is processing. We will notify you once it ships.
              </p>
            </>
          )}

          {paymentStep === "instructions" && (
            <>
              <p style={{ fontSize: '18px', color: '#334155', marginBottom: '15px' }}>
                Please transfer the total amount of <strong style={{ color: '#10b981', fontSize: '22px' }}>Rs. {finalAmount}</strong> via <strong style={{ color: '#0f172a' }}>{method}</strong> to the following account:
              </p>
              <div style={{ background: '#e0f2fe', padding: '15px', borderRadius: '8px', display: 'inline-block', margin: '15px 0' }}>
                <h1 style={{ color: '#0284c7', margin: 0, letterSpacing: '2px' }}>0300-1234567</h1>
              </div>
              <p style={{ fontSize: '14px', color: '#64748b', marginTop: '15px', lineHeight: '1.6' }}>
                Once transferred, please share the payment screenshot with us on WhatsApp at <strong>0300-1234567</strong>. Please mention your <strong>Order ID (#{orderId.slice(-8)})</strong> in the message so we can verify and process your order immediately.
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="payment-page">
      <h2>Checkout Details</h2>

      <div className="shipping-form">
        <label>Full Name</label>
        <input 
          type="text" 
          name="fullName" 
          value={shippingDetails.fullName} 
          onChange={handleInputChange} 
          placeholder="Enter your full name"
        />

        <label>Phone Number</label>
        <input 
          type="text" 
          name="phone" 
          value={shippingDetails.phone} 
          onChange={handleInputChange} 
          placeholder="e.g. 03xx-xxxxxxx"
        />

        <label>Shipping Address</label>
        <textarea 
          name="address" 
          value={shippingDetails.address} 
          onChange={handleInputChange} 
          placeholder="Enter complete house/street address"
        />

        <label>City</label>
        <input 
          type="text" 
          name="city" 
          value={shippingDetails.city} 
          onChange={handleInputChange} 
          placeholder="Enter city"
        />
      </div>

      <hr style={{ margin: '2rem 0', opacity: 0.2 }} />

      <label htmlFor="method">Payment Method</label>
      <select
        id="method"
        value={method}
        onChange={(e) => setMethod(e.target.value)}
      >
        <option value="COD">Cash on Delivery (COD)</option>
        <option value="Credit/Debit Card (Mock)">Credit/Debit Card</option>
        <option value="JazzCash">JazzCash (Manual)</option>
        <option value="Easypaisa">Easypaisa (Manual)</option>
      </select>

      {method === "Credit/Debit Card (Mock)" && (
        <div className="shipping-form card-details" style={{ marginTop: '1.5rem', background: '#f8fafc', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <h4 style={{ marginBottom: '1rem', color: '#334155' }}>Card Details</h4>
          
          <label>Card Number</label>
          <input 
            type="text" 
            name="cardNumber" 
            value={mockCardDetails.cardNumber} 
            onChange={handleCardChange} 
            placeholder="0000 0000 0000 0000"
            maxLength={19}
          />
          
          <div style={{ display: 'flex', gap: '15px' }}>
            <div style={{ flex: 1 }}>
              <label>Expiry Date</label>
              <input 
                type="text" 
                name="expiry" 
                value={mockCardDetails.expiry} 
                onChange={handleCardChange} 
                placeholder="MM/YY"
                maxLength={5}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label>CVV</label>
              <input 
                type="text" 
                name="cvv" 
                value={mockCardDetails.cvv} 
                onChange={handleCardChange} 
                placeholder="123"
                maxLength={4}
              />
            </div>
          </div>
        </div>
      )}

      <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginTop: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span style={{ color: '#64748b' }}>Subtotal:</span>
          <span>Rs. {subTotal}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
          <span style={{ color: '#64748b' }}>Shipping:</span>
          <span>Rs. {shippingFee}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #cbd5e1', paddingTop: '15px' }}>
          <span style={{ fontSize: '20px', fontWeight: 'bold' }}>Total:</span>
          <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#10b981' }}>Rs. {finalAmount || total}</span>
        </div>
      </div>
      
      <button onClick={handlePayment} style={{ marginTop: '1.5rem', width: '100%' }}>Place Order & Pay</button>
    </div>
  );
};

export default PaymentPage;

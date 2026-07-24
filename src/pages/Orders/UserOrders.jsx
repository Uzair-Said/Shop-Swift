import React, { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { api } from '../../services/api';
import { useCart } from "../../context/CartContext";
import './UserOrders.css';
import { Link, useNavigate } from 'react-router-dom';

const UserOrders = () => {
  const { addToCart } = useCart();
  const { user, isAuthenticated } = useAuth0();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const handleReorder = (items) => {
    if (items && items.length > 0) {
      items.forEach(item => {
        addToCart(item, item.qty);
      });
      navigate('/cart');
    }
  };

  useEffect(() => {
    if (!user) return;

    const fetchOrders = async () => {
      try {
        const data = await api.getOrders();
        if (data) {
          const allOrders = Object.keys(data).map(key => ({ id: key, ...data[key] }));
          const myOrders = allOrders.filter(order => order.user === user.email);
          myOrders.sort((a, b) => new Date(b.time) - new Date(a.time));
          setOrders(myOrders);
        } else {
          setOrders([]);
        }
      } catch (error) {
        console.error("Failed to fetch orders from API:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchOrders();
  }, [user]);

  if (!isAuthenticated) {
    return (
      <div className="orders-container">
        <div className="orders-empty">
          <h2>Please Login</h2>
          <p>You need to be logged in to view your orders.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="orders-container">
        <div className="orders-loading">Loading your orders...</div>
      </div>
    );
  }

  return (
    <div className="orders-container">
      <div className="orders-header">
        <h2>My Orders</h2>
      </div>

      {orders.length === 0 ? (
        <div className="orders-empty">
          <h3>No orders found</h3>
          <p>Looks like you haven't placed any orders yet.</p>
          <Link to="/shop">
            <button className="shop-btn">Go Shopping</button>
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-card-header">
                <div className="order-info">
                  <span className="order-id">Order #{order.id.slice(1, 9)}</span>
                  <span className="order-date">{new Date(order.time).toLocaleString()}</span>
                </div>
                <div className="order-status-total">
                  <span className={`order-status status-${order.status}`}>
                    {order.status.replace('_', ' ').toUpperCase()}
                  </span>
                  <span className="order-total">Rs. {order.total}</span>
                </div>
              </div>

              {order.shipping && (
                <div className="order-shipping-summary">
                  <p><strong>Deliver to:</strong> {order.shipping.fullName} | {order.shipping.phone}</p>
                  <p><strong>Address:</strong> {order.shipping.address}, {order.shipping.city}</p>
                </div>
              )}

              <div className="order-items-list">
                {order.items && order.items.map((item, index) => (
                  <div key={index} className="order-item">
                    <img src={Array.isArray(item.images) ? item.images[0] : item.image} alt={item.Name} />
                    <div className="item-details">
                      <h4>{item.Name}</h4>
                      <p>Qty: {item.qty}</p>
                    </div>
                    <div className="item-price">
                      Rs. {item.price * item.qty}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="order-actions" style={{ marginTop: '15px', display: 'flex', justifyContent: 'flex-end' }}>
                <button 
                  onClick={() => handleReorder(order.items)} 
                  style={{
                    padding: '8px 16px',
                    background: '#0f172a',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Reorder Items
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserOrders;

import React, { useState, useEffect } from "react";
import Nav from "./components/Nav/Nav";
import { useNavigate } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import Footer from "./components/Footer/Footer";

import { useAuth0 } from "@auth0/auth0-react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { IoIosClose } from "react-icons/io";
import { useProducts } from "./context/ProductContext";
import { useCart } from "./context/CartContext";
import { useUser } from "./context/UserContext";
import "./styles/App.css";
import "./pages/Shop/Shop.css";
import "react-quill/dist/quill.core.css";
import ProductReviews from "./components/Reviews/ProductReviews";

// Using shared `db` from ./config/firebase

const App = () => {
  const { isLoading } = useAuth0();
  const { allProducts, search, setSearch, searchProduct } = useProducts();
  const { addToCart } = useCart();
  const { user, isAuthenticated } = useAuth0();

  const [showDetail, setShowDetail] = useState(false);
  const [detail, setDetail] = useState({});
  const [primaryImage, setPrimaryImage] = useState('');
  const [selectedQty, setSelectedQty] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(null);

  const openProductDetail = (product) => {
    setDetail(product);
    setPrimaryImage(Array.isArray(product.images) ? product.images[0] : product.images);
    setSelectedQty(1);
    // Auto-select first variant if variants exist
    if (product.variants && product.variants.length > 0) {
      setSelectedVariant(product.variants[0]);
    } else {
      setSelectedVariant(null);
    }
    setShowDetail(true);
  };

  const closeDetail = () => {
    setShowDetail(false);
  };

  const navigate = useNavigate();
  const handleSearchProduct = () => {
    searchProduct(navigate);
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <ToastContainer position="top-right" autoClose={2000} />

      {showDetail && (
        <div className="product_detail_overlay">
          <div className="product_detail">
            <button className="close_btn" onClick={closeDetail}>
              <IoIosClose />
            </button>
            <div className="container">
              <div className="img_box">
                <div className="main_img">
                  <img src={primaryImage} alt={detail.Name} />
                </div>
                {Array.isArray(detail.images) && detail.images.length > 1 && (
                  <div className="thumbnail_grid">
                    {detail.images.filter(img => img.trim() !== '').map((img, idx) => (
                      <img 
                        key={idx} 
                        src={img} 
                        alt={`Thumbnail ${idx + 1}`} 
                        onClick={() => setPrimaryImage(img)}
                        className={primaryImage === img ? 'active' : ''}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="info">
                <h4># {detail.categ}</h4>
                <h2>{detail.Name}</h2>
                {detail.description ? (
                  <div className="description ql-editor-display" dangerouslySetInnerHTML={{ __html: detail.description }} />
                ) : (
                  <p className="description">Premium quality product with exceptional design and performance characteristics.</p>
                )}
                <div className="price_container">
                  <h3 className="price">
                    Rs. {selectedVariant && selectedVariant.price ? selectedVariant.price : detail.price}
                  </h3>
                  {detail.originalPrice && Number(detail.originalPrice) > Number(detail.price) && (!selectedVariant || !selectedVariant.price) && (
                    <span className="original_price">Rs. {detail.originalPrice}</span>
                  )}
                </div>

                {detail.variants && detail.variants.length > 0 && (
                  <div className="variant_selector" style={{ margin: '15px 0' }}>
                    <h4 style={{ marginBottom: '8px', fontSize: '14px', color: '#475569' }}>Options:</h4>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {detail.variants.map((v) => {
                        const isSelected = selectedVariant && selectedVariant.id === v.id;
                        const isOutOfStock = Number(v.quantity || 0) <= 0;
                        return (
                          <button
                            key={v.id}
                            onClick={() => { setSelectedVariant(v); setSelectedQty(1); }}
                            disabled={isOutOfStock}
                            style={{
                              padding: '8px 12px',
                              border: `2px solid ${isSelected ? '#3b82f6' : '#cbd5e1'}`,
                              borderRadius: '6px',
                              background: isSelected ? '#eff6ff' : '#fff',
                              color: isOutOfStock ? '#94a3b8' : '#1e293b',
                              cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                              fontWeight: isSelected ? '600' : '400',
                              transition: 'all 0.2s ease'
                            }}
                          >
                            {v.name} {isOutOfStock && '(Out of Stock)'}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {(() => {
                  const currentQty = selectedVariant ? Number(selectedVariant.quantity || 0) : Number(detail.quantity || 0);
                  return (
                    <p className={`stock_status ${currentQty > 0 ? 'in_stock' : 'out_of_stock'}`}>
                      {currentQty > 0 ? `In Stock: ${currentQty}` : "Out of Stock"}
                    </p>
                  );
                })()}
                <div className="purchase_actions">
                  <div className="qty_selector">
                    <button onClick={() => setSelectedQty(Math.max(1, selectedQty - 1))}>-</button>
                    <input 
                      type="number" 
                      value={selectedQty} 
                      readOnly
                    />
                    <button onClick={() => {
                      const maxQty = selectedVariant ? Number(selectedVariant.quantity || 0) : (detail.quantity !== undefined ? Number(detail.quantity) : 99);
                      setSelectedQty(Math.min(maxQty, selectedQty + 1));
                    }}>+</button>
                  </div>
                  <button 
                    className="add_to_cart_btn"
                    onClick={() => {
                      addToCart(detail, selectedQty, selectedVariant);
                      closeDetail();
                    }} 
                    disabled={(selectedVariant ? Number(selectedVariant.quantity || 0) <= 0 : (detail.quantity !== undefined && detail.quantity <= 0))}
                  >
                    Add To Cart
                  </button>
                </div>
              </div>
            </div>
            {/* Reviews Section */}
            <div style={{ borderTop: '1px solid var(--border)', marginTop: '20px', paddingTop: '40px', paddingLeft: '40px', paddingRight: '40px', paddingBottom: '40px' }}>
              <ProductReviews 
                product={detail} 
                user={user} 
                isAuthenticated={isAuthenticated} 
              />
            </div>
          </div>
        </div>
      )}

      <Nav
        search={search}
        setsearch={setSearch}
        searchproduct={handleSearchProduct}
        allProducts={allProducts}
        openProductDetail={openProductDetail}
      />

      <AppRoutes
        openProductDetail={openProductDetail}
      />

      <Footer />
    </>
  );
};

export default App;
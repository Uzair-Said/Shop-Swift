import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaHeart, FaEye, FaArrowRight, FaShoppingBag } from "react-icons/fa";
import { useProducts } from "../../context/ProductContext";
import { useCart } from "../../context/CartContext";
import { useUser } from "../../context/UserContext";
import './Category.css'; 

const Category = ({ openProductDetail }) => {
  const { allProducts } = useProducts();
  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useUser();
  const { categoryName } = useParams();

  const isNewGroup = categoryName.toLowerCase() === 'new';
  const isFeaturedGroup = categoryName.toLowerCase() === 'featured';

  const categoryProducts = allProducts.filter(
    (product) => 
      (product.categ && product.categ.toLowerCase() === categoryName.toLowerCase()) ||
      (product.type && product.type.toLowerCase() === categoryName.toLowerCase()) ||
      (product.category && product.category.toLowerCase() === categoryName.toLowerCase())
  );

  const displayTitle = isNewGroup ? 'NEW ARRIVALS' : (isFeaturedGroup ? 'FEATURED PRODUCTS' : categoryName.toUpperCase());

  return (
    <div className="category_page bg-background min-h-screen">
      <section className="featured-section bg-surface-lowest px-margin" style={{ paddingTop: '100px', paddingBottom: '100px' }}>
        <div className="max-w-container-max mx-auto">
          <div className="section-header">
            <div>
              <h2 className="section-title">{displayTitle}</h2>
              <p className="section-subtitle">Our curated selection of premium {categoryName} products.</p>
            </div>
            <Link to="/shop" className="view-all-link group">
              BACK TO SHOP <FaArrowRight className="group-hover-translate" />
            </Link>
          </div>
          
          <div className="featured-grid">
            {categoryProducts.length > 0 ? (
              categoryProducts.map((curElm, index) => (
                <div key={index} className="glass-card product-card group">
                  <div className="product-image-container" onClick={() => openProductDetail(curElm)} style={{cursor: 'pointer'}}>
                    <img 
                      src={Array.isArray(curElm.images) ? curElm.images[0] : curElm.images} 
                      alt={curElm.Name} 
                      className="product-image"
                    />
                    <div className="product-badge glass-card" style={{ padding: '4px 12px', fontSize: '11px', background: 'var(--surface)'}}>
                      {(curElm.categ || categoryName).toUpperCase()}
                    </div>
                  </div>
                  <h3 className="product-title">{curElm.Name}</h3>
                  <p className="product-desc line-clamp-1" style={{ fontSize: '13px', color: 'var(--text-muted)'}}>{(curElm.detail || curElm.description || "Premium product").replace(/<[^>]+>/g, '')}</p>
                  <div className="product-footer" style={{ marginTop: 'auto', paddingTop: '16px'}}>
                    <span className="product-price">Rs. {curElm.price}</span>
                    <button 
                      onClick={() => addToCart(curElm)}
                      className="add-to-cart-btn text-outline hover:text-primary transition-colors"
                      disabled={curElm.quantity !== undefined && curElm.quantity <= 0}
                      style={{ cursor: curElm.quantity !== undefined && curElm.quantity <= 0 ? 'not-allowed' : 'pointer', background: 'transparent', border: 'none', color: 'var(--text-main)' }}
                    >
                      <FaShoppingBag size={20} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="no_products_found" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '100px 0' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '18px', marginBottom: '20px' }}>No products found in this category.</p>
                <Link to="/shop" style={{ background: 'var(--primary)', color: 'var(--background)', padding: '12px 24px', borderRadius: '4px', textDecoration: 'none', fontWeight: 'bold' }}>Browse All Products</Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Category;

import React, { useState, useMemo, useEffect } from "react";
import "./Shop.css";
import { FaHeart, FaFilter, FaShoppingCart } from "react-icons/fa";
import { useProducts } from "../../context/ProductContext";
import { useCart } from "../../context/CartContext";
import { useUser } from "../../context/UserContext";
import { useCurrency } from "../../context/CurrencyContext";
import { useTranslation } from "react-i18next";

const ShopProduct = ({ curElm, openProductDetail }) => {
  const { wishlist, toggleWishlist } = useUser();
  const { addToCart } = useCart();
  const { formatCurrency } = useCurrency();
  const { t } = useTranslation();

  const isFav = wishlist?.find((item) => item.id === curElm.id);

  const getAvgRating = (reviewsObj) => {
    if (!reviewsObj) return null;
    const reviewList = Object.values(reviewsObj);
    if (reviewList.length === 0) return null;
    const avg = reviewList.reduce((acc, curr) => acc + curr.rating, 0) / reviewList.length;
    return { avg: avg.toFixed(1), count: reviewList.length };
  };

  const ratingData = getAvgRating(curElm.reviews);
  const imageSrc = Array.isArray(curElm.images) ? curElm.images[0] : curElm.images;
  const isOutOfStock = curElm.quantity !== undefined && curElm.quantity <= 0;
  const hasVariants = curElm.variants && curElm.variants.length > 0;
  const hasDiscount = curElm.originalPrice && Number(curElm.originalPrice) > Number(curElm.price);

  return (
    <div className="glass-card product-card group" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="product-image-container" onClick={() => openProductDetail(curElm)} style={{ cursor: 'pointer', margin: 0, borderRadius: 0 }}>
        <img src={imageSrc} alt={curElm.Name} className="product-image" />
        {hasDiscount && (
          <div className="product-badge glass-card" style={{ background: 'rgba(255, 180, 171, 0.2)', color: 'var(--danger)', fontWeight: '600' }}>
            {Math.round(((Number(curElm.originalPrice) - Number(curElm.price)) / Number(curElm.originalPrice)) * 100)}% OFF
          </div>
        )}
        <button 
          className={`action-btn-top-right ${isFav ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist && toggleWishlist(curElm);
          }}
          style={{
            position: 'absolute', top: '12px', right: '12px', zIndex: 10,
            background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)', padding: '8px', borderRadius: '50%',
            color: isFav ? 'var(--danger)' : 'var(--text-main)', cursor: 'pointer', backdropFilter: 'blur(5px)'
          }}
        >
          <FaHeart size={14} />
        </button>
      </div>
      
      <div className="product-info" style={{ padding: '24px', textAlign: 'left', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        <h3 className="product-title" style={{ marginBottom: '12px', fontSize: '18px', lineHeight: '1.4' }}>{curElm.Name}</h3>
        
        {ratingData && (
          <div className="product-rating" style={{ display: 'flex', gap: '4px', alignItems: 'center', marginBottom: '8px', fontSize: '13px' }}>
            <span className="star-icon" style={{ color: 'var(--primary)' }}>★</span>
            <span className="rating-text" style={{ fontWeight: '600', color: 'var(--text-main)' }}>{ratingData.avg}</span>
            <span className="rating-text" style={{ color: 'var(--text-secondary)' }}>({ratingData.count})</span>
          </div>
        )}
        
        <div className="product-price-wrapper" style={{ display: 'flex', gap: '12px', alignItems: 'baseline', marginBottom: '20px' }}>
          <p className="product-price" style={{ margin: 0, fontSize: '15px', fontWeight: '500', color: 'var(--text-main)', fontFamily: "'JetBrains Mono', monospace" }}>{formatCurrency(curElm.price)}</p>
          {hasDiscount && (
            <p className="product-old-price" style={{ margin: 0, textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '13px' }}>{formatCurrency(curElm.originalPrice)}</p>
          )}
        </div>
        
        <div style={{ marginTop: 'auto' }}>
          <button 
            className="add-cart-btn"
            onClick={() => {
              if (hasVariants) {
                openProductDetail(curElm);
              } else {
                addToCart(curElm);
              }
            }}
            disabled={isOutOfStock}
            style={{
              width: '100%', padding: '12px', background: isOutOfStock ? 'var(--surface-bright)' : 'var(--primary)',
              color: isOutOfStock ? 'var(--text-muted)' : 'var(--background)',
              border: 'none', borderRadius: 'var(--radius-sm)', fontWeight: '600',
              cursor: isOutOfStock ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center', transition: 'all 0.2s'
            }}
          >
            <FaShoppingCart />
            {isOutOfStock ? t("home.out_of_stock") : (hasVariants ? "Select Options" : t("home.add_to_cart"))}
          </button>
        </div>
      </div>
    </div>
  );
};

const Shop = ({ openProductDetail }) => {
  const { shop, filterByCategory, selectedCategory, categories: dynamicCategories } = useProducts();
  const { t } = useTranslation();
  const [sortOption, setSortOption] = useState("default");
  
  const maxPossiblePrice = useMemo(() => {
    if (!shop || shop.length === 0) return 100000;
    return Math.max(...shop.map(item => Number(item.price) || 0));
  }, [shop]);

  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(100000);

  // Sync maxPrice when maxPossiblePrice is calculated
  useEffect(() => {
    setMaxPrice(maxPossiblePrice);
  }, [maxPossiblePrice]);

  const displayedProducts = useMemo(() => {
    let result = [...shop];

    if (minPrice !== "") {
      result = result.filter(item => Number(item.price) >= Number(minPrice));
    }
    if (maxPrice !== "") {
      result = result.filter(item => Number(item.price) <= Number(maxPrice));
    }

    if (sortOption === "price-asc") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortOption === "price-desc") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortOption === "name-asc") {
      result.sort((a, b) => a.Name.localeCompare(b.Name));
    }

    return result;
  }, [shop, minPrice, maxPrice, sortOption]);

  const categoriesList = dynamicCategories && dynamicCategories.length > 0 
    ? ["All", ...dynamicCategories.map(c => c.name)]
    : ["All"];

  return (
    <div className="shop-container">
      <div className="shop-header-banner">
        <h2>{t("shop.title")}</h2>
      </div>

      <div className="shop-layout">
        <aside className="shop-sidebar">
          <div className="filter-section">
            <div className="filter-header">
              <FaFilter />
              <span>{t("shop.filters")}</span>
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <h3 className="filter-title">Price Range</h3>
              <div className="price-display">
                <span>Rs. {minPrice}</span>
                <span>Rs. {maxPrice}</span>
              </div>
              <div className="multi-slider-container">
                <div className="multi-slider-track"></div>
                <div 
                  className="multi-slider-range" 
                  style={{ 
                    left: `${(minPrice / maxPossiblePrice) * 100}%`, 
                    right: `${100 - (maxPrice / maxPossiblePrice) * 100}%` 
                  }}
                ></div>
                <input 
                  type="range" 
                  min="0" 
                  max={maxPossiblePrice} 
                  value={minPrice} 
                  onChange={(e) => {
                    const value = Math.min(Number(e.target.value), maxPrice - 1);
                    setMinPrice(value);
                  }} 
                  className="multi-thumb multi-thumb-left" 
                />
                <input 
                  type="range" 
                  min="0" 
                  max={maxPossiblePrice} 
                  value={maxPrice} 
                  onChange={(e) => {
                    const value = Math.max(Number(e.target.value), minPrice + 1);
                    setMaxPrice(value);
                  }} 
                  className="multi-thumb multi-thumb-right" 
                />
              </div>
            </div>

            <div>
              <h3 className="filter-title">{t("shop.categories")}</h3>
              <ul className="filter-list">
                {categoriesList.map((cat) => (
                  <li 
                    key={cat}
                    className={selectedCategory === cat ? "active" : ""}
                    onClick={() => filterByCategory(cat)}
                    style={{ textTransform: 'capitalize' }}
                  >
                    {cat === "All" ? t("shop.all") : cat}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>

        <main className="shop-main">
          <div className="shop-controls">
            <h3 className="shop-controls-title">{t("shop.products")} ({displayedProducts.length})</h3>
            <select 
              value={sortOption} 
              onChange={(e) => setSortOption(e.target.value)} 
              className="sort-select"
            >
              <option value="default">Default Sorting</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>

          {displayedProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '64px 0', color: '#64748b' }}>
              <h3>{t("shop.no_products")}</h3>
              <button 
                onClick={() => { setMinPrice(""); setMaxPrice(""); filterByCategory("All"); setSortOption("default"); }} 
                className="hero-btn"
                style={{ marginTop: '16px' }}
              >
                {t("shop.clear_filters")}
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {displayedProducts.map((curElm, index) => (
                <ShopProduct 
                  key={index} 
                  curElm={curElm} 
                  openProductDetail={openProductDetail} 
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Shop;

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useProducts } from '../../context/ProductContext';
import { useCart } from '../../context/CartContext';
import { useCurrency } from '../../context/CurrencyContext';
import { FaHeart, FaEye, FaArrowRight, FaShoppingBag, FaStar } from 'react-icons/fa';
import Tilt from 'react-parallax-tilt';
import './Home.css';

const HomeProductCard = ({ product, openProductDetail }) => {
  const { addToCart } = useCart();
  const { formatCurrency } = useCurrency();
  const imageSrc = Array.isArray(product.images) ? product.images[0] : product.images || product.image;
  const isOutOfStock = product.quantity !== undefined && product.quantity <= 0;
  const hasDiscount = product.originalPrice && Number(product.originalPrice) > Number(product.price);
  const navigate = useNavigate();

  return (
    <div className="glass-card product-card group" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div onClick={() => openProductDetail && openProductDetail(product)} className="product-image-container" style={{ margin: 0, borderRadius: 0, height: '250px', background: 'var(--surface-container)', cursor: 'pointer' }}>
        <img src={imageSrc} alt={product.title || product.Name} className="product-image" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        {hasDiscount && (
          <div className="product-badge glass-card" style={{ background: 'rgba(255, 180, 171, 0.2)', color: 'var(--danger)', fontWeight: '600' }}>
            {Math.round(((Number(product.originalPrice) - Number(product.price)) / Number(product.originalPrice)) * 100)}% OFF
          </div>
        )}
      </div>
      
      <div className="product-info" style={{ padding: '24px', textAlign: 'left', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        <h3 className="product-title" style={{ marginBottom: '12px', fontSize: '18px', lineHeight: '1.4' }}>{product.title || product.Name}</h3>
        
        <div className="product-price-wrapper" style={{ display: 'flex', gap: '12px', alignItems: 'baseline', marginBottom: '20px' }}>
          <p className="product-price" style={{ margin: 0, fontSize: '15px', fontWeight: '500', color: 'var(--text-main)', fontFamily: "'JetBrains Mono', monospace" }}>{formatCurrency(product.price)}</p>
          {hasDiscount && (
            <p className="product-old-price" style={{ margin: 0, textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '13px' }}>{formatCurrency(product.originalPrice)}</p>
          )}
        </div>
        
        <div style={{ marginTop: 'auto' }}>
          <button 
            className="add-cart-btn"
            onClick={(e) => {
              e.preventDefault();
              addToCart(product);
            }}
            disabled={isOutOfStock}
            style={{
              width: '100%', padding: '12px', background: isOutOfStock ? 'var(--surface-bright)' : 'var(--primary)',
              color: isOutOfStock ? 'var(--text-muted)' : 'var(--background)',
              border: 'none', borderRadius: 'var(--radius-sm)', fontWeight: '600',
              cursor: isOutOfStock ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center', transition: 'all 0.2s'
            }}
          >
            <FaShoppingBag />
            {isOutOfStock ? "Out of Stock" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
};

const Home = ({ openProductDetail }) => {
  const { allProducts, categories } = useProducts();
  const { addToCart } = useCart();
  const { formatCurrency } = useCurrency();

  // Extract a few featured products for the slider
  const featuredProducts = allProducts.filter(p => p.type === 'featured').slice(0, 4);
  // Get the most recently added products for new arrivals
  const newArrivals = allProducts.filter(p => p.type === 'new').slice(0, 4);

  const categoryList = categories && categories.length > 0 ? categories : [];
  const categoryCards = categoryList.map(catObj => {
    const cat = catObj.name;
    const isMatch = p => {
      const pCat = (p.categ || p.category || p.Category || p.type || '').toLowerCase();
      return pCat === cat || (cat === 'phone' && pCat === 'mobile');
    };
    const productForImage = allProducts?.find(isMatch);
    
    // Provide a beautiful dark-themed fallback image with the category name if no product exists
    const fallbackImage = `https://placehold.co/500x500/0f172a/ffffff?text=${cat.toUpperCase()}`;
    
    return {
      name: cat,
      title: cat.toUpperCase(),
      image: catObj.image ? catObj.image : (productForImage ? (Array.isArray(productForImage.images) ? productForImage.images[0] : productForImage.images) : fallbackImage),
      count: allProducts?.filter(isMatch).length || 0
    };
  });

  return (
    <div className="home-container">
      {/* Global Atmospheric Elements */}
      <div className="atmospheric-glow glow-primary top-offset-left"></div>
      <div className="atmospheric-glow glow-tertiary bottom-offset-right"></div>

      <main className="main-content">
        {/* Hero Section */}
        <section className="stitch-hero">
          {/* Hero Image Background */}
          <div className="stitch-hero-bg-container">
            <div className="stitch-hero-gradient-overlay-r"></div>
            <div className="stitch-hero-gradient-overlay-t"></div>
            <img 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCWfy43yiTlluGiqgNVOcrR9nH5bJm6qMpM0nr-Fdydr7j-3kQMX_UbZo_3y1lY5pH4fqgW_WLwnK5A0IaEcvApkp4nHyiwHF_ikRIlViKQtHncQYVviq24-sHhTgpFkD7XynYgad12fflkIci2NDLd-6EtDlWEeA2svQqFD8EevH68yStvz0clfuv2N77oB3SAch62xDm_4Apinis9pZtiDy9ShNqnLzmPsdjcSmrKM3cUbuSi4T-zslRW9onaEaQBM52TbEOYSUo" 
              alt="Obsidian Hero" 
              className="stitch-hero-bg-image"
            />
          </div>
          
          <div className="max-w-container-max mx-auto px-margin stitch-hero-wrapper">
            <div className="stitch-hero-content">
              <div className="stitch-hero-text">
                <span className="stitch-hero-eyebrow">The Aether Series</span>
                <h1 className="stitch-hero-title">
                  THE FUTURE OF TECH, <br/>
                  <span className="stitch-hero-title-italic">DEFINED.</span>
                </h1>
                <p className="stitch-hero-desc">
                  Experience the pinnacle of digital craftsmanship. A seamless fusion of obsidian aesthetics and quantum-ready performance for the modern visionary.
                </p>
              </div>
              
              <div className="stitch-hero-actions">
                <Link to="/shop" className="stitch-btn-primary group">
                  <span className="relative z-10">Shop Now</span>
                  <div className="stitch-btn-hover-overlay"></div>
                </Link>
              </div>
            </div>
          </div>
          
          {/* Side Scroll Indicator */}
          <div className="stitch-scroll-indicator">
            <span className="stitch-scroll-text">SCROLL</span>
            <div className="stitch-scroll-line"></div>
          </div>
        </section>

        {/* Featured Products Grid */}
        {featuredProducts.length > 0 && (
          <section className="featured-section px-margin">
            <div className="max-w-container-max mx-auto">
              <div className="section-header" style={{ marginTop: '4rem' }}>
                <div>
                  <h2 className="section-title">FEATURED PRODUCTS</h2>
                  <p className="section-subtitle">Discover our hand-picked selection of premium devices.</p>
                </div>
                <Link to="/shop" className="view-all-link group">
                  VIEW ALL <FaArrowRight className="group-hover-translate" />
                </Link>
              </div>
              <div className="new-arrivals-grid">
                {featuredProducts.map((product) => (
                  <HomeProductCard key={product.id} product={product} openProductDetail={openProductDetail} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Categories Grid */}
        <section className="featured-section bg-surface-lowest px-margin">
          <div className="max-w-container-max mx-auto">
            <div className="section-header">
              <div>
                <h2 className="section-title">SHOP BY CATEGORY</h2>
                <p className="section-subtitle">Explore our flagship instruments of precision by category.</p>
              </div>
              <Link to="/categories" className="view-all-link group">
                VIEW ALL <FaArrowRight className="group-hover-translate" />
              </Link>
            </div>
            
            <div className="featured-grid">
              {categoryCards.slice(0, 4).map((cat, idx) => {
                return (
                  <div key={idx} className="glass-card product-card group">
                    <Link to={`/category/${cat.name}`} className="product-image-container">
                      <img 
                        src={cat.image} 
                        alt={cat.title} 
                        className="product-image"
                      />
                      <div className="product-badge glass-card">{cat.count} ITEMS</div>
                    </Link>
                    <h3 className="product-title">{cat.title}</h3>
                    <p className="product-desc line-clamp-1">Explore our premium selection of {cat.title.toLowerCase()}.</p>
                    <div className="product-footer">
                      <span className="product-price" style={{ color: 'var(--text-muted)' }}>Category</span>
                      <Link 
                        to={`/category/${cat.name}`}
                        className="add-to-cart-btn text-outline hover:text-primary transition-colors"
                      >
                        <FaArrowRight size={20} />
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* New Arrivals Grid */}
        {newArrivals.length > 0 && (
          <section className="featured-section px-margin">
            <div className="max-w-container-max mx-auto">
              <div className="section-header">
                <div>
                  <h2 className="section-title">NEW ARRIVALS</h2>
                  <p className="section-subtitle">Be the first to experience our latest cutting-edge technology.</p>
                </div>
                <Link to="/shop" className="view-all-link group">
                  VIEW ALL <FaArrowRight className="group-hover-translate" />
                </Link>
              </div>
              <div className="new-arrivals-grid">
                {newArrivals.map((product) => (
                  <HomeProductCard key={product.id} product={product} openProductDetail={openProductDetail} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Bento Brand Section */}
        <section className="bento-section bg-surface-dim px-margin">
          <div className="max-w-container-max mx-auto">
            <div className="bento-grid">
              {/* Large Feature */}
              <div className="bento-card glass-card bento-large group">
                <div className="bento-content-z10">
                  <span className="bento-eyebrow">PREMIUM TECH</span>
                  <h3 className="bento-title-lg">Flagship Devices</h3>
                  <p className="bento-desc max-w-md">Discover top-tier smartphones and laptops meticulously designed for peak performance and uncompromised style.</p>
                </div>
                <div className="bento-bg-image">
                  <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuB146Mid19cNEdaoJR4TFdkK14IUrEQNG_vE04oNCwhbiBGgH4iARH3Cj0DW0iNivTcDQ4nV1TJZnQxbmMAov9O0Dswtinv71grfMhm3_9LI1oD1Dvi2r-e4p6U9TwbNsmtR5zEYzMsmWNq_WgFCswhcwgGQVaer8S1GxMzHAdeXr4cKoZPyflsgrYyhBCSrG14BtJoW4ptfbeyn9Xpm7k5QG-UEsdeTuuHv0u3jZefy4IkIaGxFFCq2Sa4E6Uc_fw7fIR4QSgh7kY" alt="Premium Tech" />
                </div>
              </div>

              {/* Medium Feature 1 */}
              <div className="bento-card glass-card bento-medium flex-center text-center">
                <span className="material-icon text-tertiary mb-4">local_shipping</span>
                <h4 className="bento-title-md">Fast Delivery</h4>
                <p className="bento-label text-on-surface-variant">Nationwide shipping on all items.</p>
              </div>

              {/* Medium Feature 2 */}
              <div className="bento-card glass-card bento-medium flex-center text-center">
                <span className="material-icon text-secondary mb-4">verified_user</span>
                <h4 className="bento-title-md">Secure Warranty</h4>
                <p className="bento-label text-on-surface-variant">Comprehensive return policy.</p>
              </div>

              {/* Small Feature */}
              <div className="bento-card glass-card bento-small relative overflow-hidden">
                <div className="flex-col-between h-full">
                  <h4 className="bento-title-md">24/7 Support</h4>
                  <p className="bento-label-sm text-on-surface-variant">Always here to help you.</p>
                </div>
                <div className="absolute-icon text-9xl">
                  support_agent
                </div>
              </div>

              {/* Call to Action Row */}
              <div className="bento-card glass-card bento-cta flex-between">
                <div>
                  <h3 className="bento-title-xl mb-2">Upgrade Your Tech</h3>
                  <p className="bento-label text-on-surface-variant">Sign up now for exclusive discounts.</p>
                </div>
                <Link to="/register" className="btn-solid">REGISTER NOW</Link>
              </div>
            </div>
          </div>
        </section>
        {/* Customer Reviews Section */}
        <section className="px-margin" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
          <div className="max-w-container-max mx-auto">
            <div className="section-header">
              <div>
                <h2 className="section-title">CUSTOMER REVIEWS</h2>
                <p className="section-subtitle">See what our community is saying about their experience.</p>
              </div>
            </div>
            
            <div className="new-arrivals-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
              {[
                { name: "Alex M.", role: "Tech Enthusiast", text: "Shop Swift has completely transformed how I upgrade my gear. Fast delivery and pristine packaging!", rating: 5 },
                { name: "Sarah T.", role: "Verified Buyer", text: "The flagship devices here are top-tier. Customer service helped me pick exactly what I needed.", rating: 5 },
                { name: "John D.", role: "Verified Buyer", text: "Unbeatable prices and a very secure warranty. I've recommended this site to all my friends.", rating: 4 },
                { name: "Emily R.", role: "Gadget Lover", text: "Absolutely stunning user interface and the checkout process was seamless. Will buy again!", rating: 5 }
              ].map((review, idx) => (
                <div key={idx} className="glass-card bento-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', gap: '4px', color: '#fbbf24', fontSize: '18px' }}>
                    {[...Array(5)].map((_, i) => (
                      <FaStar key={i} color={i < review.rating ? "#fbbf24" : "var(--border)"} />
                    ))}
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: '1.6', flexGrow: 1, fontStyle: 'italic' }}>
                    "{review.text}"
                  </p>
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--surface-bright)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'var(--text-main)' }}>
                      {review.name.charAt(0)}
                    </div>
                    <div>
                      <h4 style={{ color: 'var(--text-main)', fontSize: '14px', fontWeight: '600', margin: 0 }}>{review.name}</h4>
                      <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{review.role}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>
    </div>
  );
};

export default Home;

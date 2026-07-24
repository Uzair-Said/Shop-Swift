import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../../context/ProductContext';
import { FaArrowRight } from 'react-icons/fa';
import '../Home/Home.css'; // Reusing Home.css for the grid and card styles

const Categories = () => {
  const { allProducts, categories } = useProducts();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const categoryList = categories && categories.length > 0 ? categories : [];
  const categoryCards = categoryList.map(catObj => {
    const cat = catObj.name;
    const isMatch = p => {
      const pCat = (p.categ || p.category || p.Category || p.type || '').toLowerCase();
      return pCat === cat || (cat === 'phone' && pCat === 'mobile');
    };
    const productForImage = allProducts?.find(isMatch);
    
    const fallbackImage = `https://placehold.co/500x500/0f172a/ffffff?text=${cat.toUpperCase()}`;
    
    return {
      name: cat,
      title: cat.toUpperCase(),
      image: catObj.image ? catObj.image : (productForImage ? (Array.isArray(productForImage.images) ? productForImage.images[0] : productForImage.images) : fallbackImage),
      count: allProducts?.filter(isMatch).length || 0
    };
  });

  return (
    <div className="home-container" style={{ minHeight: '100vh', padding: '100px 0 60px' }}>
      <div className="atmospheric-glow glow-primary top-offset-left"></div>
      
      <div className="max-w-container-max mx-auto px-margin">
        <div className="section-header">
          <div>
            <h2 className="section-title">ALL CATEGORIES</h2>
            <p className="section-subtitle">Explore our complete collection of premium tech categories.</p>
          </div>
        </div>
        
        {categoryCards.length > 0 ? (
          <div className="featured-grid">
            {categoryCards.map((cat, idx) => (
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
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--text-muted)' }}>
            <h3>No categories found.</h3>
          </div>
        )}
      </div>
    </div>
  );
};

export default Categories;

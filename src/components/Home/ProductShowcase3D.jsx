import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';

const TiltCard = ({ product, onClick, formatCurrency }) => {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x, y });
  };

  return (
    <motion.div
      ref={cardRef}
      className="showcase3d_card"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setTilt({ x: 0, y: 0 }); setIsHovered(false); }}
      onClick={() => onClick && onClick(product)}
      style={{
        perspective: '800px',
        cursor: 'pointer'
      }}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div
        className="showcase3d_card_inner"
        animate={{
          rotateY: tilt.x * 20,
          rotateX: -tilt.y * 20,
          scale: isHovered ? 1.02 : 1,
        }}
        transition={{ type: 'spring', stiffness: 200, damping: 25 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div className="showcase3d_img_box">
          <img
            src={Array.isArray(product.images) ? product.images[0] : product.images}
            alt={product.Name}
          />
          {/* Shine effect on hover */}
          <motion.div
            className="showcase3d_shine"
            animate={{
              opacity: isHovered ? 0.15 : 0,
              backgroundPosition: `${(tilt.x + 0.5) * 100}% ${(tilt.y + 0.5) * 100}%`,
            }}
          />
        </div>
        <div className="showcase3d_info" style={{ transform: 'translateZ(30px)' }}>
          <h4>{product.Name}</h4>
          <p className="showcase3d_price">{formatCurrency(product.price)}</p>
        </div>
      </motion.div>
    </motion.div>
  );
};

const ProductShowcase3D = ({ products, openProductDetail, formatCurrency }) => {
  if (!products || products.length === 0) return null;

  // Take up to 6 products for the showcase
  const showcaseProducts = products.slice(0, 6);

  return (
    <section className="showcase3d_section">
      <div className="showcase3d_header">
        <motion.span
          className="showcase3d_label"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Interactive
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          Explore in 3D
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          Hover over products to experience our interactive 3D cards
        </motion.p>
      </div>

      <div className="showcase3d_grid">
        {showcaseProducts.map((product, index) => (
          <TiltCard
            key={product.id || index}
            product={product}
            onClick={openProductDetail}
            formatCurrency={formatCurrency}
          />
        ))}
      </div>
    </section>
  );
};

export default ProductShowcase3D;

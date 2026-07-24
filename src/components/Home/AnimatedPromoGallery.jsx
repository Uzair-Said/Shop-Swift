import React, { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';

const AnimatedPromoGallery = () => {
  const containerRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const leftY = useTransform(scrollYProgress, [0, 1], ["12%", "-12%"]);
  const rightY = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const scale = useTransform(scrollYProgress, [0, 0.4, 0.6, 1], [0.92, 1, 1, 0.92]);
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.2, 1, 1, 0.2]);

  return (
    <section
      ref={containerRef}
      className="promo_banner"
      style={{ overflow: 'hidden' }}
    >
      <motion.div
        className="promo_grid_bento"
        style={{
          scale: isMobile ? 1 : scale,
          opacity: isMobile ? 1 : opacity,
        }}
      >
        <motion.div
          className="promo_left"
          style={{ y: isMobile ? 0 : leftY }}
        >
          <img src="images/11.jpg" alt="promo" />
          <div className="promo_text">
            <span className="promo_label">Exclusive</span>
            <h3>Your Style, Delivered.</h3>
            <p>Exclusively Online.</p>
          </div>
        </motion.div>

        <motion.div
          className="promo_right"
          style={{ y: isMobile ? 0 : rightY }}
        >
          <div className="promo_small">
            <img src="images/12.png" alt="promo" />
            <div className="promo_text_small">
              <p className="promo_small_label">Timeless Elegance</p>
              <h4>Accessories collection</h4>
              <Link to="/category/accessory" className="promo_link">Shop Now →</Link>
            </div>
          </div>
          <div className="promo_small">
            <img src="images/13.jpg" alt="promo" />
            <div className="promo_text_small">
              <p className="promo_small_label">Find your perfect pair</p>
              <h4>Explore collection</h4>
              <Link to="/category/watch" className="promo_link">Buy Now →</Link>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default AnimatedPromoGallery;

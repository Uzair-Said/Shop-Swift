import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const AnimatedHero = ({ settings }) => {
  const imageRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!imageRef.current) return;
    const rect = imageRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
  };

  return (
    <section className="hero_section">
      <div className="hero_inner">
        {/* Text Side */}
        <motion.div
          className="hero_content"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.span className="hero_badge" variants={itemVariants}>
            {settings?.storeName || 'Shop Swift'}
          </motion.span>

          <motion.h1 className="hero_title" variants={itemVariants}>
            Apple Watch Series 9
          </motion.h1>

          <motion.p className="hero_subtitle" variants={itemVariants}>
            Smarter. Brighter. Mightier.
          </motion.p>

          <motion.div variants={itemVariants} className="hero_actions">
            <Link to="/shop" className="hero_cta_primary">
              Shop Now
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginLeft: '8px' }}>
                <path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </Link>
            <Link to="/shop" className="hero_cta_secondary">
              Browse All
            </Link>
          </motion.div>
        </motion.div>

        {/* Image Side — 3D tilt on mouse */}
        <motion.div
          className="hero_image_wrapper"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
          ref={imageRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ perspective: '1000px' }}
        >
          <motion.div
            className="hero_image_3d"
            animate={{
              rotateY: mousePos.x * 15,
              rotateX: -mousePos.y * 15,
            }}
            transition={{ type: 'spring', stiffness: 150, damping: 20 }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            <img
              src="images/banner.png"
              alt="Hero Product"
              className="hero_product_img"
            />
            {/* Glow under image */}
            <div className="hero_image_glow" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default AnimatedHero;

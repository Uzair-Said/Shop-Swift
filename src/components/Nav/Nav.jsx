import React, { useState } from "react";
import { LiaShippingFastSolid } from "react-icons/lia";
import { RiMenuSearchLine } from "react-icons/ri";
import { CgLogIn, CgLogOut } from "react-icons/cg";
import { FaUser, FaRegSmile, FaShoppingCart } from "react-icons/fa";
import { FaBars, FaTimes } from "react-icons/fa";

import { Link, useNavigate } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { useSettings } from '../../context/SettingsContext';
import { useProducts } from "../../context/ProductContext";
import { useCurrency } from "../../context/CurrencyContext";
import { useTranslation } from "react-i18next";
import Fuse from "fuse.js";
import "./Nav.css";

const Nav = ({ openProductDetail }) => {
  const { search, setSearch, searchProduct, allProducts } = useProducts();
  const { currency, setCurrency, availableCurrencies, formatCurrency } = useCurrency();
  const { t, i18n } = useTranslation();
  
  const { loginWithRedirect, logout, isAuthenticated } = useAuth0();
  const { settings } = useSettings();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const navigate = useNavigate();

  // Initialize Fuse for fuzzy search
  const fuse = React.useMemo(() => {
    if (!allProducts) return null;
    return new Fuse(allProducts, {
      keys: ["Name", "categ", "detail"],
      threshold: 0.4, // lower threshold means stricter matching
      includeScore: true
    });
  }, [allProducts]);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);
    
    if (val.trim() && fuse) {
      const results = fuse.search(val);
      setSuggestions(results.slice(0, 5).map(result => result.item));
    } else {
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (product) => {
    setIsSearchOpen(false);
    setSearch("");
    setSuggestions([]);
    openProductDetail(product);
    // If not on shop or home, navigate home or shop so modal works
    navigate("/");
  };

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <>
      <div className="header">
        <div className="top_header">
          <div className="icon">
            <FaRegSmile />
          </div>
          <div className="info">
            <p>{settings?.announcementText || "Welcome to Shop Swift - Your Premium Tech Store!"}</p>
          </div>
          <div className="localization-options" style={{ display: 'flex', gap: '15px', marginLeft: 'auto', marginRight: '20px' }}>
            <select 
              value={i18n.language || 'en'} 
              onChange={(e) => i18n.changeLanguage(e.target.value)}
              style={{ background: 'transparent', color: '#fff', border: '1px solid #334155', borderRadius: '4px', padding: '2px 5px', fontSize: '13px', textTransform: 'uppercase' }}
            >
              {(settings?.supportedLanguages || ['en', 'ur']).map(lang => (
                <option key={lang} value={lang} style={{color: '#000'}}>{lang}</option>
              ))}
            </select>
            <select 
              value={currency} 
              onChange={(e) => setCurrency(e.target.value)}
              style={{ background: 'transparent', color: '#fff', border: '1px solid #334155', borderRadius: '4px', padding: '2px 5px', fontSize: '13px' }}
            >
              {availableCurrencies.map(cur => (
                <option key={cur} value={cur} style={{color: '#000'}}>{cur}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="main_header">
          <div className="logo">
            <img src="images/logo.png" alt="logo" />
          </div>
          <button
            type="button"
            className="menu_toggle"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMenuOpen}
            aria-controls="primary-navigation"
          >
            {isMenuOpen ? <FaTimes /> : <FaBars />}
          </button>

          <div
            id="primary-navigation"
            className={`last_header_content ${isMenuOpen ? "open" : ""}`}
          >
            <div className="header_left">
              <div className="nav">
                <ul>
                  <li>
                    <Link to="/" className="link" onClick={closeMenu}>
                      {t("nav.home")}
                    </Link>
                  </li>
                  <li>
                    <Link to="/shop" className="link" onClick={closeMenu}>
                      {t("nav.shop")}
                    </Link>
                  </li>
                  <li>
                    <Link to="/contact" className="link" onClick={closeMenu}>
                      {t("nav.contact")}
                    </Link>
                  </li>
                  {isAuthenticated && (
                    <li>
                      <Link to="/orders" className="link" onClick={closeMenu}>
                        {t("nav.my_orders")}
                      </Link>
                    </li>
                  )}
                  {isAuthenticated && (
                    <li>
                      <Link to="admin" className="link" onClick={closeMenu}>
                        {t("nav.admin")}
                      </Link>
                    </li>
                  )}
                </ul>
              </div>
            </div>

            <div className="header_right">
              <button
                type="button"
                className="icon_action"
                aria-label="Search products"
                title="Search"
                onClick={() => setIsSearchOpen((prev) => !prev)}
              >
                <RiMenuSearchLine />
              </button>
              <Link
                to="/cart"
                className="icon_action"
                onClick={closeMenu}
                aria-label="Go to cart"
                title="Cart"
              >
                <FaShoppingCart />
              </Link>
              {isAuthenticated ? (
                <Link
                  to="/profile"
                  className="icon_action"
                  onClick={closeMenu}
                  aria-label="Go to profile"
                  title="Profile"
                >
                  <FaUser />
                </Link>
              ) : (
                <button
                  type="button"
                  className="icon_action"
                  onClick={() => {
                    closeMenu();
                    loginWithRedirect();
                  }}
                  aria-label="Login"
                  title="Login"
                >
                  <FaUser />
                </button>
              )}
              {isAuthenticated ? (
                <button
                  type="button"
                  className="icon_action"
                  onClick={() => logout({ returnTo: window.location.origin })}
                  aria-label="Logout"
                  title="Logout"
                >
                  <CgLogOut />
                </button>
              ) : (
                <button
                  type="button"
                  className="icon_action"
                  onClick={() => loginWithRedirect()}
                  aria-label="Login"
                  title="Login"
                >
                  <CgLogIn />
                </button>
              )}
            </div>
          </div>
          {isSearchOpen && (
            <div className="search_popover">
              <div className="search_input_wrapper" style={{ position: 'relative' }}>
                <input
                  type="text"
                  value={search}
                  onChange={handleSearchChange}
                  placeholder={t("nav.search_placeholder")}
                  autoFocus
                />
                <button type="button" onClick={() => {
                  setIsSearchOpen(false);
                  setSuggestions([]);
                  searchProduct(navigate);
                }}>
                  <RiMenuSearchLine />
                </button>
                
                {suggestions.length > 0 && (
                  <div className="search_suggestions" style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    background: '#fff',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                    borderRadius: '8px',
                    marginTop: '10px',
                    zIndex: 100,
                    maxHeight: '300px',
                    overflowY: 'auto'
                  }}>
                    {suggestions.map((item) => (
                      <div 
                        key={item.id} 
                        className="suggestion_item"
                        onClick={() => handleSuggestionClick(item)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          padding: '10px 15px',
                          cursor: 'pointer',
                          borderBottom: '1px solid #f1f5f9'
                        }}
                      >
                        <img 
                          src={Array.isArray(item.images) ? item.images[0] : item.images} 
                          alt={item.Name} 
                          style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px', marginRight: '15px' }}
                        />
                        <div>
                          <p style={{ margin: 0, fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>{item.Name}</p>
                          <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>{formatCurrency(item.price)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Nav;

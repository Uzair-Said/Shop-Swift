import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";
import { FaPiggyBank, FaWallet, FaFacebookF, FaTwitter, FaYoutube, FaSquareInstagram } from "react-icons/fa6";
import { MdLocalShipping } from "react-icons/md";
import { FaHeadphonesAlt } from "react-icons/fa";
import { useSettings } from '../../context/SettingsContext';

function Footer() {
  const { settings } = useSettings();
  
  return (
    <>
      <div className="benefits_strip">
        <div className="container">
          <div className="benefits_grid">
            <div className="benefit_item">
              <div className="icon_box">
                <FaPiggyBank />
              </div>
              <div className="detail">
                <h3>Great Saving</h3>
              </div>
            </div>
            <div className="benefit_item">
              <div className="icon_box">
                <MdLocalShipping />
              </div>
              <div className="detail">
                <h3>Free Delivery</h3>
              </div>
            </div>
            <div className="benefit_item">
              <div className="icon_box">
                <FaHeadphonesAlt />
              </div>
              <div className="detail">
                <h3>24/7 support</h3>
              </div>
            </div>
            <div className="benefit_item">
              <div className="icon_box">
                <FaWallet />
              </div>
              <div className="detail">
                <h3>Money back</h3>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="footer">
        <div className="container">
          <div className="footer_intro">
            <div className="logo_footer">
              <img src="images/logo.png" alt="logo" />
            </div>
            <div className="header">
              <p>
                "Thank you for visiting {settings?.storeName || 'Shop Swift'}. For any inquiries or
                assistance, please feel free to contact us. We value your
                feedback and strive to offer excellent customer service. Stay
                connected with us on our social media platforms to keep up with
                the latest updates and offers."
              </p>
              <div className="social_links">
                {settings?.social?.facebook && <a href={settings.social.facebook} target="_blank" rel="noreferrer" className="social_icon"><FaFacebookF /></a>}
                {settings?.social?.twitter && <a href={settings.social.twitter} target="_blank" rel="noreferrer" className="social_icon"><FaTwitter /></a>}
                {settings?.social?.youtube && <a href={settings.social.youtube} target="_blank" rel="noreferrer" className="social_icon"><FaYoutube /></a>}
                {settings?.social?.instagram && <a href={settings.social.instagram} target="_blank" rel="noreferrer" className="social_icon"><FaSquareInstagram /></a>}
              </div>
            </div>
          </div>
          <div className="footer_links">
            <div className="box">
              <h2>Your Account</h2>
              <ul>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/contact">Contact Us</Link></li>
                <li><Link to="/orders">Orders</Link></li>
              </ul>
            </div>
            <div className="box">
              <h2>Products</h2>
              <ul>
                <li><Link to="/shop">All Products</Link></li>
                <li><a href="/#new-arrivals">New Arrivals</a></li>
                <li><a href="/#featured-deals">Featured Deals</a></li>
              </ul>
            </div>
            <div className="box">
              <h2>Contact us</h2>
              <ul>
                <li><a href={`https://maps.google.com/?q=${encodeURIComponent(settings?.address || '')}`} target="_blank" rel="noreferrer">{settings?.address || '1005, Diamond Business Point Pakistan'}</a></li>
                <li><a href={`tel:${settings?.supportPhone || '+92315211009'}`}>{settings?.supportPhone || '+92 300 1234567'}</a></li>
                <li><a href={`mailto:${settings?.supportEmail || 'safeer29june@gmail.com'}`}>{settings?.supportEmail || 'safeer29june@gmail.com'}</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <div className="copyright">
        <div className="container">
          <p>© {new Date().getFullYear()} {settings?.storeName || 'Shop Swift'}. All Rights Reserved. Designed by BCS (Hons) 8th Semester Group-39</p>
        </div>
      </div>
    </>
  );
}

export default Footer;

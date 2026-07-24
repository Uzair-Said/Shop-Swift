import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const SettingsContext = createContext();

export const useSettings = () => useContext(SettingsContext);

const defaultSettings = {
  storeName: 'Shop Swift',
  announcementText: 'Free shipping when shopping up to Rs. 1000',
  supportEmail: 'support@shopswift.com',
  supportPhone: '+92 (300) 123-4567',
  address: '123 E-Commerce Blvd, Tech City, 10011',
  social: {
    facebook: '#',
    twitter: '#',
    instagram: '#',
    youtube: '#'
  },
  hero: {
    title: 'Apple Watch Series 9',
    subtitle: 'Smarter. Brighter. Mightier.',
    buttonText: 'Shop Now',
    image: 'image/slider-img.png', // Fallback to local image
    link: '/shop'
  },
  shippingRate: 150,
  admins: ['uzair@gmail.com', 'uzairkhn0912@gmail.com'], // Fallback initial admins
  exchangeRates: { PKR: 1, USD: 0.0036, EUR: 0.0033, GBP: 0.0028 },
  currencySymbols: { PKR: 'Rs.', USD: '$', EUR: '€', GBP: '£' },
  supportedLanguages: ['en', 'ur'],
  lowStockThreshold: 5
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await api.getSettings();
        if (data && Object.keys(data).length > 0) {
          setSettings({
            ...defaultSettings,
            ...data,
            social: { ...defaultSettings.social, ...(data.social || {}) },
            hero: { ...defaultSettings.hero, ...(data.hero || {}) },
            admins: Array.isArray(data.admins) ? data.admins : (typeof data.admins === 'string' ? data.admins.split(',').map(s => s.trim()) : defaultSettings.admins),
            exchangeRates: data.exchangeRates || defaultSettings.exchangeRates,
            currencySymbols: data.currencySymbols || defaultSettings.currencySymbols,
            supportedLanguages: data.supportedLanguages || defaultSettings.supportedLanguages,
            lowStockThreshold: data.lowStockThreshold !== undefined ? Number(data.lowStockThreshold) : defaultSettings.lowStockThreshold
          });
        }
      } catch (error) {
        console.error('Failed to fetch settings from API:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
};

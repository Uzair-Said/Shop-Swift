import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSettings } from './SettingsContext';

const CurrencyContext = createContext();

export const useCurrency = () => {
  return useContext(CurrencyContext);
};

export const CurrencyProvider = ({ children }) => {
  const { settings } = useSettings();
  const [currency, setCurrency] = useState(() => {
    return localStorage.getItem('app_currency') || 'PKR';
  });

  const defaultRates = { PKR: 1, USD: 0.0036, EUR: 0.0033, GBP: 0.0028 };
  const [exchangeRates, setExchangeRates] = useState(settings?.exchangeRates || defaultRates);
  const currencySymbols = settings?.currencySymbols || { PKR: 'Rs.', USD: '$', EUR: '€', GBP: '£' };

  useEffect(() => {
    localStorage.setItem('app_currency', currency);
  }, [currency]);

  const currencySymbolsStr = JSON.stringify(settings?.currencySymbols);
  const exchangeRatesStr = JSON.stringify(settings?.exchangeRates);

  useEffect(() => {
    let isMounted = true;
    const fetchLiveRates = async () => {
      try {
        const res = await fetch('https://open.er-api.com/v6/latest/PKR');
        const data = await res.json();
        if (data && data.result === 'success' && isMounted) {
          const currentSymbols = settings?.currencySymbols || { PKR: 'Rs.', USD: '$', EUR: '€', GBP: '£' };
          const supported = Object.keys(currentSymbols);
          const liveRates = {};
          supported.forEach(c => {
            if (data.rates[c] !== undefined) {
              liveRates[c] = data.rates[c];
            }
          });
          setExchangeRates(liveRates);
        }
      } catch (error) {
        console.error("Failed to fetch live exchange rates:", error);
        if (isMounted) {
          setExchangeRates(settings?.exchangeRates || defaultRates);
        }
      }
    };

    fetchLiveRates();
    // Update rates every hour
    const intervalId = setInterval(fetchLiveRates, 60 * 60 * 1000);
    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [currencySymbolsStr, exchangeRatesStr]);

  // Helper function to format numbers based on currency and locale
  const formatCurrency = (amountInPKR) => {
    if (!amountInPKR || isNaN(amountInPKR)) return `${currencySymbols[currency]} 0`;

    const convertedAmount = Number(amountInPKR) * exchangeRates[currency];
    
    // Format based on currency
    if (currency === 'PKR') {
      // PKR usually doesn't show decimals
      return `${currencySymbols[currency]} ${Math.round(convertedAmount).toLocaleString('en-PK')}`;
    } else {
      // USD, EUR, GBP usually show 2 decimal places
      return `${currencySymbols[currency]}${convertedAmount.toFixed(2).toLocaleString()}`;
    }
  };

  const value = {
    currency,
    setCurrency,
    formatCurrency,
    availableCurrencies: Object.keys(exchangeRates)
  };

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
};

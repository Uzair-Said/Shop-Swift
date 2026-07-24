import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/index.css";
import { Auth0Provider } from '@auth0/auth0-react';
import { BrowserRouter, useNavigate } from "react-router-dom";
import * as serviceWorkerRegistration from './serviceWorkerRegistration';
import { SettingsProvider } from './context/SettingsContext';
import { ProductProvider } from './context/ProductContext';
import { CartProvider } from './context/CartContext';
import { UserProvider } from './context/UserContext';
import { CurrencyProvider } from './context/CurrencyContext';
import './i18n';

const Auth0ProviderWithRedirectCallback = ({ children }) => {
  const navigate = useNavigate();
  
  const onRedirectCallback = (appState) => {
    navigate(appState?.returnTo || window.location.pathname);
  };

  return (
    <Auth0Provider
      domain="dev-i4fae0g8ypevjsbj.us.auth0.com"
      clientId="87BacIdt2MGWBrZgexVC2tL7yGzj9f5F"
      onRedirectCallback={onRedirectCallback}
      authorizationParams={{
        redirect_uri: window.location.origin
      }}
    >
      {children}
    </Auth0Provider>
  );
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <BrowserRouter>
    <Auth0ProviderWithRedirectCallback>
      <SettingsProvider>
        <UserProvider>
          <CurrencyProvider>
            <ProductProvider>
              <CartProvider>
                <App />
              </CartProvider>
            </ProductProvider>
          </CurrencyProvider>
        </UserProvider>
      </SettingsProvider>
    </Auth0ProviderWithRedirectCallback>
  </BrowserRouter>
);

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://cra.link/PWA
serviceWorkerRegistration.register();

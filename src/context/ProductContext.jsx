import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import Fuse from "fuse.js";
import { useNavigate } from "react-router-dom";

const ProductContext = createContext();

export const useProducts = () => {
  return useContext(ProductContext);
};

export const ProductProvider = ({ children }) => {
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [shop, setShop] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch all products initially
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const [productsData, categoriesData] = await Promise.all([
          api.getProducts(),
          api.getCategories()
        ]);

        const apiProducts = productsData ? Object.keys(productsData).map((key) => ({ id: key, ...productsData[key] })) : [];
        setAllProducts(apiProducts);
        setShop(apiProducts);

        const apiCategories = categoriesData ? Object.keys(categoriesData).map((key) => ({ id: key, ...categoriesData[key] })) : [];
        apiCategories.sort((a, b) => (a.order || 0) - (b.order || 0));
        setCategories(apiCategories);
      } catch (error) {
        console.error("Failed to fetch products from API:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Filter products by search term
  const searchProduct = (navigateCallback) => {
    if (!search.trim()) {
      alert("Please enter something to search.");
      setShop(allProducts);
      return;
    }
    
    const fuse = new Fuse(allProducts, {
      keys: ["Name", "categ", "detail"],
      threshold: 0.4,
      includeScore: true
    });

    const results = fuse.search(search);
    const filtered = results.map(result => result.item);

    setShop(filtered);
    if (navigateCallback) navigateCallback("/shop");
  };

  // Filter products by category
  const filterByCategory = (category) => {
    if (category === 'All' || !category) {
      setShop(allProducts);
      return;
    }
    const filterResult = allProducts.filter((product) => product.categ === category);
    setShop(filterResult);
  };

  const value = {
    allProducts,
    categories,
    shop,
    setShop,
    search,
    setSearch,
    searchProduct,
    filterByCategory,
    loading
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
};

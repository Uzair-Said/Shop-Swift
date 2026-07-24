import React from "react";
import { Route, Routes } from "react-router-dom";
import Home from "../pages/Home/Home";
import Shop from "../pages/Shop/Shop";
import Cart from "../pages/Cart/Cart";
import Contact from "../pages/Contact/Contact";
import AdminAddProduct from "../pages/Admin/Admin";
import PaymentPage from "../pages/Payment/PaymentPage";
import RequireAuth from "./RequireAuth";
import UserOrders from "../pages/Orders/UserOrders";
import Category from "../pages/Category/Category";
import Categories from "../pages/Categories/Categories";
import Profile from "../pages/Profile/Profile";

const AppRoutes = ({
  openProductDetail,
}) => {
  return (
    <>
      <Routes>
        <Route
          path="/"
          element={
            <Home 
              openProductDetail={openProductDetail} 
            />
          }
        />
        <Route
          path="shop"
          element={
            <Shop
              openProductDetail={openProductDetail}
            />
          }
        />
        <Route path="cart" element={<Cart />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin" element={<AdminAddProduct />} />
        <Route
          path="/pay"
          element={
            <RequireAuth>
              <PaymentPage />
            </RequireAuth>
          }
        />
        <Route
          path="/orders"
          element={
            <RequireAuth>
              <UserOrders />
            </RequireAuth>
          }
        />
        <Route
          path="/category/:categoryName"
          element={
            <Category
              openProductDetail={openProductDetail}
            />
          }
        />
        <Route
          path="/categories"
          element={<Categories />}
        />
        <Route
          path="/profile"
          element={
            <RequireAuth>
              <Profile />
            </RequireAuth>
          }
        />
      </Routes>
    </>
  );
};
export default AppRoutes;

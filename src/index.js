/*!

=========================================================
* Now UI Kit PRO React - v1.5.2
=========================================================

* Product Page: https://www.creative-tim.com/product/now-ui-kit-pro-react
* Copyright 2023 Creative Tim (http://www.creative-tim.com)

* Coded by Creative Tim

=========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

*/
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Route, Navigate, Routes } from "react-router-dom";
import { AuthProvider } from "context/AuthContext";

// styles
import "assets/css/bootstrap.min.css";
import "assets/scss/now-ui-kit.scss?v=1.5.0";
import "assets/demo/demo.css?v=1.5.0";
import "assets/demo/react-demo.css?v=1.5.0";
import "assets/demo/nucleo-icons-page-styles.css?v=1.5.0";
// pages
import AboutUs from "views/examples/AboutUs.js";
import BlogPost from "views/examples/BlogPost.js";
import BlogPosts from "views/examples/BlogPosts.js";
import ContactUs from "views/examples/ContactUs.js";
import Ecommerce from "views/examples/Ecommerce.js";
import Index from "views/Index.js";
import LandingPage from "views/examples/LandingPage.js";
import LoginPage from "views/examples/LoginPage.js";
import NucleoIcons from "views/NucleoIcons.js";
import Presentation from "views/Presentation.js";
import Pricing from "views/examples/Pricing.js";
import ProductPage from "views/examples/ProductPage.js";
import ProfilePage from "views/examples/ProfilePage.js";
import Sections from "views/Sections.js";
import SignupPage from "views/examples/SignupPage.js";
// certification platform pages
import CertificationLanding from "views/CertificationLanding.js";
import CertificationLogin from "views/CertificationLogin.js";
import CertificationDashboard from "views/CertificationDashboard.js";
import CertificationProfile from "views/CertificationProfile.js";
import AdminDashboard from "views/AdminDashboard.js";
// others

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <BrowserRouter>
    <AuthProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/certification-login" element={<CertificationLogin />} />
        <Route path="/certification-dashboard" element={<CertificationDashboard />} />
        <Route path="/certification-profile/:userId" element={<CertificationProfile />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="/blog-post" element={<BlogPost />} />
        <Route path="/blog-posts" element={<BlogPosts />} />
        <Route path="/contact-us" element={<ContactUs />} />
        <Route path="/e-commerce" element={<Ecommerce />} />
        <Route path="/index" element={<Index />} />
        <Route path="/certification-landing" element={<CertificationLanding />} />
        <Route path="/login-page" element={<LoginPage />} />
        <Route path="/nucleo-icons" element={<NucleoIcons />} />
        <Route path="/presentation" element={<Presentation />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/product-page" element={<ProductPage />} />
        <Route path="/profile-page" element={<ProfilePage />} />
        <Route path="/sections" element={<Sections />} />
        <Route path="/sign-up" element={<SignupPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  </BrowserRouter>
);

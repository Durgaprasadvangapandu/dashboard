"use client";

import { createContext, useContext, useState } from "react";

const ApiContext = createContext();

export const ApiProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "https://backend.cycleofsamsara.com/api"; // Update with your backend URL

  // Helper function for API requests
  const apiRequest = async (
    endpoint,
    method = "GET",
    body = null,
    auth = false
  ) => {
    const token = localStorage.getItem("token");

    if (auth && !token) {
      // Handle case when token is missing (redirect, show error, etc.)
      console.error("Token is missing or expired");
      return { error: "Authentication required" };
    }

    const headers = {
      "Content-Type": "application/json",
      ...(auth && { "auth-token": token }), // Add token only if auth is true
    };

    const options = {
      method,
      headers,
      credentials: "include",
    };

    if (body) options.body = JSON.stringify(body);

    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    return response.json();
  };

  const apiRequest2 = async (
    endpoint,
    method = "GET",
    body = null,
    auth = false
  ) => {
    const token = localStorage.getItem("token");

    if (auth && !token) {
      // Handle case when token is missing (redirect, show error, etc.)
      console.error("Token is missing or expired");
      return { error: "Authentication required" };
    }

    const headers = {
      ...(auth && { "auth-token": token }),
    };

    const options = {
      method,
      headers,
      credentials: "include",
    };

    if (body) options.body = body;

    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    return response.json();
  };

  // Authentication
  const registerUser = (data) => apiRequest("/users/register", "POST", data);

  const loginUser = async (data) => {
    try {
      const response = await apiRequest("/users/login", "POST", data);
      console.log(response);

      if (response.token) {
        localStorage.setItem("token", response.token);

        localStorage.setItem("user", JSON.stringify(response.user));

        return { success: true, data: response };
      } else {
        return { success: false, error: response.message || "Login failed" };
      }
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, error: "An error occurred during login" };
    }
  };

  const logoutUser = () => apiRequest("/users/logout", "POST");
  const sendOtptoPhoneNumber = (data) =>
    apiRequest("/users/phone", "POST", data, true);
  const verifyPhoneNumberOtp = (data) =>
    apiRequest("/users/verify", "POST", data);
  const verifyEmail = (token) =>
    apiRequest(`/users/verify-email/${token}`, "GET");

  // User Profile
  const getUserProfile = () => apiRequest("/users/profile", "GET", null, true);
  // const getallUser = () => apiRequest("/users/", "GET", null, true);
  const getallUser = (query = {}) => {
    const queryParams = new URLSearchParams();

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, String(value));
      }
    });

    const queryString = queryParams.toString()
      ? `?${queryParams.toString()}`
      : "";
    return apiRequest(`/users${queryString}`, "GET", null, true);
  };
  const getOtherUserProfile = (id) => apiRequest(`/users/other/${id}`, "GET");
  const followUser = (id) =>
    apiRequest(`/users/follow/${id}`, "POST", null, true);
  const unfollowUser = (id) =>
    apiRequest(`/users/unfollow/${id}`, "POST", null, true);
  const updateUserProfile = (data) => apiRequest("/profile", "PUT", data, true);
  const sellerRequest = (data) =>
    apiRequest("/users/request-seller", "POST", data, true);

  // Role Management
  const makeSeller = (id) =>
    apiRequest(`/users/make-seller/${id}`, "PUT", null, true);
  const makeAdmin = (id) =>
    apiRequest(`/users/make-admin/${id}`, "PUT", null, true);

  // Categories
  const getCategories = () => apiRequest("/category", "GET");
  const createCategory = (data) => apiRequest("/category", "POST", data, true);
  const getCategoriesByHierarchy = (hierarchy = []) => {
    const queryParams = hierarchy.length
      ? `?hierarchy=${encodeURIComponent(hierarchy.join(","))}`
      : "";
    return apiRequest(`/category/category${queryParams}`, "GET");
  };
  const updateCategory = (id, data) =>
    apiRequest(`/category/${id}`, "PUT", data, true);
  const deleteCategory = (id) =>
    apiRequest(`/category/${id}`, "DELETE", null, true);

  // Brands Api
  const getAllBrands = () => apiRequest("/brand", "GET");
  const getBrandById = (id) => apiRequest(`/brand/${id}`, "GET");

  // Condiitons Api
  const getAllConditions = () => apiRequest("/condition", "GET");

  // Color Api
  const getAllColor = () => apiRequest("/color", "GET");

  // Products
  const getProducts = (query = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, String(value));
      }
    });
    const queryString = queryParams.toString()
      ? `?${queryParams.toString()}`
      : "";
    return apiRequest(`/products/admin${queryString}`, "GET", null, true);
  };
  const getProductById = (id) => apiRequest(`/products/${id}`, "GET");
  const createProduct = (data) => apiRequest2("/products", "POST", data, true);
  const updateProduct = (id, data) =>
    apiRequest(`/products/admin/${id}`, "PUT", data, true);
  const deleteProduct = (id) =>
    apiRequest(`/products/${id}`, "DELETE", null, true);

  // CSV download for products
  const getProductsCsv = async (query = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, String(value));
      }
    });
    const queryString = queryParams.toString()
      ? `?${queryParams.toString()}`
      : "";
    const token = localStorage.getItem("token");
    const headers = {
      ...(token && { "auth-token": token }),
    };
    const response = await fetch(
      `${API_BASE_URL}/products/admin/csv${queryString}`,
      {
        method: "GET",
        headers,
        credentials: "include",
      }
    );
    if (!response.ok) throw new Error("Failed to download CSV");
    return response.blob();
  };

  // Cart
  const getCart = () => apiRequest("/cart", "GET", null, true);

  // Testimonials
  const getAllTestimonials = () => apiRequest("/testimonials", "GET");
  const createTestimonial = (data) =>
    apiRequest("/testimonials", "POST", data, true);
  const deleteTestimonial = (id) =>
    apiRequest(`/testimonials/${id}`, "DELETE", null, true);

  // Texts
  const getAllTexts = () => apiRequest("/texts", "GET");
  const addText = (data) => apiRequest("/texts", "POST", data, true);
  const updateText = (id, data) =>
    apiRequest(`/texts/${id}`, "PUT", data, true);
  const deleteText = (id) => apiRequest(`/texts/${id}`, "DELETE", null, true);

  // Images
  const getAllImages = () => apiRequest("/banner", "GET");
  const getImagesByTags = (tag, name) =>
    apiRequest(`/banner/tags?${tag}=${name}`, "GET");
  const addImage = (data) => apiRequest2("/banner", "POST", data, true);
  const updateImage = (data) => apiRequest2("/banner", "PUT", data, true);
  const deleteImage = (data) => apiRequest(`/banner`, "DELETE", data, true);

  // Coupons
  const getAllCoupons = (params) => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          queryParams.append(key, value.toString());
        }
      });
    }
    const queryString = queryParams.toString();
    const url = queryString ? `/coupons?${queryString}` : "/coupons";
    return apiRequest(url, "GET", null, true);
  };

  const createCoupon = (data) => apiRequest("/coupons", "POST", data, true);
  const updateCoupon = (id, data) =>
    apiRequest(`/coupons/${id}`, "PUT", data, true);
  const deleteCoupon = (id) =>
    apiRequest(`/coupons/${id}`, "DELETE", null, true);

  // Orders Api

  const getAllOrders = (queryParams = {}) => {
    const buildQueryString = (params) => {
      const searchParams = new URLSearchParams();
      Object.keys(params).forEach((key) => {
        if (
          params[key] !== undefined &&
          params[key] !== null &&
          params[key] !== ""
        ) {
          searchParams.append(key, params[key]);
        }
      });

      const queryString = searchParams.toString();
      return queryString ? `?${queryString}` : "";
    };
    const queryString = buildQueryString(queryParams);
    return apiRequest(`/orders/admin/all${queryString}`, "GET", null, true);
  };
  const getOrderById = (id) => apiRequest(`/orders/${id}`, "GET", null, true);

  const getAllTransactions = (options = {}) => {
    const {
      page = 1,
      limit = 20,
      status = null,
      type = null,
      userId = null,
      startDate = null,
      endDate = null,
    } = options;

    // Build query parameters
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    // Add optional filters
    if (status && status !== "all") queryParams.append("status", status);
    if (type && type !== "all") queryParams.append("type", type);
    if (userId) queryParams.append("userId", userId);
    if (startDate) queryParams.append("startDate", startDate);
    if (endDate) queryParams.append("endDate", endDate);

    return apiRequest(
      `/transactions/?${queryParams.toString()}`,
      "GET",
      null,
      true
    );
  };

  const getAllPendingWithdrawals = async (page) =>
    apiRequest(
      `/escrow/admin/pending-withdrawals?page=${page}&limit=20`,
      "GET",
      null,
      true
    );

  const processWithdrawal = async (transactionId, approve) =>
    apiRequest(
      `/escrow/admin/process-payout/${transactionId}`,
      "POST",
      { approve },
      true
    );

  const getDashboardStats = () =>
    apiRequest(`/admin/dashboard/stats`, "GET", null, true);
  const getDashboardAdvanceStats = () =>
    apiRequest(`/admin/dashboard/advanced-stats`, "GET", null, true);

  return (
    <ApiContext.Provider
      value={{
        user,
        setUser,
        registerUser,
        loginUser,
        logoutUser,
        sendOtptoPhoneNumber,
        verifyPhoneNumberOtp,
        verifyEmail,
        getUserProfile,
        getallUser,
        getOtherUserProfile,
        followUser,
        unfollowUser,
        updateUserProfile,
        sellerRequest,
        makeSeller,
        makeAdmin,
        getCategories,
        getCategoriesByHierarchy,
        createCategory,
        updateCategory,
        deleteCategory,
        getAllBrands,
        getBrandById,
        getAllConditions,
        getAllColor,
        getProducts,
        getProductById,
        createProduct,
        updateProduct,
        deleteProduct,
        getCart,
        getAllTestimonials,
        createTestimonial,
        deleteTestimonial,
        getAllTexts,
        addText,
        updateText,
        deleteText,
        getAllImages,
        getImagesByTags,
        addImage,
        updateImage,
        deleteImage,
        getAllCoupons,
        createCoupon,
        updateCoupon,
        deleteCoupon,
        getAllOrders,
        getOrderById,
        getProductsCsv,
        getAllTransactions,
        getAllPendingWithdrawals,
        processWithdrawal,
        getDashboardStats,
        getDashboardAdvanceStats,
      }}
    >
      {children}
    </ApiContext.Provider>
  );
};

export const useApi = () => useContext(ApiContext);

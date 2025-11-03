import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError
} from "@reduxjs/toolkit/query";
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

// Get API URL from environment
const API_BASE_URL = Constants.expoConfig?.extra?.API_BASE_URL || 'http://localhost:3001';

// Base query with authentication
const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const baseQuery = fetchBaseQuery({
    baseUrl: API_BASE_URL,
    credentials: 'include',
    prepareHeaders: async (headers) => {
      try {
        // Get access token from SecureStore
        const accessToken = await SecureStore.getItemAsync('access_token');
        
        if (accessToken) {
          headers.set("Authorization", `Bearer ${accessToken}`);
        }
      } catch (error) {
        console.warn('Cannot get auth token:', error);
      }
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  });

  // Call baseQuery
  const result = await baseQuery(args, api, extraOptions);

  // Handle 401 errors
  if (result.error && result.error.status === 401) {
    // Clear token and redirect to login
    await SecureStore.deleteItemAsync('access_token');
    // Note: Navigation will be handled by auth context
  }

  return result;
};

export const api = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithAuth,
  tagTypes: [
    "User",
    "Order",
    "OrderItem",
    "Menu",
    "MenuItem",
    "Category",
    "Restaurant",
    "Reservation",
    "Table",
    "Ingredient",
    "Recipe",
    "Delivery",
    "Cart"
  ],
  endpoints: (build) => ({
    // ============= AUTH =============
    getMe: build.query({
      query: () => "/auth/me",
      providesTags: ["User"],
    }),

    // ============= USERS =============
    getAllUsers: build.query({
      query: () => "/users",
      providesTags: ["User"],
    }),

    getUserById: build.query({
      query: (id) => `/users/${id}`,
      providesTags: (_result, _error, id) => [{ type: "User", id }],
    }),

    updateUser: build.mutation({
      query: ({ id, ...data }) => ({
        url: `/users/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "User", id },
        "User",
      ],
    }),

    // ============= ORDERS =============
    getAllOrders: build.query({
      query: () => "/orders",
      providesTags: ["Order"],
    }),

    getMyOrders: build.query({
      query: () => "/orders/my-orders",
      providesTags: ["Order"],
    }),

    getOrderById: build.query({
      query: (id) => `/orders/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Order", id }],
    }),

    createOrder: build.mutation({
      query: (data) => ({
        url: "/orders",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Order"],
    }),

    updateOrder: build.mutation({
      query: ({ id, ...data }) => ({
        url: `/orders/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Order", id },
        "Order",
      ],
    }),

    updateOrderStatus: build.mutation({
      query: ({ id, status }) => ({
        url: `/orders/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Order", id },
        "Order",
      ],
    }),

    deleteOrder: build.mutation({
      query: (id) => ({
        url: `/orders/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Order"],
    }),

    // ============= DELIVERY ORDERS =============
    getDeliveryOrders: build.query({
      query: () => "/orders/delivery/assigned",
      providesTags: ["Delivery"],
    }),

    updateDeliveryStatus: build.mutation({
      query: ({ orderId, status, location }) => ({
        url: `/orders/${orderId}/delivery-status`,
        method: "PATCH",
        body: { status, location },
      }),
      invalidatesTags: ["Delivery", "Order"],
    }),

    // ============= MENU ITEMS =============
    getAllMenuItems: build.query({
      query: () => "/menu-items",
      providesTags: ["MenuItem"],
    }),

    getMenuItemById: build.query({
      query: (id) => `/menu-items/${id}`,
      providesTags: (_result, _error, id) => [{ type: "MenuItem", id }],
    }),

    searchMenuItems: build.query({
      query: (searchTerm) => `/menu-items/search?q=${searchTerm}`,
      providesTags: ["MenuItem"],
    }),

    // ============= RESTAURANTS =============
    getAllRestaurants: build.query({
      query: () => "/restaurants",
      providesTags: ["Restaurant"],
    }),

    getRestaurantById: build.query({
      query: (id) => `/restaurants/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Restaurant", id }],
    }),

    // ============= RESERVATIONS =============
    getReservations: build.query({
      query: () => "/reservations",
      providesTags: ["Reservation"],
    }),

    getMyReservations: build.query({
      query: () => "/reservations/my-reservations",
      providesTags: ["Reservation"],
    }),

    getReservationById: build.query({
      query: (id) => `/reservations/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Reservation", id }],
    }),

    createReservation: build.mutation({
      query: (data) => ({
        url: "/reservations",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Reservation"],
    }),

    updateReservation: build.mutation({
      query: ({ id, ...data }) => ({
        url: `/reservations/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Reservation", id },
        "Reservation",
      ],
    }),

    updateReservationStatus: build.mutation({
      query: ({ id, status }) => ({
        url: `/reservations/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Reservation", id },
        "Reservation",
      ],
    }),

    cancelReservation: build.mutation({
      query: (id) => ({
        url: `/reservations/${id}/cancel`,
        method: "PATCH",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Reservation", id },
        "Reservation",
      ],
    }),

    checkAvailability: build.mutation({
      query: (data) => ({
        url: "/reservations/check-availability",
        method: "POST",
        body: data,
      }),
    }),

    // ============= TABLES =============
    getAllTables: build.query({
      query: () => "/tables",
      providesTags: ["Table"],
    }),

    getAvailableTables: build.query({
      query: ({ date, time, partySize }) => 
        `/tables/available?date=${date}&time=${time}&partySize=${partySize}`,
      providesTags: ["Table"],
    }),

    // ============= CATEGORIES =============
    getAllCategories: build.query({
      query: () => "/categories",
      providesTags: ["Category"],
    }),

    getCategoryById: build.query({
      query: (id) => `/categories/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Category", id }],
    }),
  }),
});

// Export hooks for usage in components
export const {
  // Auth
  useGetMeQuery,
  
  // Users
  useGetAllUsersQuery,
  useGetUserByIdQuery,
  useUpdateUserMutation,
  
  // Orders
  useGetAllOrdersQuery,
  useGetMyOrdersQuery,
  useGetOrderByIdQuery,
  useCreateOrderMutation,
  useUpdateOrderMutation,
  useUpdateOrderStatusMutation,
  useDeleteOrderMutation,
  
  // Delivery
  useGetDeliveryOrdersQuery,
  useUpdateDeliveryStatusMutation,
  
  // Menu Items
  useGetAllMenuItemsQuery,
  useGetMenuItemByIdQuery,
  useSearchMenuItemsQuery,
  
  // Restaurants
  useGetAllRestaurantsQuery,
  useGetRestaurantByIdQuery,
  
  // Reservations
  useGetReservationsQuery,
  useGetMyReservationsQuery,
  useGetReservationByIdQuery,
  useCreateReservationMutation,
  useUpdateReservationMutation,
  useUpdateReservationStatusMutation,
  useCancelReservationMutation,
  useCheckAvailabilityMutation,
  
  // Tables
  useGetAllTablesQuery,
  useGetAvailableTablesQuery,
  
  // Categories
  useGetAllCategoriesQuery,
  useGetCategoryByIdQuery,
} = api;

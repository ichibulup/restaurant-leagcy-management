import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError
} from "@reduxjs/toolkit/query";
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

// Base query with authentication
const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const baseQuery = fetchBaseQuery({
    baseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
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
  baseQuery: baseQueryWithAuth,
  reducerPath: "api",
  tagTypes: [
    "Auth",
    "User",
    "Restaurant",
    "Order",
    "Menu",
    "Category",
    "Recipe",
    "Inventory",
    "Table",
    "Reservation",
    "Promotion",
    "Voucher",
    "Analytics",
    "Delivery",
    "Feedback",
    "Finance",
    "Marketplace",
    "Notification",
    "Organization",
    "Supply",
    "Wallet"
  ],
  endpoints: (build) => ({
    // ============= AUTH =============
    // Login
    login: build.mutation<any, { identifier: string; password: string; remember_me?: boolean }>({
      query: (data) => ({
        url: "/auth/login",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Auth"],
    }),
    
    // Register
    register: build.mutation<any, {
      firstName: string;
      lastName: string;
      username?: string;
      email: string;
      password: string;
      confirmPassword: string;
      phoneNumber?: string;
      phoneCode?: string;
      termsAccepted: boolean;
      newsletterSubscription?: boolean;
    }>({
      query: (data) => ({
        url: "/auth/register",
        method: "POST",
        body: {
          email: data.email,
          password: data.password,
          username: data.username,
          firstName: data.firstName,
          lastName: data.lastName,
          metadata: {
            firstName: data.firstName,
            lastName: data.lastName,
            username: data.username,
            phoneNumber: data.phoneNumber,
            phoneCode: data.phoneCode,
            newsletterSubscription: data.newsletterSubscription
          }
        },
      }),
      invalidatesTags: ["Auth"],
    }),
    
    // Logout
    logout: build.mutation<any, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      invalidatesTags: ["Auth", "User"],
    }),
    
    // Get current user
    getMe: build.query({
      query: () => "/auth/me",
      providesTags: ["Auth", "User"],
    }),

    // Forgot password
    forgotPassword: build.mutation<any, { email: string }>({
      query: (data) => ({
        url: "/auth/forgot-password",
        method: "POST",
        body: data,
      }),
    }),
    
    // Reset password
    resetPassword: build.mutation<any, { token: string; newPassword: string; confirmPassword: string }>({
      query: (data) => ({
        url: "/auth/reset-password",
        method: "POST",
        body: data,
      }),
    }),
    
    // Change password
    changePassword: build.mutation<any, { currentPassword: string; newPassword: string; confirmNewPassword: string }>({
      query: (data) => ({
        url: "/auth/change-password",
        method: "POST",
        body: data,
      }),
    }),
    
    // Verify email
    verifyEmail: build.mutation<any, { 
      email?: string; 
      token?: string; 
      token_hash?: string; 
      access_token?: string;
      refresh_token?: string;
      type: string 
    }>({
      query: (data) => ({
        url: "/auth/verify-email",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Auth"],
    }),
    
    // Resend verification email
    resendVerificationEmail: build.mutation<any, void>({
      query: () => ({
        url: "/auth/resend-verification",
        method: "POST",
      }),
    }),
    
    // OAuth login
    oauthLogin: build.mutation<any, { provider: string; code?: string; state?: string }>({
      query: (data) => ({
        url: "/auth/oauth",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Auth"],
    }),
    
    // Update profile
    updateProfile: build.mutation<any, {
      firstName?: string;
      lastName?: string;
      username?: string;
      email?: string;
      phoneNumber?: string;
      phoneCode?: string;
      bio?: string;
      dateOfBirth?: string;
      gender?: string;
      avatarUrl?: string;
      coverUrl?: string;
    }>({
      query: (data) => ({
        url: "/auth/profile",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Auth", "User"],
    }),
    
    // Get user sessions
    getUserSessions: build.query<any[], void>({
      query: () => "/auth/sessions",
      providesTags: ["Auth"],
    }),
    
    // Revoke session
    revokeSession: build.mutation<any, { sessionId: string }>({
      query: (data) => ({
        url: "/auth/sessions/revoke",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Auth"],
    }),
    
    // Revoke all sessions
    revokeAllSessions: build.mutation<any, void>({
      query: () => ({
        url: "/auth/sessions/revoke-all",
        method: "POST",
      }),
      invalidatesTags: ["Auth"],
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
    getAllMenuItems: build.query<any, void>({
      query: () => ({
        url: `/menu/item`
      }),
      providesTags: ["Menu"],
    }),

    getMenuItemById: build.query({
      query: (id) => `/menu/item/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Menu", id }],
    }),

    searchMenuItems: build.query({
      query: (searchTerm) => `/menu/item/search?q=${searchTerm}`,
      providesTags: ["Menu"],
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
  // Authentication API Hooks
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useGetMeQuery,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useChangePasswordMutation,
  useVerifyEmailMutation,
  useResendVerificationEmailMutation,
  useOauthLoginMutation,
  useUpdateProfileMutation,
  useGetUserSessionsQuery,
  useRevokeSessionMutation,
  useRevokeAllSessionsMutation,
  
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

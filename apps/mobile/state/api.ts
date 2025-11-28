import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError
} from "@reduxjs/toolkit/query";
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

// Base query with authentication and automatic token refresh
const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const baseQuery = fetchBaseQuery({
    baseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
    credentials: 'include',
    prepareHeaders: async (headers) => {
      headers.set('Content-Type', 'application/json');
      
      // Get tokens from SecureStore
      const accessToken = await SecureStore.getItemAsync('access_token');
      const refreshToken = await SecureStore.getItemAsync('refresh_token');
      
      if (accessToken) {
        // 1. Set Bearer token (cho các middleware check header)
        headers.set('Authorization', `Bearer ${accessToken}`);
      }

      // 2. Set Cookie header thủ công (cho các middleware check cookie như requireAuth)
      // Đây là phần quan trọng để fix lỗi "lần sau không có dữ liệu"
      if (accessToken || refreshToken) {
        const cookieParts = [];
        if (accessToken) cookieParts.push(`access_token=${accessToken}`);
        if (refreshToken) cookieParts.push(`refresh_token=${refreshToken}`);
        
        headers.set('Cookie', cookieParts.join('; '));
        console.log('🍪 api.ts: Attached Cookie header manually');
      } else {
        console.log('⚠️ api.ts: No tokens found in SecureStore');
      }
      
      return headers;
    },
  });

  // Call baseQuery
  const result = await baseQuery(args, api, extraOptions);

  // Handle 401 errors - try to refresh token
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
    login: build.mutation<any, { identifier: string; password: string }>({
      // Sử dụng queryFn thay vì query để có thể custom manual fetch và xử lý headers
      queryFn: async (args, _api, _extraOptions, _baseQuery) => {
        try {
          // 1. Cấu hình URL (Lấy từ logic cũ của bạn)
          const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
          
          // 2. Thực hiện Fetch thủ công
          const response = await fetch(`${baseUrl}/auth/login`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            credentials: 'include', // Quan trọng: cho phép cookies
            body: JSON.stringify(args),
          });

          // 3. Parse JSON body trước để lấy token (Ưu tiên body hơn header trên mobile)
          const result = await response.json();

          // 4. Lưu token từ body (Reliable way)
          if (result.session?.access_token) {
            await SecureStore.setItemAsync('access_token', result.session.access_token);
            console.log('✅ Saved access_token from body to SecureStore');
          }
          if (result.session?.refresh_token) {
            await SecureStore.setItemAsync('refresh_token', result.session.refresh_token);
            console.log('✅ Saved refresh_token from body to SecureStore');
          }

          // 5. Fallback: Xử lý Set-Cookie Header nếu body không có (Logic cũ)
          // Chỉ chạy nếu chưa lưu được token từ body
          const hasSavedToken = result.session?.access_token;
          const setCookieHeader = response.headers.get('set-cookie');
          
          if (!hasSavedToken && setCookieHeader) {
            console.log('📝 Received Set-Cookie header:', setCookieHeader);
            
            const cookies = setCookieHeader.split(',').map((c: any) => c.trim());
            
            for (const cookie of cookies) {
              const [cookiePart] = cookie.split(';');
              const separatorIndex = cookiePart.indexOf('=');
              if (separatorIndex === -1) continue;
              
              const name = cookiePart.substring(0, separatorIndex);
              const value = cookiePart.substring(separatorIndex + 1);
              
              if (name === 'access_token' && value) {
                await SecureStore.setItemAsync('access_token', value);
                console.log('✅ Saved access_token from cookie to SecureStore');
              } else if (name === 'refresh_token' && value) {
                await SecureStore.setItemAsync('refresh_token', value);
                console.log('✅ Saved refresh_token from cookie to SecureStore');
              }
            }
          }

          // 6. Trả về kết quả theo format của RTK Query
          if (response.ok) {
            // Success: trả về object chứa data
            return { data: result };
          } else {
            // Fail logic từ server: trả về error
            return { 
              error: { 
                status: response.status, 
                data: result,
                message: result.message || 'Login failed'
              } as any 
            };
          }

        } catch (error: any) {
          console.error('Login error:', error);
          // Network error hoặc Code error
          return { 
            error: { 
              status: 'CUSTOM_ERROR', 
              error: error.message || 'Login failed',
              data: undefined
            } 
          };
        }
      },
      invalidatesTags: ["Auth"],
    }),
    // login: build.mutation<any, { identifier: string; password: string; remember_me?: boolean }>({
    //   query: (data) => ({
    //     url: "/auth/login",
    //     method: "POST",
    //     credentials: "include",
    //     body: data,
    //   }),
    //   transformResponse: async (response: any) => {
    //     try {
    //       console.log('Login response:', response);
    //       // Save access token to SecureStore for mobile (React Native)
    //       const setCookieHeader = response.headers.get('set-cookie');
    //       // Backend returns accessToken in JSON response for mobile apps
    //       // if (response.authenticated) {
    //       //   try {
    //       //     await SecureStore.setItemAsync('access_token', response.accessToken);
    //       //     if (response.refreshToken) {
    //       //       await SecureStore.setItemAsync('refresh_token', response.refreshToken);
    //       //     }
    //       //     console.log('api.ts login: Saved tokens to SecureStore');
    //       //   } catch (error) {
    //       //     console.error('api.ts login: Failed to save tokens:', error);
    //       //   }
    //       // }
    //       // return response;
    //       if (setCookieHeader) {
    //         console.log('📝 Received Set-Cookie header:', setCookieHeader);
            
    //         // Parse cookies: "access_token=xxx; Path=/; HttpOnly, refresh_token=yyy; Path=/; HttpOnly"
    //         const cookies = setCookieHeader.split(',').map((c: any) => c.trim());
            
    //         for (const cookie of cookies) {
    //           const [cookiePart] = cookie.split(';');
    //           const [name, value] = cookiePart.split('=');
              
    //           if (name === 'access_token' && value) {
    //             await SecureStore.setItemAsync('access_token', value);
    //             // console.log('✅ Saved access_token from cookie to SecureStore');
    //             // setHasAccessToken(true);
    //           } else if (name === 'refresh_token' && value) {
    //             await SecureStore.setItemAsync('refresh_token', value);
    //             // console.log('✅ Saved refresh_token from cookie to SecureStore');
    //           }
    //         }
    //       }

    //       const result = await response.json();
          
    //       if (result.authenticated) {
    //         // Set user state
    //         // setUser(result.user);
    //         // setLoading(false);
    //         return { data: result, error: null };
    //       }
    //       return { data: null, error: { message: result.message || 'Login failed' } };
    //     } catch (error: any) {
    //       console.error('Login error:', error);
    //       return { data: null, error: { message: error.message || 'Login failed' } };
    //     }
    //   },
    //   async onQueryStarted(args, { dispatch, queryFulfilled }) {
    //     try {
    //       const { data } = await queryFulfilled;
    //       // Giả sử server trả về { user, token } trong body JSON
    //       if (data.token) {
    //         await SecureStore.setItemAsync('access_token', data.token);
    //         // Cập nhật trạng thái global nếu cần
    //         // dispatch(authSlice.actions.setToken(data.token)); 
    //       }
    //     } catch (error) {
    //       // Xử lý lỗi đăng nhập
    //     }
    //   },
    //   invalidatesTags: ["Auth"],
    // }),
    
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
      queryFn: async (_args, _api, _extraOptions, _baseQuery) => {
        // 1. Always clear tokens locally first
        try {
          await SecureStore.deleteItemAsync('access_token');
          await SecureStore.deleteItemAsync('refresh_token');
          console.log('api.ts logout: Cleared tokens from SecureStore');
        } catch (error) {
          console.error('api.ts logout: Failed to clear tokens:', error);
        }

        // 2. Call server logout
        try {
          const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
          const response = await fetch(`${baseUrl}/auth/logout`, {
            method: 'POST',
          });
          const result = await response.json();
          return { data: result };
        } catch (error: any) {
           // Even if server fails, we are logged out locally
           return { data: { ok: true } };
        }
      },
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

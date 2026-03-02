import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError
} from "@reduxjs/toolkit/query";
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';
import axios from 'axios';
import { createClient } from '@/lib/supabase/client';
import { supabase } from "@/lib/supabase";
import { Cart, CartItem, DeliveryLocation, MenuItemDataColumn, Order, PurchaseOrder } from '@/lib/interfaces';

type CartWithItems = Cart & { items?: CartItem[] };
type CreateDeliveryLocationPayload = {
  deliveryId: string;
  latitude: number;
  longitude: number;
  accuracyMeters?: number;
  headingDegrees?: number;
  speedMetersPerSecond?: number;
  capturedAt?: string;
};

// Base query with Supabase authentication
const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const baseQuery = fetchBaseQuery({
    baseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
    // baseUrl: process.env.EXPO_PUBLIC_API_SOCKET_URL,
    credentials: 'include',
    prepareHeaders: async (headers) => {
      try {
        // Get Supabase session
        // const supabase = createClient();
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.access_token) {
          headers.set('Authorization', `Bearer ${session.access_token}`);
        }
      } catch (error) {
        console.warn('Failed to get Supabase session:', error);
      }

      return headers;
    },
  });

  // Call baseQuery
  const result = await baseQuery(args, api, extraOptions);

  // Handle 401 errors - Supabase will handle token refresh automatically
  if (result.error && result.error.status === 401) {
    console.log('⚠️ Unauthorized - Supabase session may have expired');
  }

  return result;
};

export const api = createApi({
  baseQuery: baseQueryWithAuth,
  reducerPath: 'api',
  tagTypes: [
    'Auth',
    'User',
    'Address',
    'Restaurant',
    'Order',
    'Cart',
    'Menu',
    'Category',
    'Recipe',
    'Inventory',
    'Table',
    'Reservation',
    'Promotion',
    'Voucher',
    'Analytics',
    'Delivery',
    'Feedback',
    'Finance',
    'Marketplace',
    'Notification',
    'Organization',
    'Supply',
    'Wallet',
    'DeliveryLocation',
    'Conversation',
    'Message',
  ],
  endpoints: (build) => ({
    // ============= AUTH =============
    callback: build.mutation<any, void>({
      async queryFn(arg, queryApi, extraOptions, baseQuery): Promise<any> {
      // async queryFn(_arg, _queryApi, _extraOptions, _baseQuery) {
        try {
          const {
            data: { session },
            error: sessionError,
          } = await supabase.auth.getSession();

          const token = session?.access_token;
          if (sessionError || !token) {
            return {
              error: {
                status: 401,
                data: { error: 'Missing authorization header' },
              },
            };
          }

          const {
            data: { user },
            error: userError,
          } = await supabase.auth.getUser(token);

          if (userError || !user) {
            return {
              error: {
                status: 401,
                data: { error: 'Unauthorized' },
              },
            };
          }

          const response = await baseQuery({
            url: '/auth/callback',
            method: 'POST',
            credentials: 'include',
            body: {
              session: {
                access_token: token,
                user,
              },
            },
          });

          if (response.error) {
            const errorData = response.error.data as any;
            return {
              error: {
                status: response.error.status || 500,
                data: {
                  error: errorData?.message || errorData?.error || 'Failed to sync user',
                  details: errorData,
                },
              },
            };
          }

          const payload = response.data as any;

          return {
            data: {
              success: true,
              message: 'User synced successfully',
              user: payload?.user,
              dbUser: payload?.dbUser,
            },
          };
        } catch (error: any) {
          return {
            error: {
              status: error.response?.status || 500,
              data: {
                error: 'Internal server error',
                message: error.response?.data || error.message,
              },
            },
          };
        }
      },
    }),
    sync: build.mutation<any, { session: any }>({
      query: (data) => ({
        url: '/user/sync',
        method: 'POST',
        body: data,
      }),
    }),
    // Login
    login: build.mutation<any, { identifier: string; password: string }>({
      // Sử dụng queryFn thay vì query để có thể custom manual fetch và xử lý headers
      queryFn: async (args, _api, _extraOptions, _baseQuery) => {
        try {
          // 1. Cấu hình URL
          // const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
          const baseUrl = 'http://192.168.1.191:8080';

          // 2. Thực hiện Request thủ công bằng Axios
          const response = await axios.post(`${baseUrl}/auth/login`, args, {
            headers: {
              'Content-Type': 'application/json',
            },
            withCredentials: true, // Quan trọng: cho phép cookies
          });

          // 3. Parse JSON body (Axios tự parse vào data)
          const result = response.data;

          // 4. Lưu token từ body (Reliable way)
          if (result.session?.access_token) {
            await SecureStore.setItemAsync('access_token', result.session.access_token);
            console.log('✅ Saved access_token from body to SecureStore');
          }
          if (result.session?.refresh_token) {
            await SecureStore.setItemAsync('refresh_token', result.session.refresh_token);
            console.log('✅ Saved refresh_token from body to SecureStore');
          }

          // 5. Fallback: Xử lý Set-Cookie Header nếu body không có
          const hasSavedToken = result.session?.access_token;
          // Axios headers có thể là object, key thường là lowercase
          const setCookieHeader = response.headers['set-cookie'];

          if (!hasSavedToken && setCookieHeader) {
            console.log('📝 Received Set-Cookie header:', setCookieHeader);

            // Axios trả về set-cookie là array string hoặc string
            const cookies = Array.isArray(setCookieHeader)
              ? setCookieHeader
              : (setCookieHeader as string).split(',').map((c: any) => c.trim());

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
          // Axios throw error nếu status không phải 2xx, nên nếu đến đây là success
          return { data: result };
        } catch (error: any) {
          console.error('Login error:', error);
          // Axios error object
          if (axios.isAxiosError(error)) {
            return {
              error: {
                status: error.response?.status || 'CUSTOM_ERROR',
                data: error.response?.data,
                message: error.response?.data?.message || error.message || 'Login failed',
              } as any,
            };
          }

          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: error.message || 'Login failed',
              data: undefined,
            },
          };
        }
      },
      invalidatesTags: ['Auth'],
    }),
    // Register
    register: build.mutation<
      any,
      {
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
      }
    >({
      query: (data) => ({
        url: '/auth/register',
        method: 'POST',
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
            newsletterSubscription: data.newsletterSubscription,
          },
        },
      }),
      invalidatesTags: ['Auth'],
    }),

    // Get current user
    getMe: build.query({
      query: () => '/auth/me',
      providesTags: ['Auth', 'User'],
    }),

    // Forgot password
    forgotPassword: build.mutation<any, { email: string }>({
      query: (data) => ({
        url: '/auth/forgot-password',
        method: 'POST',
        body: data,
      }),
    }),

    // Reset password
    resetPassword: build.mutation<
      any,
      { token: string; newPassword: string; confirmPassword: string }
    >({
      query: (data) => ({
        url: '/auth/reset-password',
        method: 'POST',
        body: data,
      }),
    }),

    // Change password
    changePassword: build.mutation<
      any,
      { currentPassword: string; newPassword: string; confirmNewPassword: string }
    >({
      query: (data) => ({
        url: '/auth/change-password',
        method: 'POST',
        body: data,
      }),
    }),

    // Verify email
    verifyEmail: build.mutation<
      any,
      {
        email?: string;
        token?: string;
        token_hash?: string;
        access_token?: string;
        refresh_token?: string;
        type: string;
      }
    >({
      query: (data) => ({
        url: '/auth/verify-email',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Auth'],
    }),

    // Resend verification email
    resendVerificationEmail: build.mutation<any, void>({
      query: () => ({
        url: '/auth/resend-verification',
        method: 'POST',
      }),
    }),

    // OAuth login
    oauthLogin: build.mutation<any, { provider: string; code?: string; state?: string }>({
      query: (data) => ({
        url: '/auth/oauth',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Auth'],
    }),

    // Update profile
    updateProfile: build.mutation<
      any,
      {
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
      }
    >({
      query: (data) => ({
        url: '/auth/profile',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Auth', 'User'],
    }),

    // Get user sessions
    getUserSessions: build.query<any[], void>({
      query: () => '/auth/sessions',
      providesTags: ['Auth'],
    }),

    // Revoke session
    revokeSession: build.mutation<any, { sessionId: string }>({
      query: (data) => ({
        url: '/auth/sessions/revoke',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Auth'],
    }),

    // Revoke all sessions
    revokeAllSessions: build.mutation<any, void>({
      query: () => ({
        url: '/auth/sessions/revoke-all',
        method: 'POST',
      }),
      invalidatesTags: ['Auth'],
    }),

    // ============= USERS =============
    getAllUsers: build.query({
      query: () => '/users',
      providesTags: ['User'],
    }),

    getUserById: build.query({
      query: (id) => `/users/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'User', id }],
    }),

    updateUser: build.mutation({
      query: ({ id, ...data }) => ({
        url: `/user/update/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'User', id }, 'User'],
    }),

    // ============= ADDRESS =============
    getAddresses: build.query({
      query: (params) => ({
        url: '/user/address',
        params,
      }),
      transformResponse: (response: any) => response?.data ?? response,
      providesTags: ['Address'],
    }),

    // getMyAddresses: build.query({
    //   query: (params) => ({
    //     url: 'address',
    //     params,
    //   }),
    //   providesTags: ['Address'],
    // }),

    getAddressById: build.query({
      query: (id) => `/user/address/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Address', id }],
    }),

    createAddress: build.mutation({
      query: (data) => ({
        url: '/user/address',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Address'],
    }),

    updateAddress: build.mutation({
      query: ({ id, ...data }) => ({
        url: `/user/address/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Address', id }, 'Address'],
    }),

    deleteAddress: build.mutation({
      query: (id) => ({
        url: `/user/address/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Address'],
    }),

    setDefaultAddress: build.mutation({
      query: (id) => ({
        url: `/user/address/set-default/${id}`,
        method: 'PUT',
      }),
      invalidatesTags: ['Address'],
    }),

    getDefaultAddress: build.query({
      query: (userId) => `/user/address/get-default/${userId}`,
      providesTags: ['Address'],
    }),

    // ============= ORDERS =============
    getAllOrder: build.query({
      query: () => '/order',
      providesTags: ['Order'],
      transformResponse: (response: any) => response?.data ?? response,
    }),

    getMyOrder: build.query({
      query: (params) => ({
        url: '/order',
        method: 'GET',
        params,
      }),
      transformResponse: (response: any) => response?.data ?? response,
      providesTags: ['Order'],
    }),

    // getMyOrder: build.mutation<any, any>({
    //   query: (data) => ({
    //     url: '/order',
    //     method: 'GET',
    //     body: data,
    //   }),
    //   invalidatesTags: ['Order'],
    // }),

    getOrderById: build.query({
      query: (id) => `/order/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Order', id }],
    }),

    createOrder: build.mutation({
      query: (data) => ({
        url: '/order',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Order'],
    }),

    createOrderItem: build.mutation({
      query: (data) => ({
        url: '/order/item',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Order'],
    }),

    // ============= PAYMENTS =============
    createStripePaymentSheet: build.mutation({
      query: (data) => ({
        url: '/wallet/stripe',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Wallet'],
    }),

    createPaypalOrder: build.mutation({
      query: (data) => ({
        url: '/wallet/paypal',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Wallet'],
    }),

    capturePaypalOrder: build.mutation({
      query: (data) => ({
        url: '/wallet/paypal/capture',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Wallet'],
    }),

    createPayment: build.mutation({
      query: (data) => ({
        url: '/payment',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Order'],
    }),

    updateOrder: build.mutation({
      query: ({ id, ...data }) => ({
        url: `/order/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Order', id }, 'Order'],
    }),

    updateOrderStatus: build.mutation({
      query: ({ id, status }) => ({
        url: `/order/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Order', id }, 'Order'],
    }),

    deleteOrder: build.mutation({
      query: (id) => ({
        url: `/order/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Order'],
    }),

    // ============= DELIVERY =============
    getDeliveryStaff: build.query({
      query: (params) => ({
        url: '/delivery/staff',
        params,
      }),
      transformResponse: (response: any) => response?.data ?? response,
      providesTags: ['Delivery'],
    }),

    getDeliveries: build.query({
      query: (params) => ({
        url: '/delivery/deliveries',
        params,
      }),
      transformResponse: (response: any) => response?.data ?? response,
      providesTags: ['Delivery'],
    }),

    getDeliveryById: build.query({
      query: (id) => `/delivery/deliveries/${id}`,
      transformResponse: (response: any) => response?.data ?? response,
      providesTags: (_result, _error, id) => [{ type: 'Delivery', id }],
    }),

    createDelivery: build.mutation({
      query: (data) => ({
        url: '/delivery/deliveries',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Delivery', 'Order'],
    }),

    updateDelivery: build.mutation({
      query: ({ id, ...data }) => ({
        url: `/delivery/deliveries/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Delivery', id }, 'Delivery', 'Order'],
    }),

    getDeliveryLocations: build.query({
      query: (params) => ({
        url: '/delivery/locations',
        params,
      }),
      transformResponse: (response: any) => response?.data ?? response,
      providesTags: ["DeliveryLocation"]
    }),

    createDeliveryLocation: build.mutation({
      query: (data) => ({
        url: '/delivery/locations',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (_result, _error, data) => [
        { type: 'DeliveryLocation', id: data.deliveryId },
      ],
    }),

    // ============= MENU ITEMS =============
    getAllMenuItems: build.query<MenuItemDataColumn[], void>({
      query: () => ({
        url: `/menu/item`,
      }),
      transformResponse: (response: any) => response?.data ?? response,
      providesTags: ['Menu'],
    }),
    getMenuItems: build.query<MenuItemDataColumn[], any>({
      query: (params) => ({
        url: `/menu/item`,
        params
      }),
      transformResponse: (response: any) => response?.data ?? response,
      providesTags: ['Menu'],
    }),

    getMenuItemById: build.query({
      query: (id) => `/menu/item/${id}`,
      transformResponse: (response: any) => response?.data ?? response,
      providesTags: (_result, _error, id) => [{ type: 'Menu', id }],
    }),

    searchMenuItems: build.query({
      query: (searchTerm) => `/menu/item/search?q=${searchTerm}`,
      providesTags: ['Menu'],
    }),

    // ============= MARKETPLACE / CARTS =============
    getCarts: build.query<
      CartWithItems[],
      {
        userId?: string;
        restaurantId?: string;
        hasItems?: boolean;
        isExpired?: boolean;
        page?: number;
        limit?: number;
        sortBy?: 'createdAt' | 'updatedAt' | 'lastActivity' | 'totalAmount';
        sortOrder?: 'asc' | 'desc';
      }
    >({
      query: (params) => {
        const queryParts: string[] = [];
        const addParam = (key: string, value: unknown) => {
          if (value === undefined || value === null || value === '') return;
          queryParts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
        };

        addParam('userId', params?.userId);
        addParam('restaurantId', params?.restaurantId);
        addParam('hasItems', params?.hasItems);
        addParam('isExpired', params?.isExpired);
        addParam('page', params?.page);
        addParam('limit', params?.limit);
        addParam('sortBy', params?.sortBy);
        addParam('sortOrder', params?.sortOrder);

        const queryString = queryParts.length ? `?${queryParts.join('&')}` : '';

        return {
          url: `/marketplace/cart${queryString}`,
        };
      },
      transformResponse: (response: any) => response?.data ?? response,
      providesTags: ['Cart'],
    }),

    getCartById: build.query<CartWithItems, string>({
      query: (id) => `/marketplace/cart/${id}`,
      transformResponse: (response: any) => response?.data ?? response,
      providesTags: (_result, _error, id) => [{ type: 'Cart', id }],
    }),

    createCart: build.mutation<CartWithItems, { userId: string; restaurantId?: string | null }>({
      query: (data) => ({
        url: '/marketplace/cart',
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: any) => response?.data ?? response,
      invalidatesTags: ['Cart'],
    }),

    addToCart: build.mutation<
      CartItem,
      {
        cartId: string;
        menuItemId?: string;
        retailProductId?: string;
        quantity: number;
        unitPrice: number;
        totalPrice: number;
        notes?: string | null;
        itemName?: string | null;
        itemImage?: string | null;
        specialInstructions?: string | null;
        isGift?: boolean;
        giftMessage?: string | null;
        userId?: string;
        restaurantId?: string;
      }
    >({
      query: (data) => ({
        url: '/marketplace/cart/item/add',
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: any) => response?.data ?? response,
      invalidatesTags: ['Cart'],
    }),

    updateCartItem: build.mutation<
      CartItem,
      {
        id: string;
        quantity?: number;
        unitPrice?: number;
        totalPrice?: number;
        notes?: string | null;
        itemName?: string | null;
        itemImage?: string | null;
        specialInstructions?: string | null;
        isGift?: boolean;
        giftMessage?: string | null;
      }
    >({
      query: ({ id, ...data }) => ({
        url: `/marketplace/cart/item/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: any) => response?.data ?? response,
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Cart', id }, 'Cart'],
    }),

    deleteCartItem: build.mutation<{ message?: string }, string>({
      query: (id) => ({
        url: `/marketplace/cart/item/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Cart'],
    }),

    clearCart: build.mutation<{ message?: string }, string>({
      query: (id) => ({
        url: `/marketplace/cart/${id}/clear`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Cart'],
    }),

    // ============= ORGANIZATIONS =============
    getOrganizationById: build.query({
      query: (id) => `/organization/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Organization', id }],
    }),

    // ============= RESTAURANTS =============
    getAllRestaurants: build.query({
      query: () => '/restaurant',
      providesTags: ['Restaurant'],
    }),

    getRestaurantById: build.query({
      query: (id) => `/restaurant/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Restaurant', id }],
    }),

    // ============= RESERVATIONS =============
    getReservations: build.query({
      query: (params) => ({
        url: '/restaurant/reservation',
        params,
      }),
      providesTags: ['Reservation'],
    }),

    getMyReservations: build.query({
      query: (params) => ({
        url: '/restaurant/reservation',
        params,
      }),
      providesTags: ['Reservation'],
    }),

    // getMyReservations: build.query({
    //   query: () => '/reservations/my-reservations',
    //   providesTags: ['Reservation'],
    // }),

    // ============= PURCHASE ORDERS =============
    getPurchaseOrders: build.query<
      PurchaseOrder[],
      {
        supplierId?: string;
        restaurantId?: string;
        createdById?: string;
        status?: string;
      } | void
    >({
      query: (params) => {
        const queryParts: string[] = [];
        const addParam = (key: string, value: unknown) => {
          if (value === undefined || value === null || value === '') return;
          queryParts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
        };

        addParam('supplierId', params?.supplierId);
        addParam('restaurantId', params?.restaurantId);
        addParam('createdById', params?.createdById);
        addParam('status', params?.status);

        const queryString = queryParts.length ? `?${queryParts.join('&')}` : '';
        return `/purchase/order${queryString}`;
      },
      providesTags: ['Supply'],
    }),

    getReservationById: build.query({
      query: (id) => `/restaurant/reservation/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Reservation', id }],
    }),

    createReservation: build.mutation({
      query: (data) => ({
        url: '/restaurant/reservation',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Reservation'],
    }),

    updateReservation: build.mutation({
      query: ({ id, ...data }) => ({
        url: `/restaurant/reservation/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Reservation', id }, 'Reservation'],
    }),

    updateReservationStatus: build.mutation({
      query: ({ id, status }) => ({
        url: `/restaurant/reservation/${id}`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Reservation', id }, 'Reservation'],
    }),

    cancelReservation: build.mutation({
      query: (id) => ({
        url: `/restaurant/reservation/${id}`,
        method: 'PUT',
        body: { status: 'cancelled' },
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'Reservation', id }, 'Reservation'],
    }),

    checkAvailability: build.mutation({
      query: (params) => ({
        url: '/restaurant/table/availability',
        params,
      }),
    }),

    // ============= FEEDBACK / CHAT =============
    getConversations: build.query({
      query: (params) => ({
        url: '/feedback/conversations',
        params,
      }),
      transformResponse: (response: any) => response?.data ?? response,
      providesTags: ['Conversation'],
    }),

    getConversationById: build.query({
      query: (id) => `/feedback/conversations/${id}`,
      transformResponse: (response: any) => response?.data ?? response,
      providesTags: (_result, _error, id) => [{ type: 'Conversation', id }],
    }),

    createMessage: build.mutation({
      query: (data) => ({
        url: '/feedback/messages',
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: any) => response?.data ?? response,
      invalidatesTags: ['Conversation', 'Message'],
    }),

    getMessages: build.query({
      query: (params) => ({
        url: '/feedback/messages',
        params,
      }),
      transformResponse: (response: any) => response?.data ?? response,
      providesTags: ['Message'],
    }),

    // ============= TABLES =============
    getAllTables: build.query({
      query: () => '/restaurant/table',
      providesTags: ['Table'],
    }),

    getAvailableTables: build.query({
      query: ({ restaurantId, date, partySize, durationHours }) => ({
        url: '/restaurant/table/availability',
        params: { restaurantId, date, partySize, durationHours },
      }),
      providesTags: ['Table'],
    }),

    updateTable: build.mutation({
      query: ({ id, data }) => ({
        url: `/restaurant/table/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Table', id }, 'Table'],
    }),

    // ============= CATEGORIES =============
    getAllCategories: build.query({
      query: () => '/category',
      providesTags: ['Category'],
    }),

    getCategoryById: build.query({
      query: (id) => `/category/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Category', id }],
    }),

    // ============= SEARCH =============
    search: build.query({
      query: (params) => ({
        url: '/search',
        params,
      }),
      transformResponse: (response: any) => response?.data ?? response,
      providesTags: ['Restaurant', 'Menu', 'Inventory'],
    })
  }),
});

// Export hooks for usage in components
export const {
  // Authentication API Hooks
  useLoginMutation,
  useRegisterMutation,
  // useLogoutMutation,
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
  useCallbackMutation,
  useSyncMutation,
  useGetAllUsersQuery,
  useGetUserByIdQuery,
  useUpdateUserMutation,

  // Address
  useGetAddressesQuery,
  // useGetMyAddressesQuery,
  useGetAddressByIdQuery,
  useCreateAddressMutation,
  useUpdateAddressMutation,
  useDeleteAddressMutation,
  useSetDefaultAddressMutation,
  useGetDefaultAddressQuery,
  
  // Orders
  useGetAllOrderQuery,
  useGetMyOrderQuery,
  // useGetMyOrderMutation,
  useGetOrderByIdQuery,
  useCreateOrderMutation,
  useCreateOrderItemMutation,
  useCreateStripePaymentSheetMutation,
  useCreatePaypalOrderMutation,
  useCapturePaypalOrderMutation,
  useCreatePaymentMutation,
  useUpdateOrderMutation,
  useUpdateOrderStatusMutation,
  useDeleteOrderMutation,
  
  // Delivery
  useGetDeliveryStaffQuery,
  useGetDeliveriesQuery,
  useGetDeliveryByIdQuery,
  useCreateDeliveryMutation,
  useUpdateDeliveryMutation,
  useGetDeliveryLocationsQuery,
  useLazyGetDeliveryLocationsQuery,
  useCreateDeliveryLocationMutation,
  
  // Menu Items
  useGetAllMenuItemsQuery,
  useGetMenuItemsQuery,
  useGetMenuItemByIdQuery,
  useSearchMenuItemsQuery,

  // Carts
  useGetCartsQuery,
  useLazyGetCartsQuery,
  useGetCartByIdQuery,
  useLazyGetCartByIdQuery,
  useCreateCartMutation,
  useAddToCartMutation,
  useUpdateCartItemMutation,
  useDeleteCartItemMutation,
  useClearCartMutation,

  // Organizations
  useGetOrganizationByIdQuery,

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

  // Conversations / Messages
  useGetConversationsQuery,
  useGetConversationByIdQuery,
  useCreateMessageMutation,
  useGetMessagesQuery,
  useLazyGetMessagesQuery,

  // Purchase Orders
  useGetPurchaseOrdersQuery,
  
  // Tables
  useGetAllTablesQuery,
  useGetAvailableTablesQuery,
  
  // Categories
  useGetAllCategoriesQuery,
  useGetCategoryByIdQuery,

  // Tables
  useUpdateTableMutation,

  // Search
  useSearchQuery,
} = api;

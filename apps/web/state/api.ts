import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError
} from "@reduxjs/toolkit/query";
// import { User } from "@clerk/nextjs/server";
// import { Clerk } from "@clerk/clerk-js"
import { toast } from "sonner";
import {
  CategoryDataColumn,
  IngredientDataColumn,
  MenuDataColumn,
  MenuItemDataColumn,
  MenuItemInterface,
  RecipeDataColumn,
  ReservationDataColumn, ReservationStatusEnum,
  TableDataColumn
} from "@/constants/interfaces";

const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const baseQuery = fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
    credentials: 'include',
    prepareHeaders: async (headers) => {
      try {
        // Lấy access token từ cookies
        if (typeof window !== 'undefined') {
          const accessToken = document.cookie
            .split('; ')
            .find(row => row.startsWith('access='))
            ?.split('=')[1];
          
          if (accessToken) {
            headers.set("Authorization", `Bearer ${accessToken}`);
          }
        }
      } catch (error) {
        console.warn('Không thể lấy token xác thực:', error);
      }
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  });

  // Gọi baseQuery và trả về kết quả trực tiếp
  const result = await baseQuery(args, api, extraOptions);

  // Xử lý lỗi và hiển thị toast
  if (result.error) {
    const errorData = result.error.data as any;
    const status = result.error.status;
    let errorMessage = "Có lỗi xảy ra";

    // Xử lý GraphQL errors
    if (errorData?.errors && Array.isArray(errorData.errors)) {
      const graphqlErrors = errorData.errors;
      errorMessage = graphqlErrors.map((err: any) => err.message).join(', ');
    }
    // Xử lý REST API errors
    else if (errorData?.message) {
      errorMessage = errorData.message;
    } else if (typeof status === 'number') {
      switch (status) {
        case 401:
          errorMessage = "Phiên đăng nhập đã hết hạn";
          break;
        case 403:
          errorMessage = "Bạn không có quyền thực hiện hành động này";
          break;
        case 404:
          errorMessage = "Không tìm thấy dữ liệu";
          break;
        case 500:
          errorMessage = "Lỗi server nội bộ";
          break;
        default:
          errorMessage = `Lỗi ${status}`;
      }
    }

    console.log('API Error:', {
      status,
      errorData,
      args,
      isGraphQL: !!(errorData?.errors)
    });

    // Chỉ hiển thị toast cho lỗi nghiêm trọng
    if (typeof status === 'number' && status >= 400) {
      // Danh sách các endpoint không hiển thị toast
      const silentEndpoints = [
        '/auth/register',
        '/auth/me', // Không show toast cho /me vì sẽ gọi nhiều lần
      ];
      
      const shouldShowToast = !silentEndpoints.some(endpoint => 
        (args as any)?.url?.includes?.(endpoint) || 
        (typeof args === 'string' && args.includes(endpoint))
      );
      
      // Đặc biệt không show toast cho 401 của /auth/me
      const is401OnMe = status === 401 && (
        (args as any)?.url?.includes?.('/auth/me') ||
        (typeof args === 'string' && args.includes('/auth/me'))
      );
      
      if (shouldShowToast && !is401OnMe) {
        toast.error(errorMessage);
      }
    }
  }

  // Kiểm tra và hiển thị thông báo thành công cho mutations
  if (result.data && !result.error) {
    const isMutationRequest = typeof args === 'object' &&
      args.method &&
      args.method !== "GET";

    if (isMutationRequest) {
      const responseData = result.data as any;
      if (responseData?.message && typeof responseData.message === 'string') {
        toast.success(responseData.message);
      }
    }
  }

  // Xử lý GraphQL response - GraphQL trả về trực tiếp data, không cần unwrap
  // Chỉ unwrap nếu là REST API response có cấu trúc { data: ... }
  if (result.data && typeof result.data === 'object') {
    const payload = result.data as any;
    // Chỉ unwrap nếu không phải GraphQL response (GraphQL không có 'data' wrapper)
    if (payload && 'data' in payload && !payload.query && !payload.mutation) {
      return { ...result, data: payload.data };
    }
  }

  return result;
};


export const api = createApi({
  baseQuery: baseQueryWithAuth,
  reducerPath: "api",
  tagTypes: [
    "Auth",
    "Users",
    "Restaurants",
    "Orders",
    "Menus",
    "Categories",
    "Recipes",
    "Inventory",
    "Table",
    "Reservations",
    "Promotions",
    "Vouchers",
    "Analytics",
    "Delivery",
    "Feedback",
    "Finance",
    "Marketplace",
    "Notifications",
    "Organizations",
    "Supply",
    "Wallet"
  ],
  endpoints: (builder) => ({
    // ========== AUTHENTICATION API ENDPOINTS ==========
    // Login
    login: builder.mutation<any, { identifier: string; password: string; remember_me?: boolean }>({
      query: (data) => ({
        url: "/auth/login",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Auth"],
    }),
    
    // Register
    register: builder.mutation<any, {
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
    logout: builder.mutation<any, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      invalidatesTags: ["Auth", "Users"],
    }),
    
    // Get current user
    getMe: builder.query<any, void>({
      query: () => "/auth/me",
      providesTags: ["Auth"],
    }),
    
    // Forgot password
    forgotPassword: builder.mutation<any, { email: string }>({
      query: (data) => ({
        url: "/auth/forgot-password",
        method: "POST",
        body: data,
      }),
    }),
    
    // Reset password
    resetPassword: builder.mutation<any, { token: string; newPassword: string; confirmPassword: string }>({
      query: (data) => ({
        url: "/auth/reset-password",
        method: "POST",
        body: data,
      }),
    }),
    
    // Change password
    changePassword: builder.mutation<any, { currentPassword: string; newPassword: string; confirmNewPassword: string }>({
      query: (data) => ({
        url: "/auth/change-password",
        method: "POST",
        body: data,
      }),
    }),
    
    // Verify email
    verifyEmail: builder.mutation<any, { 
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
    resendVerificationEmail: builder.mutation<any, void>({
      query: () => ({
        url: "/auth/resend-verification",
        method: "POST",
      }),
    }),
    
    // OAuth login
    oauthLogin: builder.mutation<any, { provider: string; code?: string; state?: string }>({
      query: (data) => ({
        url: "/auth/oauth",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Auth"],
    }),
    
    // Update profile
    updateProfile: builder.mutation<any, {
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
      invalidatesTags: ["Auth", "Users"],
    }),
    
    // Get user sessions
    getUserSessions: builder.query<any[], void>({
      query: () => "/auth/sessions",
      providesTags: ["Auth"],
    }),
    
    // Revoke session
    revokeSession: builder.mutation<any, { sessionId: string }>({
      query: (data) => ({
        url: "/auth/sessions/revoke",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Auth"],
    }),
    
    // Revoke all sessions
    revokeAllSessions: builder.mutation<any, void>({
      query: () => ({
        url: "/auth/sessions/revoke-all",
        method: "POST",
      }),
      invalidatesTags: ["Auth"],
    }),
    
    // ========== GRAPHQL API ENDPOINTS ==========
    graphqlFirst: builder.query<any, any>({
      query: (data) => ({
        url: "/graphql",
        method: "POST",
        body: data,
      }),
    }),
    graphqlSecond: builder.mutation<any, any>({
      query: (data) => ({
        url: "/graphql",
        method: "POST",
        body: data,
      }),
    }),
    // GraphQL Subscriptions (placeholder - requires WebSocket implementation)
    // graphqlSubscription: builder.query<any, any>({
    //   query: (data) => ({
    //     url: "/graphql",
    //     method: "POST",
    //     body: data,
    //   }),
    //   // Note: Real subscriptions require WebSocket connection
    //   // This is a placeholder for future implementation
    // }),

    // ========== JAPTOR API ENDPOINTS ==========
    // ------------------------------------------------------------------------
    // Upload
    // ------------------------------------------------------------------------
    upload: builder.mutation<any, any>({
      query: (data) => ({
        url: "/upload",
        method: "POST",
        body: data,
      }),
    }),
    // ========== JAPTOR API ENDPOINTS ==========
    // ------------------------------------------------------------------------
    // Categories CRUD
    // ------------------------------------------------------------------------
    getAllCategories: builder.query<CategoryDataColumn[], void>({
      query: () => ({
        url: `/category`
      }),
      providesTags: ["Categories"],
    }),
    getCategoryById: builder.query<any, string>({
      query: (id) => ({
        url: `/category/${id}`
      }),
      providesTags: ["Categories"],
    }),
    createCategory: builder.mutation<any, any>({
      query: (data) => ({
        url: `/category`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Categories"],
    }),
    updateCategory: builder.mutation<
      any,
      { id: string; data: any; }
    >({
      query: ({ id, data }) => ({
        url: `/category/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Categories"],
    }),
    updateStatusCategory: builder.mutation<any, { id: string, status: { is_active: boolean } }>({
      query: ({ id, status }) => ({
        url: `/category/${id}`,
        method: "PATCH",
        body: status,
      })
    }),
    deleteCategory: builder.mutation<any, string>({
      query: (id) => ({
        url: `/category/${id}`,
        method: "POST",
      }),
      invalidatesTags: ["Categories"],
    }),
    deleteHardCategory: builder.mutation<any, string>({
      query: (id) => ({
        url: `/category/hard/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Categories"],
    }),
    // ------------------------------------------------------------------------
    // Menus CRUD
    // ------------------------------------------------------------------------
    getAllMenus: builder.query<MenuDataColumn[], void>({
      query: () => ({
        url: `/menu`
      }),
      providesTags: ["Menus"],
    }),
    // ------------------------------------------------------------------------
    getMenus: builder.query<MenuDataColumn[], void>({
      query: () => ({
        url: `/menu/page`
      }),
      providesTags: ["Menus"],
    }),
    getMenuById: builder.query<any, string>({
      query: (id) => `/menus/${id}`,
      providesTags: (result, error, id) => [{ type: "Menus", id }],
    }),
    createMenu: builder.mutation<any, any>({
      query: (data) => ({
        url: "/menu",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Menus"],
    }),
    updateMenu: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/menu/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Menus"],
    }),
    deleteMenu: builder.mutation<any, string>({
      query: (id) => ({
        url: `/menu/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Menus"],
    }),

    // Menu extras
    getMenusByRestaurant: builder.query<any, string>({
      query: (restaurantId) => `/menu/restaurant/${restaurantId}`,
      providesTags: ["Menus"],
    }),
    getMenuStatsByRestaurant: builder.query<any, string>({
      query: (restaurantId) => `/menu/restaurant/${restaurantId}/stats`,
      providesTags: ["Menus"],
    }),
    getFeaturedMenuItems: builder.query<any[], void>({
      query: () => `/menu/items/featured`,
      providesTags: ["Menus"],
    }),
    getMenuItems: builder.query<any[], Record<string, any> | void>({
      query: (params) => ({
        url: `/menu/items/page`,
        params: params ?? {}
      }),
      providesTags: ["Menus"],
    }),
    createMenuItem: builder.mutation<any, any>({
      query: (data) => ({
        url: `/menus/items`,
        method: "POST",
        body: data
      }),
      invalidatesTags: ["Menus"],
    }),
    getMenuItemById: builder.query<any, string>({
      query: (id) => `/menus/items/${id}`,
      providesTags: ["Menus"],
    }),
    updateMenuItem: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/menus/items/${id}`,
        method: "PUT",
        body: data
      }),
      invalidatesTags: ["Menus"],
    }),
    deleteMenuItem: builder.mutation<any, string>({
      query: (id) => ({
        url: `/menus/items/${id}`,
        method: "DELETE"
      }),
      invalidatesTags: ["Menus"],
    }),
    bulkUpdateMenuItems: builder.mutation<any, any>({
      query: (data) => ({
        url: `/menus/items/bulk/update`,
        method: "PUT",
        body: data
      }),
      invalidatesTags: ["Menus"],
    }),
    bulkToggleMenuItemsAvailability: builder.mutation<any, any>({
      query: (data) => ({
        url: `/menus/items/bulk/availability`,
        method: "PUT",
        body: data
      }),
      invalidatesTags: ["Menus"],
    }),
    // ------------------------------------------------------------------------
    getAllMenuItems: builder.query<MenuItemDataColumn[], void>({
      query: () => ({
        url: `/menu/items`
      }),
      providesTags: ["Menus"],
    }),
    // ------------------------------------------------------------------------
    // Recipes CRUD
    // ------------------------------------------------------------------------
    getRecipeByMenuItemId: builder.query<RecipeDataColumn, string>({
      query: (id) => ({
        url: `/recipe/menu-item/${id}`
      }),
      providesTags: ["Recipes"],
    }),
    // ------------------------------------------------------------------------
    // Inventories CRUD
    // ------------------------------------------------------------------------
    getAllInventoryItems: builder.query<IngredientDataColumn[], void>({
      query: () => ({
        url: "/inventory"
      }),
      providesTags: ["Inventory"],
    }),
    // ------------------------------------------------------------------------
    // Inventory
    createInventoryItem: builder.mutation<any, any>({
      query: (data) => ({
        url: `/inventory`,
        method: "POST",
        body: data
      }),
    }),
    getInventoryItems: builder.query<any, Record<string, any> | void>({
      query: (params) => ({ url: `/inventory-items`, params: params ?? {} }),
    }),
    bulkUpdateInventory: builder.mutation<any, any>({
      query: (data) => ({ url: `/inventory-items/bulk-update`, method: "PATCH", body: data }),
    }),
    getLowStockAlert: builder.query<any, void>({ query: () => `/inventory-items/low-stock-alert` }),
    getInventoryItemById: builder.query<any, string>({ query: (id) => `/inventory-items/${id}` }),
    updateInventoryItem: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/inventory/${id}`,
        method: "PUT",
        body: data
      }),
    }),
    deleteInventoryItem: builder.mutation<any, string>({
      query: (id) => ({
        url: `/inventory/${id}`,
        method: "DELETE"
      }),
    }),
    getInventoryItemsByRestaurantId: builder.query<any, string>({
      query: (restaurantId) => `/restaurants/${restaurantId}/inventory-items`,
    }),
    createInventoryTransaction: builder.mutation<any, any>({
      query: (data) => ({ url: `/inventory-transactions`, method: "POST", body: data }),
    }),
    getInventoryTransactions: builder.query<any, Record<string, any> | void>({
      query: (params) => ({ url: `/inventory-transactions`, params: params ?? {} }),
    }),
    // ------------------------------------------------------------------------
    // Tables CRUD
    // ------------------------------------------------------------------------
    getAllTables: builder.query<TableDataColumn[], void>({
      query: () => ({
        url: "/table"
      }),
      providesTags: ["Table"],
    }),
    // ------------------------------------------------------------------------
    // ------------------------------------------------------------------------
    // ------------------------------------------------------------------------

    // ========== CRUD API ENDPOINTS ==========

    // Users CRUD
    getAllUsers: builder.query<any[], void>({
      query: () => "/users",
      providesTags: ["Users"],
    }),
    getUserById: builder.query<any, string>({
      query: (id) => `/users/${id}`,
      providesTags: (result, error, id) => [{ type: "Users", id }],
    }),
    createUser: builder.mutation<any, any>({
      query: (data) => ({
        url: "/users",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Users"],
    }),
    updateUser: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/users/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Users"],
    }),
    deleteUser: builder.mutation<any, string>({
      query: (id) => ({
        url: `/users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Users"],
    }),

    // Restaurants CRUD
    getAllRestaurants: builder.query<any[], void>({
      query: () => "/restaurants",
      providesTags: ["Restaurants"],
    }),
    getRestaurantById: builder.query<any, string>({
      query: (id) => `/restaurants/${id}`,
      providesTags: (result, error, id) => [{ type: "Restaurants", id }],
    }),
    createRestaurant: builder.mutation<any, any>({
      query: (data) => ({
        url: "/restaurants",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Restaurants"],
    }),
    updateRestaurant: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/restaurants/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Restaurants"],
    }),
    deleteRestaurant: builder.mutation<any, string>({
      query: (id) => ({
        url: `/restaurants/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Restaurants"],
    }),

    // Orders CRUD
    getAllOrders: builder.query<any[], void>({
      query: () => "/orders",
      providesTags: ["Orders"],
    }),
    getOrderById: builder.query<any, string>({
      query: (id) => `/orders/${id}`,
      providesTags: (result, error, id) => [{ type: "Orders", id }],
    }),
    createOrder: builder.mutation<any, any>({
      query: (data) => ({
        url: "/orders",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Orders"],
    }),
    updateOrder: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/orders/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Orders"],
    }),
    deleteOrder: builder.mutation<any, string>({
      query: (id) => ({
        url: `/orders/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Orders"],
    }),

    // Orders extras
    getOrderStats: builder.query<any, void>({
      query: () => `/orders/stats`,
      providesTags: ["Orders"],
    }),
    getOrderAnalytics: builder.query<any, void>({
      query: () => `/orders/analytics`,
      providesTags: ["Orders"],
    }),
    getMyOrders: builder.query<any[], void>({
      query: () => `/orders/my-orders`,
      providesTags: ["Orders"],
    }),
    getCurrentOrder: builder.query<any, void>({
      query: () => `/orders/current`,
      providesTags: ["Orders"],
    }),
    getRestaurantOrders: builder.query<any[], void>({
      query: () => `/orders/restaurant`,
      providesTags: ["Orders"],
    }),
    getPendingOrders: builder.query<any[], void>({
      query: () => `/orders/restaurant/pending`,
      providesTags: ["Orders"],
    }),
    getRestaurantDashboard: builder.query<any, void>({
      query: () => `/orders/restaurant/dashboard`,
      providesTags: ["Orders"],
    }),
    getOrderByCode: builder.query<any, string>({
      query: (orderCode) => `/orders/code/${orderCode}`,
      providesTags: ["Orders"],
    }),
    cancelOrder: builder.mutation<any, string>({
      query: (id) => ({ url: `/orders/${id}/cancel`, method: "POST" }),
      invalidatesTags: ["Orders"],
    }),
    bulkOrderActions: builder.mutation<any, any>({
      query: (data) => ({ url: `/orders/bulk-actions`, method: "POST", body: data }),
      invalidatesTags: ["Orders"],
    }),
    getKitchenOrders: builder.query<any[], void>({
      query: () => `/orders/kitchen/orders`,
      providesTags: ["Orders"],
    }),
    updateCookingStatus: builder.mutation<any, any>({
      query: (data) => ({ url: `/orders/kitchen/cooking-status`, method: "PUT", body: data }),
      invalidatesTags: ["Orders"],
    }),

    // Voucher
    createVoucher: builder.mutation<any, any>({
      query: (data) => ({ url: `/voucher`, method: "POST", body: data }),
      invalidatesTags: ["Menus"],
    }),
    getVouchers: builder.query<any, Record<string, any> | void>({
      query: (params) => ({ url: `/voucher`, params: params ?? {} }),
    }),
    getVoucherById: builder.query<any, string>({ query: (id) => `/voucher/${id}` }),
    getVoucherByCode: builder.query<any, string>({ query: (code) => `/voucher/code/${code}` }),
    updateVoucher: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/voucher/${id}`, method: "PUT", body: data }),
    }),
    deleteVoucher: builder.mutation<any, string>({
      query: (id) => ({ url: `/voucher/${id}`, method: "DELETE" }),
    }),
    hardDeleteVoucher: builder.mutation<any, string>({
      query: (id) => ({ url: `/voucher/${id}/hard`, method: "DELETE" }),
    }),
    validateVoucher: builder.mutation<any, any>({
      query: (data) => ({ url: `/voucher/validate`, method: "POST", body: data }),
    }),
    useVoucher: builder.mutation<any, any>({
      query: (data) => ({ url: `/voucher/use`, method: "POST", body: data }),
    }),
    getVoucherUsageHistory: builder.query<any, string>({
      query: (id) => `/voucher/${id}/usage`,
    }),
    getActiveVouchersForRestaurant: builder.query<any, string>({
      query: (restaurantId) => `/voucher/restaurant/${restaurantId}/active`,
    }),

    // Promotions bundle (mounted under /payment)
    promotionCreateVoucher: builder.mutation<any, any>({
      query: (data) => ({ url: `/payment/vouchers`, method: "POST", body: data }),
    }),
    promotionGetVouchers: builder.query<any, void>({ query: () => `/payment/vouchers` }),
    promotionUpdateVoucher: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/payment/vouchers/${id}`, method: "PUT", body: data }),
    }),
    promotionDeleteVoucher: builder.mutation<any, string>({
      query: (id) => ({ url: `/payment/vouchers/${id}`, method: "DELETE" }),
    }),
    promotionApplyVoucher: builder.mutation<any, any>({
      query: (data) => ({ url: `/payment/vouchers/apply`, method: "POST", body: data }),
    }),
    promotionGetMyVouchers: builder.query<any, void>({ query: () => `/payment/my-vouchers` }),
    promotionCreatePromotion: builder.mutation<any, any>({
      query: (data) => ({ url: `/payment/promotions`, method: "POST", body: data }),
    }),
    promotionGetPromotions: builder.query<any, void>({ query: () => `/payment/promotions` }),
    promotionUpdatePromotion: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/payment/promotions/${id}`, method: "PUT", body: data }),
    }),
    promotionDeletePromotion: builder.mutation<any, string>({
      query: (id) => ({ url: `/payment/promotions/${id}`, method: "DELETE" }),
    }),
    promotionCheckPromotions: builder.mutation<any, any>({
      query: (data) => ({ url: `/payment/promotions/check`, method: "POST", body: data }),
    }),
    promotionGetMyPromotions: builder.query<any, void>({ query: () => `/payment/my-promotions` }),
    promotionCalculateBestDiscount: builder.mutation<any, any>({
      query: (data) => ({ url: `/payment/calculate-discount`, method: "POST", body: data }),
    }),
    promotionGetAnalytics: builder.query<any, void>({ query: () => `/payment/analytics` }),
    promotionGetRestaurantVouchers: builder.query<any, string>({
      query: (restaurantId) => `/payment/restaurants/${restaurantId}/vouchers`,
    }),
    promotionGetRestaurantPromotions: builder.query<any, string>({
      query: (restaurantId) => `/payment/restaurants/${restaurantId}/promotions`,
    }),

    // Payments (list, detail, update, refund) under /payment
    listPayments: builder.query<any, Record<string, any> | void>({
      query: (params) => ({ url: `/payment`, params: params ?? {} }),
    }),
    createPaymentRecord: builder.mutation<any, any>({
      query: (data) => ({ url: `/payment`, method: "POST", body: data }),
    }),
    paymentAnalytics: builder.query<any, void>({ query: () => `/payment/analytics` }),
    getPaymentDetail: builder.query<any, string>({ query: (id) => `/payment/${id}` }),
    updatePaymentRecord: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/payment/${id}`, method: "PUT", body: data }),
    }),
    refundPayment: builder.mutation<any, string>({
      query: (id) => ({ url: `/payment/${id}/refund`, method: "POST" }),
    }),

    // Purchases (momo/zalopay/vnpay) under /payment
    momoPayment: builder.mutation<any, any>({
      query: (data) => ({ url: `/payment/momo`, method: "POST", body: data }),
    }),
    momoCallback: builder.mutation<any, any>({
      query: (data) => ({ url: `/payment/momo/callback`, method: "POST", body: data }),
    }),
    momoTransactionStatus: builder.mutation<any, any>({
      query: (data) => ({ url: `/payment/momo/transaction-status`, method: "POST", body: data }),
    }),
    zalopayPayment: builder.mutation<any, any>({
      query: (data) => ({ url: `/payment/zalopay`, method: "POST", body: data }),
    }),
    zalopayCallback: builder.mutation<any, any>({
      query: (data) => ({ url: `/payment/zalopay/callback`, method: "POST", body: data }),
    }),
    zalopayCheckStatus: builder.mutation<any, string>({
      query: (id) => ({ url: `/payment/zalopay/check-status/${id}`, method: "POST" }),
    }),
    vnpayPayment: builder.mutation<any, any>({
      query: (data) => ({ url: `/payment/vnpay`, method: "POST", body: data }),
    }),
    vnpayCallback: builder.mutation<any, any>({
      query: (data) => ({ url: `/payment/vnpay/callback`, method: "POST", body: data }),
    }),
    // ///////////////////////
    createRecipe: builder.mutation<any, any>({
      query: (data) => ({ url: `/recipes`, method: "POST", body: data }),
    }),
    getRecipes: builder.query<any, Record<string, any> | void>({
      query: (params) => ({ url: `/recipes`, params: params ?? {} }),
    }),
    calculateRecipeCost: builder.mutation<any, any>({
      query: (data) => ({ url: `/recipes/calculate-cost`, method: "POST", body: data }),
    }),
    getRecipeById: builder.query<any, string>({ query: (id) => `/recipes/${id}` }),
    updateRecipe: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/recipes/${id}`, method: "PUT", body: data }),
    }),
    getInventoryStats: builder.query<any, void>({ query: () => `/stats/inventory` }),
    checkQRInventory: builder.mutation<any, any>({
      query: (data) => ({ url: `/inventory/qr-check`, method: "POST", body: data }),
    }),
    quickStockUpdate: builder.mutation<any, any>({
      query: (data) => ({ url: `/inventory/quick-update`, method: "POST", body: data }),
    }),

    // Tables
    createTable: builder.mutation<any, any>({
      query: (data) => ({ url: `/tables`, method: "POST", body: data }),
    }),
    getTables: builder.query<any, Record<string, any> | void>({
      query: (params) => ({ url: `/tables`, params: params ?? {} }),
    }),
    getTableById: builder.query<any, string>({ query: (id) => `/tables/${id}` }),
    updateTable: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/tables/${id}`, method: "PUT", body: data }),
    }),
    deleteTable: builder.mutation<any, string>({
      query: (id) => ({ url: `/tables/${id}`, method: "DELETE" }),
    }),
    getTablesByRestaurant: builder.query<any, string>({
      query: (restaurantId) => `/tables/restaurant/${restaurantId}`,
    }),
    updateTableStatus: builder.mutation<any, any>({
      query: (data) => ({ url: `/tables/status`, method: "PUT", body: data }),
    }),
    checkTableAvailability: builder.mutation<any, any>({
      query: (data) => ({ url: `/tables/availability`, method: "POST", body: data }),
    }),

    // Reservations
    getAllReservations: builder.query<ReservationDataColumn[], void>({
      query: () => ({
        url: `/reservation`,
      }),
      providesTags: ["Reservations"],
    }),
    updateStatusReservation: builder.mutation<void, { id: string, status: ReservationStatusEnum }>({
      query: ({ id, status }) => ({
        url: `/reservation/${id}`,
        method: "PATCH",
        body: status,
      })
    }),
    createReservation: builder.mutation<any, any>({
      query: (data) => ({
        url: `/reservation`,
        method: "POST",
        body: data
      }),
    }),
    getReservations: builder.query<any, Record<string, any> | void>({
      query: (params) => ({
        url: `/reservations`,
        params: params ?? {}
      }),
    }),
    getTodayReservations: builder.query<any, void>({ query: () => `/reservations/today` }),
    getUpcomingReservations: builder.query<any, void>({ query: () => `/reservations/upcoming` }),
    checkAvailability: builder.mutation<any, any>({
      query: (data) => ({ url: `/reservations/check-availability`, method: "POST", body: data }),
    }),
    createWalkIn: builder.mutation<any, any>({
      query: (data) => ({ url: `/reservations/walk-in`, method: "POST", body: data }),
    }),
    bulkUpdateReservations: builder.mutation<any, any>({
      query: (data) => ({ url: `/reservations/bulk-update`, method: "PATCH", body: data }),
    }),
    reservationAnalytics: builder.mutation<any, any>({
      query: (data) => ({ url: `/reservations/analytics`, method: "POST", body: data }),
    }),
    getReservationById: builder.query<any, string>({ query: (id) => `/reservations/${id}` }),
    updateReservation: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/reservations/${id}`, method: "PUT", body: data }),
    }),
    updateReservationStatus: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({ url: `/reservations/${id}/status`, method: "PATCH", body: data }),
    }),
    deleteReservation: builder.mutation<any, string>({
      query: (id) => ({ url: `/reservations/${id}`, method: "DELETE" }),
    }),

    // Reviews
    createRestaurantReview: builder.mutation<any, any>({
      query: (data) => ({ url: `/reviews/restaurant`, method: "POST", body: data }),
    }),
    createMenuItemReview: builder.mutation<any, any>({
      query: (data) => ({ url: `/reviews/menu-item`, method: "POST", body: data }),
    }),
    createOrderReview: builder.mutation<any, any>({
      query: (data) => ({ url: `/reviews/order`, method: "POST", body: data }),
    }),
    getReviews: builder.query<any, Record<string, any> | void>({
      query: (params) => ({ url: `/reviews`, params: params ?? {} }),
    }),
    getReviewStats: builder.query<any, void>({ query: () => `/reviews/stats` }),
    getMyReviews: builder.query<any, void>({ query: () => `/reviews/my-reviews` }),
    getReviewById: builder.query<any, string>({ query: (id) => `/reviews/${id}` }),
    updateReview: builder.mutation<any, { reviewId: string; data: any }>({
      query: ({ reviewId, data }) => ({ url: `/reviews/${reviewId}`, method: "PUT", body: data }),
    }),
    deleteReview: builder.mutation<any, string>({
      query: (reviewId) => ({ url: `/reviews/${reviewId}`, method: "DELETE" }),
    }),
    addReviewResponse: builder.mutation<any, { reviewId: string; data: any }>({
      query: ({ reviewId, data }) => ({ url: `/reviews/${reviewId}/response`, method: "POST", body: data }),
    }),
    bulkReviewAction: builder.mutation<any, any>({
      query: (data) => ({ url: `/reviews/bulk-action`, method: "POST", body: data }),
    }),
    getRestaurantReviews: builder.query<any, string>({
      query: (restaurantId) => `/reviews/restaurant/${restaurantId}`,
    }),
    getRestaurantReviewStats: builder.query<any, string>({
      query: (restaurantId) => `/reviews/restaurant/${restaurantId}/stats`,
    }),
    getMenuItemReviews: builder.query<any, string>({
      query: (menuItemId) => `/reviews/menu-item/${menuItemId}`,
    }),
    getMenuItemReviewStats: builder.query<any, string>({
      query: (menuItemId) => `/reviews/menu-item/${menuItemId}/stats`,
    }),

    // Uploads
    uploadAvatar: builder.mutation<any, FormData>({
      query: (formData) => ({ url: `/upload/avatar`, method: "POST", body: formData }),
    }),
    uploadFile: builder.mutation<any, FormData>({
      query: (formData) => ({ url: `/upload/file`, method: "POST", body: formData }),
    }),
    uploadCategoryImage: builder.mutation<any, FormData>({
      query: (formData) => ({ url: `/upload/images/categories`, method: "POST", body: formData }),
    }),
    uploadMenuImage: builder.mutation<any, FormData>({
      query: (formData) => ({ url: `/upload/images/menus`, method: "POST", body: formData }),
    }),
    uploadMenuItemImage: builder.mutation<any, FormData>({
      query: (formData) => ({ url: `/upload/images/menu-items`, method: "POST", body: formData }),
    }),
    uploadRestaurantLogo: builder.mutation<any, FormData>({
      query: (formData) => ({ url: `/upload/images/restaurants/logo`, method: "POST", body: formData }),
    }),
    uploadRestaurantCover: builder.mutation<any, FormData>({
      query: (formData) => ({ url: `/upload/images/restaurants/cover`, method: "POST", body: formData }),
    }),

    /*
    ===============
    USER CLERK
    ===============
    */
    // updateUserClerk: builder.mutation<User, Partial<User> & { id: string }>({
    //   query: ({ id, ...updatedUser }) => ({
    //     url: `users/clerk/${id}`,
    //     method: "PUT",
    //     body: updatedUser,
    //   }),
    //   invalidatesTags: ["Users"],
    // }),

    /*
    ===============
    COURSES
    ===============
    */
    // getCourses: build.query<Course[], { category?: string }>({
    //   query: ({ category }) => ({
    //     url: "courses",
    //     params: { category },
    //   }),
    //   providesTags: ["Courses"],
    // }),

    // getCourse: build.query<Course, string>({
    //   query: (id) => `courses/${id}`,
    //   providesTags: (result, error, id) => [{ type: "Courses", id }],
    // }),

    // createCourse: build.mutation<
    //   Course,
    //   { teacherId: string; teacherName: string }
    // >({
    //   query: (body) => ({
    //     url: `courses`,
    //     method: "POST",
    //     body,
    //   }),
    //   invalidatesTags: ["Courses"],
    // }),

    // updateCourse: build.mutation<
    //   Course,
    //   { courseId: string; formData: FormData }
    // >({
    //   query: ({ courseId, formData }) => ({
    //     url: `courses/${courseId}`,
    //     method: "PUT",
    //     body: formData,
    //   }),
    //   invalidatesTags: (result, error, { courseId }) => [
    //     { type: "Courses", id: courseId },
    //   ],
    // }),

    // deleteCourse: build.mutation<{ message: string }, string>({
    //   query: (courseId) => ({
    //     url: `courses/${courseId}`,
    //     method: "DELETE",
    //   }),
    //   invalidatesTags: ["Courses"],
    // }),

    // getUploadVideoUrl: build.mutation<
    //   { uploadUrl: string; videoUrl: string },
    //   {
    //     courseId: string;
    //     chapterId: string;
    //     sectionId: string;
    //     fileName: string;
    //     fileType: string;
    //   }
    // >({
    //   query: ({ courseId, sectionId, chapterId, fileName, fileType }) => ({
    //     url: `courses/${courseId}/sections/${sectionId}/chapters/${chapterId}/get-upload-url`,
    //     method: "POST",
    //     body: { fileName, fileType },
    //   }),
    // }),

    /*
    ===============
    TRANSACTIONS
    ===============
    */
    // getTransactions: build.query<Transaction[], string>({
    //   query: (userId) => `transactions?userId=${userId}`,
    // }),
    // createStripePaymentIntent: build.mutation<
    //   { clientSecret: string },
    //   { amount: number }
    // >({
    //   query: ({ amount }) => ({
    //     url: `/transactions/stripe/payment-intent`,
    //     method: "POST",
    //     body: { amount },
    //   }),
    // }),
    // createTransaction: build.mutation<Transaction, Partial<Transaction>>({
    //   query: (transaction) => ({
    //     url: "transactions",
    //     method: "POST",
    //     body: transaction,
    //   }),
    // }),

    /*
    ===============
    USER COURSE PROGRESS
    ===============
    */
    // getUserEnrolledCourses: build.query<Course[], string>({
    //   query: (userId) => `users/course-progress/${userId}/enrolled-courses`,
    //   providesTags: ["Courses", "UserCourseProgress"],
    // }),

    // getUserCourseProgress: build.query<
    //   UserCourseProgress,
    //   { userId: string; courseId: string }
    // >({
    //   query: ({ userId, courseId }) =>
    //     `users/course-progress/${userId}/courses/${courseId}`,
    //   providesTags: ["UserCourseProgress"],
    // }),

    // updateUserCourseProgress: build.mutation<
    //   UserCourseProgress,
    //   {
    //     userId: string;
    //     courseId: string;
    //     progressData: {
    //       sections: SectionProgress[];
    //     };
    //   }
    // >({
    //   query: ({ userId, courseId, progressData }) => ({
    //     url: `users/course-progress/${userId}/courses/${courseId}`,
    //     method: "PUT",
    //     body: progressData,
    //   }),
    //   invalidatesTags: ["UserCourseProgress"],
    //   async onQueryStarted(
    //     { userId, courseId, progressData },
    //     { dispatch, queryFulfilled }
    //   ) {
    //     const patchResult = dispatch(
    //       api.util.updateQueryData(
    //         "getUserCourseProgress",
    //         { userId, courseId },
    //         (draft) => {
    //           Object.assign(draft, {
    //             ...draft,
    //             sections: progressData.sections,
    //           });
    //         }
    //       )
    //     );
    //     try {
    //       await queryFulfilled;
    //     } catch {
    //       patchResult.undo();
    //     }
    //   },
    // }),

    // ========== NOTIFICATION API ENDPOINTS ==========
    getAllNotifications: builder.query<any[], void>({
      query: () => "/notifications",
      providesTags: ["Notifications"],
    }),
    getNotificationById: builder.query<any, string>({
      query: (id) => `/notifications/${id}`,
      providesTags: ["Notifications"],
    }),
    getMyNotifications: builder.query<any[], void>({
      query: () => "/notifications/me",
      providesTags: ["Notifications"],
    }),
    markNotificationAsRead: builder.mutation<any, string>({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: "PATCH",
      }),
      invalidatesTags: ["Notifications"],
    }),
    markAllNotificationsAsRead: builder.mutation<any, void>({
      query: () => ({
        url: "/notifications/read-all",
        method: "PATCH",
      }),
      invalidatesTags: ["Notifications"],
    }),
    deleteNotification: builder.mutation<any, string>({
      query: (id) => ({
        url: `/notifications/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Notifications"],
    }),

    // ========== ORGANIZATION API ENDPOINTS ==========
    getAllOrganizations: builder.query<any[], void>({
      query: () => "/organizations",
      providesTags: ["Organizations"],
    }),
    getOrganizationById: builder.query<any, string>({
      query: (id) => `/organizations/${id}`,
      providesTags: ["Organizations"],
    }),
    createOrganization: builder.mutation<any, any>({
      query: (data) => ({
        url: "/organizations",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Organizations"],
    }),
    updateOrganization: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/organizations/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Organizations"],
    }),
    deleteOrganization: builder.mutation<any, string>({
      query: (id) => ({
        url: `/organizations/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Organizations"],
    }),
    getOrganizationMembers: builder.query<any[], string>({
      query: (id) => `/organizations/${id}/members`,
      providesTags: ["Organizations"],
    }),
    addOrganizationMember: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/organizations/${id}/members`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Organizations"],
    }),
    removeOrganizationMember: builder.mutation<any, { orgId: string; memberId: string }>({
      query: ({ orgId, memberId }) => ({
        url: `/organizations/${orgId}/members/${memberId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Organizations"],
    }),

    // ========== SUPPLY API ENDPOINTS ==========
    getAllSupplies: builder.query<any[], void>({
      query: () => "/supplies",
      providesTags: ["Supply"],
    }),
    getSupplyById: builder.query<any, string>({
      query: (id) => `/supplies/${id}`,
      providesTags: ["Supply"],
    }),
    createSupply: builder.mutation<any, any>({
      query: (data) => ({
        url: "/supplies",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Supply"],
    }),
    updateSupply: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/supplies/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Supply"],
    }),
    deleteSupply: builder.mutation<any, string>({
      query: (id) => ({
        url: `/supplies/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Supply"],
    }),
    getSuppliers: builder.query<any[], void>({
      query: () => "/supplies/suppliers",
      providesTags: ["Supply"],
    }),
    createSupplier: builder.mutation<any, any>({
      query: (data) => ({
        url: "/supplies/suppliers",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Supply"],
    }),
    getPurchaseOrders: builder.query<any[], void>({
      query: () => "/supplies/purchase-orders",
      providesTags: ["Supply"],
    }),
    createPurchaseOrder: builder.mutation<any, any>({
      query: (data) => ({
        url: "/supplies/purchase-orders",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Supply"],
    }),

    // ========== ANALYTICS API ENDPOINTS ==========
    getDashboardAnalytics: builder.query<any, void>({
      query: () => "/analytics/dashboard",
      providesTags: ["Analytics"],
    }),
    getSalesAnalytics: builder.query<any, Record<string, any> | void>({
      query: (params) => ({
        url: "/analytics/sales",
        params,
      }),
      providesTags: ["Analytics"],
    }),
    getRevenueAnalytics: builder.query<any, Record<string, any> | void>({
      query: (params) => ({
        url: "/analytics/revenue",
        params,
      }),
      providesTags: ["Analytics"],
    }),
    getCustomerAnalytics: builder.query<any, void>({
      query: () => "/analytics/customers",
      providesTags: ["Analytics"],
    }),
    getProductPerformance: builder.query<any, Record<string, any> | void>({
      query: (params) => ({
        url: "/analytics/product-performance",
        params,
      }),
      providesTags: ["Analytics"],
    }),
    getInventoryAnalytics: builder.query<any, void>({
      query: () => "/analytics/inventory",
      providesTags: ["Analytics"],
    }),
    getStaffPerformance: builder.query<any, Record<string, any> | void>({
      query: (params) => ({
        url: "/analytics/staff-performance",
        params,
      }),
      providesTags: ["Analytics"],
    }),

    // ========== DELIVERY API ENDPOINTS ==========
    getAllDeliveries: builder.query<any[], void>({
      query: () => "/deliveries",
      providesTags: ["Delivery"],
    }),
    getDeliveryById: builder.query<any, string>({
      query: (id) => `/deliveries/${id}`,
      providesTags: ["Delivery"],
    }),
    createDelivery: builder.mutation<any, any>({
      query: (data) => ({
        url: "/deliveries",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Delivery"],
    }),
    updateDelivery: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/deliveries/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Delivery"],
    }),
    updateDeliveryStatus: builder.mutation<any, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `/deliveries/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Delivery"],
    }),
    assignDeliveryDriver: builder.mutation<any, { id: string; driverId: string }>({
      query: ({ id, driverId }) => ({
        url: `/deliveries/${id}/assign`,
        method: "PATCH",
        body: { driverId },
      }),
      invalidatesTags: ["Delivery"],
    }),
    trackDelivery: builder.query<any, string>({
      query: (id) => `/deliveries/${id}/track`,
      providesTags: ["Delivery"],
    }),
    getDeliveryDrivers: builder.query<any[], void>({
      query: () => "/deliveries/drivers",
      providesTags: ["Delivery"],
    }),

    // ========== FEEDBACK API ENDPOINTS ==========
    getAllFeedbacks: builder.query<any[], void>({
      query: () => "/feedbacks",
      providesTags: ["Feedback"],
    }),
    getFeedbackById: builder.query<any, string>({
      query: (id) => `/feedbacks/${id}`,
      providesTags: ["Feedback"],
    }),
    createFeedback: builder.mutation<any, any>({
      query: (data) => ({
        url: "/feedbacks",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Feedback"],
    }),
    updateFeedback: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/feedbacks/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Feedback"],
    }),
    deleteFeedback: builder.mutation<any, string>({
      query: (id) => ({
        url: `/feedbacks/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Feedback"],
    }),
    getRestaurantFeedbacks: builder.query<any[], string>({
      query: (restaurantId) => `/feedbacks/restaurant/${restaurantId}`,
      providesTags: ["Feedback"],
    }),
    getMenuItemFeedbacks: builder.query<any[], string>({
      query: (menuItemId) => `/feedbacks/menu-item/${menuItemId}`,
      providesTags: ["Feedback"],
    }),
    respondToFeedback: builder.mutation<any, { id: string; response: string }>({
      query: ({ id, response }) => ({
        url: `/feedbacks/${id}/respond`,
        method: "POST",
        body: { response },
      }),
      invalidatesTags: ["Feedback"],
    }),

    // ========== FINANCE API ENDPOINTS ==========
    getAllTransactions: builder.query<any[], void>({
      query: () => "/finance/transactions",
      providesTags: ["Finance"],
    }),
    getTransactionById: builder.query<any, string>({
      query: (id) => `/finance/transactions/${id}`,
      providesTags: ["Finance"],
    }),
    createTransaction: builder.mutation<any, any>({
      query: (data) => ({
        url: "/finance/transactions",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Finance"],
    }),
    getFinancialReports: builder.query<any, Record<string, any> | void>({
      query: (params) => ({
        url: "/finance/reports",
        params,
      }),
      providesTags: ["Finance"],
    }),
    getRevenueSummary: builder.query<any, Record<string, any> | void>({
      query: (params) => ({
        url: "/finance/revenue-summary",
        params,
      }),
      providesTags: ["Finance"],
    }),
    getExpenseSummary: builder.query<any, Record<string, any> | void>({
      query: (params) => ({
        url: "/finance/expense-summary",
        params,
      }),
      providesTags: ["Finance"],
    }),
    getProfitMargin: builder.query<any, Record<string, any> | void>({
      query: (params) => ({
        url: "/finance/profit-margin",
        params,
      }),
      providesTags: ["Finance"],
    }),
    exportFinancialReport: builder.mutation<any, { format: string; params?: any }>({
      query: ({ format, params }) => ({
        url: `/finance/export/${format}`,
        method: "POST",
        body: params,
      }),
    }),

    // ========== MARKETPLACE API ENDPOINTS ==========
    getAllMarketplaceItems: builder.query<any[], void>({
      query: () => "/marketplace",
      providesTags: ["Marketplace"],
    }),
    getMarketplaceItemById: builder.query<any, string>({
      query: (id) => `/marketplace/${id}`,
      providesTags: ["Marketplace"],
    }),
    searchMarketplace: builder.query<any[], Record<string, any>>({
      query: (params) => ({
        url: "/marketplace/search",
        params,
      }),
      providesTags: ["Marketplace"],
    }),
    createMarketplaceListing: builder.mutation<any, any>({
      query: (data) => ({
        url: "/marketplace/listings",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Marketplace"],
    }),
    updateMarketplaceListing: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `/marketplace/listings/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Marketplace"],
    }),
    deleteMarketplaceListing: builder.mutation<any, string>({
      query: (id) => ({
        url: `/marketplace/listings/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Marketplace"],
    }),
    getMyListings: builder.query<any[], void>({
      query: () => "/marketplace/my-listings",
      providesTags: ["Marketplace"],
    }),
    getFeaturedListings: builder.query<any[], void>({
      query: () => "/marketplace/featured",
      providesTags: ["Marketplace"],
    }),

  }),
});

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

  // GraphQL API Hooks
  useGraphqlFirstQuery,
  useGraphqlSecondMutation,
  // useGraphqlSubscription,
  // useGraphqlInfiniteQuery,

  useUploadMutation,

  // CRUD API Hooks
  // Users
  useGetAllUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,

  // Restaurants
  useGetAllRestaurantsQuery,
  useGetRestaurantByIdQuery,
  useCreateRestaurantMutation,
  useUpdateRestaurantMutation,
  useDeleteRestaurantMutation,

  // Orders
  useGetAllOrdersQuery,
  useGetOrderByIdQuery,
  useCreateOrderMutation,
  useUpdateOrderMutation,
  useDeleteOrderMutation,
  useGetMyOrdersQuery,
  useGetCurrentOrderQuery,
  useGetRestaurantOrdersQuery,
  useGetPendingOrdersQuery,
  useGetRestaurantDashboardQuery,
  useGetOrderByCodeQuery,
  useCancelOrderMutation,

  // Categories
  useGetAllCategoriesQuery,
  useGetCategoryByIdQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useUpdateStatusCategoryMutation,
  useDeleteCategoryMutation,
  useDeleteHardCategoryMutation,

  // Menus
  useGetAllMenusQuery,
  useGetMenuByIdQuery,
  useCreateMenuMutation,
  useUpdateMenuMutation,
  useDeleteMenuMutation,
  useGetAllMenuItemsQuery,
  useGetMenuItemsQuery,
  useCreateMenuItemMutation,
  useUpdateMenuItemMutation,
  useDeleteMenuItemMutation,
  useBulkUpdateMenuItemsMutation,
  useBulkToggleMenuItemsAvailabilityMutation,

  // Recipes
  useCreateRecipeMutation,
  useGetRecipesQuery,
  useCalculateRecipeCostMutation,
  useGetRecipeByIdQuery,
  useUpdateRecipeMutation,
  useGetRecipeByMenuItemIdQuery,

  // Ingredients
  useGetAllInventoryItemsQuery,
  useCreateInventoryItemMutation,
  useUpdateInventoryItemMutation,
  useDeleteInventoryItemMutation,

  // Tables
  useGetAllTablesQuery,
  useGetTablesQuery,
  useGetTableByIdQuery,
  useCreateTableMutation,
  useUpdateTableMutation,
  useDeleteTableMutation,
  useGetTablesByRestaurantQuery,
  useUpdateTableStatusMutation,
  useCheckTableAvailabilityMutation,

  // Reservations
  useGetAllReservationsQuery,
  useUpdateStatusReservationMutation,
  useCreateReservationMutation,
  useGetReservationsQuery,
  useGetTodayReservationsQuery,
  useGetUpcomingReservationsQuery,
  useCheckAvailabilityMutation,
  useCreateWalkInMutation,
  useBulkUpdateReservationsMutation,
  useReservationAnalyticsMutation,
  useGetReservationByIdQuery,
  useUpdateReservationMutation,
  useUpdateReservationStatusMutation,
  useDeleteReservationMutation,

  // Notification API Hooks
  useGetAllNotificationsQuery,
  useGetNotificationByIdQuery,
  useGetMyNotificationsQuery,
  useMarkNotificationAsReadMutation,
  useMarkAllNotificationsAsReadMutation,
  useDeleteNotificationMutation,

  // Organization API Hooks
  useGetAllOrganizationsQuery,
  useGetOrganizationByIdQuery,
  useCreateOrganizationMutation,
  useUpdateOrganizationMutation,
  useDeleteOrganizationMutation,
  useGetOrganizationMembersQuery,
  useAddOrganizationMemberMutation,
  useRemoveOrganizationMemberMutation,

  // Supply API Hooks
  useGetAllSuppliesQuery,
  useGetSupplyByIdQuery,
  useCreateSupplyMutation,
  useUpdateSupplyMutation,
  useDeleteSupplyMutation,
  useGetSuppliersQuery,
  useCreateSupplierMutation,
  useGetPurchaseOrdersQuery,
  useCreatePurchaseOrderMutation,

  // Analytics API Hooks
  useGetDashboardAnalyticsQuery,
  useGetSalesAnalyticsQuery,
  useGetRevenueAnalyticsQuery,
  useGetCustomerAnalyticsQuery,
  useGetProductPerformanceQuery,
  useGetInventoryAnalyticsQuery,
  useGetStaffPerformanceQuery,
  useGetOrderStatsQuery,
  useGetOrderAnalyticsQuery,

  // Delivery API Hooks
  useGetAllDeliveriesQuery,
  useGetDeliveryByIdQuery,
  useCreateDeliveryMutation,
  useUpdateDeliveryMutation,
  useUpdateDeliveryStatusMutation,
  useAssignDeliveryDriverMutation,
  useTrackDeliveryQuery,
  useGetDeliveryDriversQuery,

  // Feedback API Hooks
  useGetAllFeedbacksQuery,
  useGetFeedbackByIdQuery,
  useCreateFeedbackMutation,
  useUpdateFeedbackMutation,
  useDeleteFeedbackMutation,
  useGetRestaurantFeedbacksQuery,
  useGetMenuItemFeedbacksQuery,
  useRespondToFeedbackMutation,

  // Finance API Hooks
  useGetAllTransactionsQuery,
  useGetTransactionByIdQuery,
  useCreateTransactionMutation,
  useGetFinancialReportsQuery,
  useGetRevenueSummaryQuery,
  useGetExpenseSummaryQuery,
  useGetProfitMarginQuery,
  useExportFinancialReportMutation,

  // Marketplace API Hooks
  useGetAllMarketplaceItemsQuery,
  useGetMarketplaceItemByIdQuery,
  useSearchMarketplaceQuery,
  useCreateMarketplaceListingMutation,
  useUpdateMarketplaceListingMutation,
  useDeleteMarketplaceListingMutation,
  useGetMyListingsQuery,
  useGetFeaturedListingsQuery,

  // useUpdateUserMutation,
  // useCreateCourseMutation,
  // useUpdateCourseMutation,
  // useDeleteCourseMutation,
  // useGetCoursesQuery,
  // useGetCourseQuery,
  // useGetUploadVideoUrlMutation,
  // useGetTransactionsQuery,
  // useCreateTransactionMutation,
  // useCreateStripePaymentIntentMutation,
  // useGetUserEnrolledCoursesQuery,
  // useGetUserCourseProgressQuery,
  // useUpdateUserCourseProgressMutation,
} = api;


// export interface Product {
//     productId: string;
//     name: string;
//     price: number;
//     rating?: number;
//     stockQuantity: number;
// }
//
// export interface NewProduct {
//     name: string;
//     price: number;
//     rating?: number;
//     stockQuantity: number;
// }
//
// export interface SalesSummary {
//     salesSummaryId: string;
//     totalValue: number;
//     changePercentage?: number;
//     date: string;
// }
//
// export interface PurchaseSummary {
//     purchaseSummaryId: string;
//     totalPurchased: number;
//     changePercentage?: number;
//     date: string;
// }
//
// export interface ExpenseSummary {
//     expenseSummaryId: string;
//     totalExpenses: number;
//     date: string;
// }
//
// export interface ExpenseByCategorySummary {
//     expenseByCategorySummaryId: string;
//     category: string;
//     amount: string;
//     date: string;
// }
//
// export interface DashboardMetrics {
//     popularProducts: Product[];
//     salesSummary: SalesSummary[];
//     purchaseSummary: PurchaseSummary[];
//     expenseSummary: ExpenseSummary[];
//     expenseByCategorySummary: ExpenseByCategorySummary[];
// }
//
// export interface User {
//     userId: string;
//     name: string;
//     email: string;
// }
//
// export const api = createApi({
//     baseQuery: fetchBaseQuery({ baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL }),
//     reducerPath: "api",
//     tagTypes: ["Users", "DashboardMetrics", "Products", "Expenses"],
//     endpoints: (build) => ({
//         getUsers: build.query<User[], void>({
//             query: (id) => `/users/${id}`,
//             providesTags: ["Users"],
//         }),
//         getDashboardMetrics: build.query<DashboardMetrics, void>({
//             query: () => "/dashboard",
//             providesTags: ["DashboardMetrics"],
//         }),
//         getProducts: build.query<Product[], string | void>({
//             query: (search) => ({
//                 url: "/products",
//                 params: search ? { search } : {},
//             }),
//             providesTags: ["Products"],
//         }),
//         createProduct: build.mutation<Product, NewProduct>({
//             query: (newProduct) => ({
//                 url: "/products",
//                 method: "POST",
//                 body: newProduct,
//             }),
//             invalidatesTags: ["Products"],
//         }),
//         getExpensesByCategory: build.query<ExpenseByCategorySummary[], void>({
//             query: () => "/expenses",
//             providesTags: ["Expenses"],
//         }),
//     }),
// });
//
// export const {
//     useGetDashboardMetricsQuery,
//     useGetProductsQuery,
//     useCreateProductMutation,
//     useGetUsersQuery,
//     useGetExpensesByCategoryQuery,
// } = api;

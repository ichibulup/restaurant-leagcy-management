import { Router } from 'express';
import {
  // Order controllers
  createOrder,
  getOrderById,
  getOrders,
  updateOrder,
  deleteOrder,
  
  // Order item controllers
  createOrderItem,
  getOrderItemById,
  getOrderItems,
  updateOrderItem,
  deleteOrderItem,
  
  // Order item option controllers
  createOrderItemOption,
  updateOrderItemOption,
  deleteOrderItemOption,
  
  // Order status history controllers
  createOrderStatusHistory,
  getOrderStatusHistory,
  
  // Payment controllers
  createPayment,
  getPaymentById,
  getPayments,
  updatePayment,
  deletePayment,
  
  // Refund controllers
  createRefund,
  getRefundById,
  getRefunds,
  updateRefund,
  deleteRefund,
  
  // Payment intent controllers
  createPaymentIntent,
  getPaymentIntentById,
  getPaymentIntents,
  updatePaymentIntent,
  deletePaymentIntent,
  
  // Bulk operation controllers
  bulkUpdateOrderStatus,
  bulkUpdateOrderItemCookingStatus,
  bulkUpdatePaymentStatus,
  
  // Special query controllers
  getOrderStatistics,
  getPaymentSummary,
  getOrderRevenue,
} from '@/controllers/order';

const router = Router();

// =========================
// ORDER ROUTES
// =========================

// Create a new order
router.post('/orders', createOrder);

// Get all orders with filtering and pagination
router.get('/orders', getOrders);

// Get order by ID
router.get('/orders/:id', getOrderById);

// Update order
router.put('/orders/:id', updateOrder);

// Delete order
router.delete('/orders/:id', deleteOrder);

// =========================
// ORDER ITEM ROUTES
// =========================

// Create a new order item
router.post('/order-items', createOrderItem);

// Get all order items with filtering and pagination
router.get('/order-items', getOrderItems);

// Get order item by ID
router.get('/order-items/:id', getOrderItemById);

// Update order item
router.put('/order-items/:id', updateOrderItem);

// Delete order item
router.delete('/order-items/:id', deleteOrderItem);

// =========================
// ORDER ITEM OPTION ROUTES
// =========================

// Create a new order item option
router.post('/order-item-options', createOrderItemOption);

// Update order item option
router.put('/order-item-options/:id', updateOrderItemOption);

// Delete order item option
router.delete('/order-item-options/:id', deleteOrderItemOption);

// =========================
// ORDER STATUS HISTORY ROUTES
// =========================

// Create a new order status history
router.post('/order-status-history', createOrderStatusHistory);

// Get all order status history with filtering and pagination
router.get('/order-status-history', getOrderStatusHistory);

// =========================
// PAYMENT ROUTES
// =========================

// Create a new payment
router.post('/payments', createPayment);

// Get all payments with filtering and pagination
router.get('/payments', getPayments);

// Get payment by ID
router.get('/payments/:id', getPaymentById);

// Update payment
router.put('/payments/:id', updatePayment);

// Delete payment
router.delete('/payments/:id', deletePayment);

// =========================
// REFUND ROUTES
// =========================

// Create a new refund
router.post('/refunds', createRefund);

// Get all refunds with filtering and pagination
router.get('/refunds', getRefunds);

// Get refund by ID
router.get('/refunds/:id', getRefundById);

// Update refund
router.put('/refunds/:id', updateRefund);

// Delete refund
router.delete('/refunds/:id', deleteRefund);

// =========================
// PAYMENT INTENT ROUTES
// =========================

// Create a new payment intent
router.post('/payment-intents', createPaymentIntent);

// Get all payment intents with filtering and pagination
router.get('/payment-intents', getPaymentIntents);

// Get payment intent by ID
router.get('/payment-intents/:id', getPaymentIntentById);

// Update payment intent
router.put('/payment-intents/:id', updatePaymentIntent);

// Delete payment intent
router.delete('/payment-intents/:id', deletePaymentIntent);

// =========================
// BULK OPERATION ROUTES
// =========================

// Bulk update order status
router.patch('/orders/bulk-update-status', bulkUpdateOrderStatus);

// Bulk update order item cooking status
router.patch('/order-items/bulk-update-cooking-status', bulkUpdateOrderItemCookingStatus);

// Bulk update payment status
router.patch('/payments/bulk-update-status', bulkUpdatePaymentStatus);

// =========================
// SPECIAL QUERY ROUTES
// =========================

// Get order statistics
router.get('/orders/statistics', getOrderStatistics);

// Get payment summary
router.get('/payments/summary', getPaymentSummary);

// Get order revenue
router.get('/orders/revenue', getOrderRevenue);

export default router;

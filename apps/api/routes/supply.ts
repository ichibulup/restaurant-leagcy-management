import { Router } from 'express';
import {
  // Supplier controllers
  createSupplierController,
  getSupplierByIdController,
  getSuppliersController,
  updateSupplierController,
  deleteSupplierController,
  
  // Supplier Item controllers
  createSupplierItemController,
  getSupplierItemByIdController,
  getSupplierItemsController,
  updateSupplierItemController,
  deleteSupplierItemController,
  
  // Purchase Order controllers
  createPurchaseOrderController,
  getPurchaseOrderByIdController,
  getPurchaseOrdersController,
  updatePurchaseOrderController,
  deletePurchaseOrderController,
  
  // Purchase Order Item controllers
  createPurchaseOrderItemController,
  getPurchaseOrderItemByIdController,
  getPurchaseOrderItemsController,
  updatePurchaseOrderItemController,
  deletePurchaseOrderItemController,
  
  // Bulk operation controllers
  bulkUpdateSupplierStatusController,
  bulkUpdatePurchaseOrderStatusController,
  bulkUpdateSupplierItemPricesController,
  
  // Special query controllers
  getSupplierPerformanceController,
  getPurchaseOrderSummaryController,
  getSupplierComparisonController,
  getPurchaseOrderAnalyticsController,
  
  // Workflow controllers
  sendPurchaseOrderController,
  confirmPurchaseOrderController,
  receivePurchaseOrderController,
  cancelPurchaseOrderController,
} from '@/controllers/supply';

const router = Router();

// =========================
// SUPPLIER ROUTES
// =========================

// Create supplier
router.post('/suppliers', createSupplierController);

// Get all suppliers with filtering and pagination
router.get('/suppliers', getSuppliersController);

// Get supplier by ID
router.get('/suppliers/:id', getSupplierByIdController);

// Update supplier
router.put('/suppliers/:id', updateSupplierController);

// Delete supplier
router.delete('/suppliers/:id', deleteSupplierController);

// =========================
// SUPPLIER ITEM ROUTES
// =========================

// Create supplier item
router.post('/supplier-items', createSupplierItemController);

// Get all supplier items with filtering and pagination
router.get('/supplier-items', getSupplierItemsController);

// Get supplier item by ID
router.get('/supplier-items/:id', getSupplierItemByIdController);

// Update supplier item
router.put('/supplier-items/:id', updateSupplierItemController);

// Delete supplier item
router.delete('/supplier-items/:id', deleteSupplierItemController);

// =========================
// PURCHASE ORDER ROUTES
// =========================

// Create purchase order
router.post('/purchase-orders', createPurchaseOrderController);

// Get all purchase orders with filtering and pagination
router.get('/purchase-orders', getPurchaseOrdersController);

// Get purchase order by ID
router.get('/purchase-orders/:id', getPurchaseOrderByIdController);

// Update purchase order
router.put('/purchase-orders/:id', updatePurchaseOrderController);

// Delete purchase order
router.delete('/purchase-orders/:id', deletePurchaseOrderController);

// =========================
// PURCHASE ORDER ITEM ROUTES
// =========================

// Create purchase order item
router.post('/purchase-order-items', createPurchaseOrderItemController);

// Get all purchase order items with filtering and pagination
router.get('/purchase-order-items', getPurchaseOrderItemsController);

// Get purchase order item by ID
router.get('/purchase-order-items/:id', getPurchaseOrderItemByIdController);

// Update purchase order item
router.put('/purchase-order-items/:id', updatePurchaseOrderItemController);

// Delete purchase order item
router.delete('/purchase-order-items/:id', deletePurchaseOrderItemController);

// =========================
// BULK OPERATION ROUTES
// =========================

// Bulk update supplier status
router.patch('/suppliers/bulk-update-status', bulkUpdateSupplierStatusController);

// Bulk update purchase order status
router.patch('/purchase-orders/bulk-update-status', bulkUpdatePurchaseOrderStatusController);

// Bulk update supplier item prices
router.patch('/supplier-items/bulk-update-prices', bulkUpdateSupplierItemPricesController);

// =========================
// SPECIAL QUERY ROUTES
// =========================

// Get supplier performance metrics
router.get('/suppliers/performance', getSupplierPerformanceController);

// Get purchase order summary
router.get('/purchase-orders/summary', getPurchaseOrderSummaryController);

// Get supplier comparison for specific inventory item
router.get('/suppliers/comparison', getSupplierComparisonController);

// Get purchase order analytics
router.get('/purchase-orders/analytics', getPurchaseOrderAnalyticsController);

// =========================
// WORKFLOW ROUTES
// =========================

// Send purchase order to supplier
router.post('/purchase-orders/send', sendPurchaseOrderController);

// Confirm purchase order with supplier
router.post('/purchase-orders/confirm', confirmPurchaseOrderController);

// Receive purchase order items
router.post('/purchase-orders/receive', receivePurchaseOrderController);

// Cancel purchase order
router.post('/purchase-orders/cancel', cancelPurchaseOrderController);

export default router;

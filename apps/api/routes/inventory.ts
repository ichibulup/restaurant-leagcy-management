import { Router } from 'express';
import {
  // Warehouse controllers
  createWarehouseController,
  getWarehouseByIdController,
  getWarehousesController,
  updateWarehouseController,
  deleteWarehouseController,
  
  // Inventory Item controllers
  createInventoryItemController,
  getInventoryItemByIdController,
  getInventoryItemsController,
  updateInventoryItemController,
  deleteInventoryItemController,
  
  // Inventory Transaction controllers
  createInventoryTransactionController,
  getInventoryTransactionByIdController,
  getInventoryTransactionsController,
  updateInventoryTransactionController,
  deleteInventoryTransactionController,
  
  // Inventory Balance controllers
  createInventoryBalanceController,
  getInventoryBalanceByIdController,
  getInventoryBalancesController,
  updateInventoryBalanceController,
  deleteInventoryBalanceController,
  
  // Warehouse Transfer controllers
  createWarehouseTransferController,
  getWarehouseTransferByIdController,
  getWarehouseTransfersController,
  updateWarehouseTransferController,
  deleteWarehouseTransferController,
  
  // Warehouse Transfer Item controllers
  createWarehouseTransferItemController,
  updateWarehouseTransferItemController,
  deleteWarehouseTransferItemController,
  
  // Warehouse Receipt controllers
  createWarehouseReceiptController,
  getWarehouseReceiptByIdController,
  getWarehouseReceiptsController,
  updateWarehouseReceiptController,
  deleteWarehouseReceiptController,
  
  // Warehouse Receipt Item controllers
  createWarehouseReceiptItemController,
  updateWarehouseReceiptItemController,
  deleteWarehouseReceiptItemController,
  
  // Warehouse Issue controllers
  createWarehouseIssueController,
  getWarehouseIssueByIdController,
  getWarehouseIssuesController,
  updateWarehouseIssueController,
  deleteWarehouseIssueController,
  
  // Warehouse Issue Item controllers
  createWarehouseIssueItemController,
  updateWarehouseIssueItemController,
  deleteWarehouseIssueItemController,
  
  // Bulk operation controllers
  bulkUpdateInventoryQuantitiesController,
  bulkUpdateWarehouseStatusController,
  
  // Special query controllers
  getInventoryLowStockController,
  getInventoryExpiryController,
  getInventoryValuationController,
  getInventoryMovementController,
} from '@/controllers/inventory';

const router = Router();

// =========================
// WAREHOUSE ROUTES
// =========================

// Create warehouse
router.post('/warehouses', createWarehouseController);

// Get all warehouses with filtering and pagination
router.get('/warehouses', getWarehousesController);

// Get warehouse by ID
router.get('/warehouses/:id', getWarehouseByIdController);

// Update warehouse
router.put('/warehouses/:id', updateWarehouseController);

// Delete warehouse
router.delete('/warehouses/:id', deleteWarehouseController);

// =========================
// INVENTORY ITEM ROUTES
// =========================

// Create inventory item
router.post('/inventory-items', createInventoryItemController);

// Get all inventory items with filtering and pagination
router.get('/inventory-items', getInventoryItemsController);

// Get inventory item by ID
router.get('/inventory-items/:id', getInventoryItemByIdController);

// Update inventory item
router.put('/inventory-items/:id', updateInventoryItemController);

// Delete inventory item
router.delete('/inventory-items/:id', deleteInventoryItemController);

// =========================
// INVENTORY TRANSACTION ROUTES
// =========================

// Create inventory transaction
router.post('/inventory-transactions', createInventoryTransactionController);

// Get all inventory transactions with filtering and pagination
router.get('/inventory-transactions', getInventoryTransactionsController);

// Get inventory transaction by ID
router.get('/inventory-transactions/:id', getInventoryTransactionByIdController);

// Update inventory transaction
router.put('/inventory-transactions/:id', updateInventoryTransactionController);

// Delete inventory transaction
router.delete('/inventory-transactions/:id', deleteInventoryTransactionController);

// =========================
// INVENTORY BALANCE ROUTES
// =========================

// Create inventory balance
router.post('/inventory-balances', createInventoryBalanceController);

// Get all inventory balances with filtering and pagination
router.get('/inventory-balances', getInventoryBalancesController);

// Get inventory balance by ID
router.get('/inventory-balances/:id', getInventoryBalanceByIdController);

// Update inventory balance
router.put('/inventory-balances/:id', updateInventoryBalanceController);

// Delete inventory balance
router.delete('/inventory-balances/:id', deleteInventoryBalanceController);

// =========================
// WAREHOUSE TRANSFER ROUTES
// =========================

// Create warehouse transfer
router.post('/warehouse-transfers', createWarehouseTransferController);

// Get all warehouse transfers with filtering and pagination
router.get('/warehouse-transfers', getWarehouseTransfersController);

// Get warehouse transfer by ID
router.get('/warehouse-transfers/:id', getWarehouseTransferByIdController);

// Update warehouse transfer
router.put('/warehouse-transfers/:id', updateWarehouseTransferController);

// Delete warehouse transfer
router.delete('/warehouse-transfers/:id', deleteWarehouseTransferController);

// =========================
// WAREHOUSE TRANSFER ITEM ROUTES
// =========================

// Create warehouse transfer item
router.post('/warehouse-transfer-items', createWarehouseTransferItemController);

// Update warehouse transfer item
router.put('/warehouse-transfer-items/:id', updateWarehouseTransferItemController);

// Delete warehouse transfer item
router.delete('/warehouse-transfer-items/:id', deleteWarehouseTransferItemController);

// =========================
// WAREHOUSE RECEIPT ROUTES
// =========================

// Create warehouse receipt
router.post('/warehouse-receipts', createWarehouseReceiptController);

// Get all warehouse receipts with filtering and pagination
router.get('/warehouse-receipts', getWarehouseReceiptsController);

// Get warehouse receipt by ID
router.get('/warehouse-receipts/:id', getWarehouseReceiptByIdController);

// Update warehouse receipt
router.put('/warehouse-receipts/:id', updateWarehouseReceiptController);

// Delete warehouse receipt
router.delete('/warehouse-receipts/:id', deleteWarehouseReceiptController);

// =========================
// WAREHOUSE RECEIPT ITEM ROUTES
// =========================

// Create warehouse receipt item
router.post('/warehouse-receipt-items', createWarehouseReceiptItemController);

// Update warehouse receipt item
router.put('/warehouse-receipt-items/:id', updateWarehouseReceiptItemController);

// Delete warehouse receipt item
router.delete('/warehouse-receipt-items/:id', deleteWarehouseReceiptItemController);

// =========================
// WAREHOUSE ISSUE ROUTES
// =========================

// Create warehouse issue
router.post('/warehouse-issues', createWarehouseIssueController);

// Get all warehouse issues with filtering and pagination
router.get('/warehouse-issues', getWarehouseIssuesController);

// Get warehouse issue by ID
router.get('/warehouse-issues/:id', getWarehouseIssueByIdController);

// Update warehouse issue
router.put('/warehouse-issues/:id', updateWarehouseIssueController);

// Delete warehouse issue
router.delete('/warehouse-issues/:id', deleteWarehouseIssueController);

// =========================
// WAREHOUSE ISSUE ITEM ROUTES
// =========================

// Create warehouse issue item
router.post('/warehouse-issue-items', createWarehouseIssueItemController);

// Update warehouse issue item
router.put('/warehouse-issue-items/:id', updateWarehouseIssueItemController);

// Delete warehouse issue item
router.delete('/warehouse-issue-items/:id', deleteWarehouseIssueItemController);

// =========================
// BULK OPERATION ROUTES
// =========================

// Bulk update inventory quantities
router.patch('/inventory-items/bulk-update-quantities', bulkUpdateInventoryQuantitiesController);

// Bulk update warehouse status
router.patch('/warehouses/bulk-update-status', bulkUpdateWarehouseStatusController);

// =========================
// SPECIAL QUERY ROUTES
// =========================

// Get inventory low stock items
router.get('/inventory-items/low-stock', getInventoryLowStockController);

// Get inventory items expiring soon
router.get('/inventory-items/expiry', getInventoryExpiryController);

// Get inventory valuation
router.get('/inventory/valuation', getInventoryValuationController);

// Get inventory movement report
router.get('/inventory/movement', getInventoryMovementController);

export default router;

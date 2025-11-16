import { Router } from 'express';
import {
  // Table controllers
  createTable,
  getTableById,
  getTables,
  updateTable,
  deleteTable,
  
  // Reservation controllers
  createReservation,
  getReservationById,
  getReservations,
  updateReservation,
  deleteReservation,
  
  // Table order controllers
  createTableOrder,
  getTableOrderById,
  getTableOrders,
  updateTableOrder,
  deleteTableOrder,
  
  // Staff schedule controllers
  createStaffSchedule,
  getStaffScheduleById,
  getStaffSchedules,
  updateStaffSchedule,
  deleteStaffSchedule,
  
  // Staff attendance controllers
  createStaffAttendance,
  getStaffAttendanceById,
  getStaffAttendance,
  updateStaffAttendance,
  deleteStaffAttendance,
  
  // Bulk operation controllers
  bulkUpdateTableStatus,
  bulkUpdateReservationStatus,
  bulkUpdateStaffScheduleStatus,
  
  // Special query controllers
  getTableAvailability,
  checkStaffScheduleConflict,
} from '@/controllers/restaurant';
import {
  createRestaurant,
  getRestaurantById,
  getRestaurants,
  updateRestaurant,
  deleteRestaurant,

  // Restaurant chain controllers
  createRestaurantChain,
  getRestaurantChainById,
  getRestaurantChains,
  updateRestaurantChain,
  deleteRestaurantChain,

  // Restaurant user role controllers
  createRestaurantUserRole,
  getRestaurantUserRoleById,
  getRestaurantUserRoles,
  updateRestaurantUserRole,
  deleteRestaurantUserRole,
  bulkAddStaff,
  getRestaurantStaffStatistics,
} from "@/controllers/organization";

const router = Router();

// =========================
// TABLE ROUTES
// =========================

// Create a new table
router.post('/tables', createTable);

// Get all tables with filtering and pagination
router.get('/tables', getTables);

// Get table by ID
router.get('/tables/:id', getTableById);

// Update table
router.put('/tables/:id', updateTable);

// Delete table
router.delete('/tables/:id', deleteTable);

// =========================
// RESERVATION ROUTES
// =========================

// Create a new reservation
router.post('/reservations', createReservation);

// Get all reservations with filtering and pagination
router.get('/reservations', getReservations);

// Get reservation by ID
router.get('/reservations/:id', getReservationById);

// Update reservation
router.put('/reservations/:id', updateReservation);

// Delete reservation
router.delete('/reservations/:id', deleteReservation);

// =========================
// TABLE ORDER ROUTES
// =========================

// Create a new table order
router.post('/table-orders', createTableOrder);

// Get all table orders with filtering and pagination
router.get('/table-orders', getTableOrders);

// Get table order by ID
router.get('/table-orders/:id', getTableOrderById);

// Update table order
router.put('/table-orders/:id', updateTableOrder);

// Delete table order
router.delete('/table-orders/:id', deleteTableOrder);

// =========================
// STAFF SCHEDULE ROUTES
// =========================

// Create a new staff schedule
router.post('/staff-schedules', createStaffSchedule);

// Get all staff schedules with filtering and pagination
router.get('/staff-schedules', getStaffSchedules);

// Get staff schedule by ID
router.get('/staff-schedules/:id', getStaffScheduleById);

// Update staff schedule
router.put('/staff-schedules/:id', updateStaffSchedule);

// Delete staff schedule
router.delete('/staff-schedules/:id', deleteStaffSchedule);

// =========================
// STAFF ATTENDANCE ROUTES
// =========================

// Create a new staff attendance
router.post('/staff-attendance', createStaffAttendance);

// Get all staff attendance with filtering and pagination
router.get('/staff-attendance', getStaffAttendance);

// Get staff attendance by ID
router.get('/staff-attendance/:id', getStaffAttendanceById);

// Update staff attendance
router.put('/staff-attendance/:id', updateStaffAttendance);

// Delete staff attendance
router.delete('/staff-attendance/:id', deleteStaffAttendance);

// =========================
// BULK OPERATION ROUTES
// =========================

// Bulk update table status
router.patch('/tables/bulk-update-status', bulkUpdateTableStatus);

// Bulk update reservation status
router.patch('/reservations/bulk-update-status', bulkUpdateReservationStatus);

// Bulk update staff schedule status
router.patch('/staff-schedules/bulk-update-status', bulkUpdateStaffScheduleStatus);

// =========================
// SPECIAL QUERY ROUTES
// =========================

// Get table availability
router.get('/tables/availability', getTableAvailability);

// Check staff schedule conflict
router.post('/staff-schedules/check-conflict', checkStaffScheduleConflict);

// =========================
// RESTAURANT CHAIN ROUTES
// =========================

// Create a new restaurant chain
router.post('/chains', createRestaurantChain);

// Get all restaurant chains with filtering
router.get('/chains', getRestaurantChains);

// Get restaurant chain by ID
router.get('/chains/:id', getRestaurantChainById);

// Update restaurant chain
router.put('/chains/:id', updateRestaurantChain);

// Delete restaurant chain
router.delete('/chains/:id', deleteRestaurantChain);

// =========================
// RESTAURANT USER ROLE ROUTES
// =========================

// Create restaurant user role
router.post('/user-roles', createRestaurantUserRole);

// Get all restaurant user roles with filtering
router.get('/user-roles', getRestaurantUserRoles);

// Get restaurant user role by ID
router.get('/user-roles/:id', getRestaurantUserRoleById);

// Update restaurant user role
router.put('/user-roles/:id', updateRestaurantUserRole);

// Delete restaurant user role
router.delete('/user-roles/:id', deleteRestaurantUserRole);

// Bulk add staff to restaurant
router.post('/user-roles/bulk-add', bulkAddStaff);

// Get restaurant staff statistics
router.get('/user-roles/restaurants/:restaurantId/statistics', getRestaurantStaffStatistics);


// =========================
// RESTAURANT ROUTES
// =========================

// Create restaurant
router.post('/', createRestaurant);

// Get all restaurant
router.get('/', getRestaurants);

// Get restaurant by ID
router.get('/:id', getRestaurantById);

// Update restaurant
router.put('/:id', updateRestaurant);

// Delete restaurant
router.delete('/:id', deleteRestaurant);

// Get restaurant staff statistics
// router.get('/:restaurantId/statistics', getRestaurantStaffStatistics);

export default router;

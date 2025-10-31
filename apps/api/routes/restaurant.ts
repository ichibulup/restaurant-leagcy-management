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

export default router;

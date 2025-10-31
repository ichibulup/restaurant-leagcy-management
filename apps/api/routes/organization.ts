import { Router } from 'express';
import {
  // Organization controllers
  createOrganization,
  getOrganizationById,
  getOrganizations,
  updateOrganization,
  deleteOrganization,
  transferOwnership,
  getOrganizationStatistics,
  
  // Organization membership controllers
  createOrganizationMembership,
  getOrganizationMembershipById,
  getOrganizationMemberships,
  updateOrganizationMembership,
  deleteOrganizationMembership,
  bulkAddMembers,
  bulkUpdateMemberRoles,
  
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
} from '@/controllers/organization';

const router = Router();

// =========================
// ORGANIZATION ROUTES
// =========================

// Create a new organization
router.post('/organizations', createOrganization);

// Get all organizations with filtering and pagination
router.get('/organizations', getOrganizations);

// Get organization by ID
router.get('/organizations/:id', getOrganizationById);

// Update organization
router.put('/organizations/:id', updateOrganization);

// Delete organization
router.delete('/organizations/:id', deleteOrganization);

// Transfer organization ownership
router.post('/organizations/transfer-ownership', transferOwnership);

// Get organization statistics
router.get('/organizations/:id/statistics', getOrganizationStatistics);

// =========================
// ORGANIZATION MEMBERSHIP ROUTES
// =========================

// Create organization membership
router.post('/organization-memberships', createOrganizationMembership);

// Get all memberships with filtering
router.get('/organization-memberships', getOrganizationMemberships);

// Get membership by ID
router.get('/organization-memberships/:id', getOrganizationMembershipById);

// Update organization membership
router.put('/organization-memberships/:id', updateOrganizationMembership);

// Delete organization membership
router.delete('/organization-memberships/:id', deleteOrganizationMembership);

// Bulk add members to organization
router.post('/organization-memberships/bulk-add', bulkAddMembers);

// Bulk update member roles
router.patch('/organization-memberships/bulk-update-roles', bulkUpdateMemberRoles);

// =========================
// RESTAURANT CHAIN ROUTES
// =========================

// Create a new restaurant chain
router.post('/restaurant-chains', createRestaurantChain);

// Get all restaurant chains with filtering
router.get('/restaurant-chains', getRestaurantChains);

// Get restaurant chain by ID
router.get('/restaurant-chains/:id', getRestaurantChainById);

// Update restaurant chain
router.put('/restaurant-chains/:id', updateRestaurantChain);

// Delete restaurant chain
router.delete('/restaurant-chains/:id', deleteRestaurantChain);

// =========================
// RESTAURANT USER ROLE ROUTES
// =========================

// Create restaurant user role
router.post('/restaurant-user-roles', createRestaurantUserRole);

// Get all restaurant user roles with filtering
router.get('/restaurant-user-roles', getRestaurantUserRoles);

// Get restaurant user role by ID
router.get('/restaurant-user-roles/:id', getRestaurantUserRoleById);

// Update restaurant user role
router.put('/restaurant-user-roles/:id', updateRestaurantUserRole);

// Delete restaurant user role
router.delete('/restaurant-user-roles/:id', deleteRestaurantUserRole);

// Bulk add staff to restaurant
router.post('/restaurant-user-roles/bulk-add', bulkAddStaff);

// Get restaurant staff statistics
router.get('/restaurant-user-roles/restaurants/:restaurantId/statistics', getRestaurantStaffStatistics);

export default router;

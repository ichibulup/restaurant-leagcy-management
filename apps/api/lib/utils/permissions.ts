import { prisma } from "@/lib/prisma";
import { RestaurantStaffRole, UserRole } from "@/prisma/generated/client";

export type Actor = {
  id: string;
  role: UserRole;
};

export const isAdminRole = (role: UserRole) =>
  role === UserRole.admin || role === UserRole.master;

export const getActorOrThrow = async (userId: string): Promise<Actor> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  });

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};

export const requireOrganizationAdminOrSupplierLeader = async (
  userId: string,
  organizationId: string,
) => {
  const actor = await getActorOrThrow(userId);

  if (isAdminRole(actor.role)) {
    return actor;
  }

  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: { ownerId: true },
  });

  if (!organization) {
    throw new Error("Organization not found");
  }

  if (actor.role === UserRole.supplier && organization.ownerId === actor.id) {
    return actor;
  }

  throw new Error("Forbidden");
};

export const requireManagerOrAdminForRestaurant = async (
  userId: string,
  restaurantId: string,
) => {
  const actor = await getActorOrThrow(userId);

  if (isAdminRole(actor.role)) {
    return actor;
  }

  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: { managerId: true },
  });

  if (!restaurant) {
    throw new Error("Restaurant not found");
  }

  if (restaurant.managerId === userId) {
    return actor;
  }

  const managerRole = await prisma.restaurantUserRole.findFirst({
    where: {
      restaurantId,
      userId,
      role: RestaurantStaffRole.manager,
      status: "active",
    },
    select: { id: true },
  });

  if (!managerRole) {
    throw new Error("Forbidden");
  }

  return actor;
};

export const requireManagerAccessToStaff = async (
  userId: string,
  staffId: string,
) => {
  const actor = await getActorOrThrow(userId);

  if (isAdminRole(actor.role)) {
    return actor;
  }

  const [managedRoles, managedRestaurantsByOwner] = await Promise.all([
    prisma.restaurantUserRole.findMany({
      where: {
        userId,
        role: RestaurantStaffRole.manager,
        status: "active",
      },
      select: { restaurantId: true },
    }),
    prisma.restaurant.findMany({
      where: { managerId: userId },
      select: { id: true },
    }),
  ]);

  const managedRestaurantIds = [
    ...managedRoles.map((item) => item.restaurantId),
    ...managedRestaurantsByOwner.map((item) => item.id),
  ];

  if (managedRestaurantIds.length === 0) {
    throw new Error("Forbidden");
  }
  const staffAssignment = await prisma.restaurantUserRole.findFirst({
    where: {
      userId: staffId,
      restaurantId: { in: managedRestaurantIds },
    },
    select: { id: true },
  });

  if (!staffAssignment) {
    throw new Error("Forbidden");
  }

  return actor;
};

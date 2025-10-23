import { PrismaClient } from '@prisma/client';
import {
  CreateMenu,
  UpdateMenu,
  MenuQuery
} from '@/schemas/menu';

const prisma = new PrismaClient();

// export const getMenus = async (query: MenuQuery) => {
//   try {
//     const {
//       restaurantId,
//       isActive,
//       name,
//       // page = 1,
//       // limit = 10,
//       // sortBy = 'displayOrder',
//       // sortOrder = 'asc',
//     } = query;
//
//     const where: any = {};
//     if (restaurantId) where.restaurantId = restaurantId;
//     if (isActive !== undefined) where.isActive = isActive;
//     if (name) where.name = { contains: name, mode: 'insensitive' };
//
//     const total = await prisma.menu.count({ where });
//     const menus = await prisma.menu.findMany({
//       where,
//       include: { items: true, restaurant: true },
//       orderBy: { [sortBy]: sortOrder },
//       skip: (page - 1) * limit,
//       take: limit,
//     });
//
//     return { menus, page, limit, total, totalPages: Math.ceil(total / limit) };
//   } catch (error) {
//     if (error instanceof Error) throw new Error(`Failed to get menus: ${error.message}`);
//     throw new Error('Failed to get menus');
//   }
// };

export const getMenuById = async (id: string) => {
  try {
    return await prisma.menu.findUnique({
      where: { id },
      include: { items: true, restaurant: true },
    });
  } catch (error) {
    if (error instanceof Error) throw new Error(`Failed to get menu: ${error.message}`);
    throw new Error('Failed to get menu');
  }
};

export const createMenu = async (data: CreateMenu) => {
  try {
    return await prisma.menu.create({
      data: {
        restaurantId: data.restaurantId,
        name: data.name,
        description: data.description ?? null,
        isActive: data.isActive ?? true,
        displayOrder: data.displayOrder ?? 0,
        imageUrl: data.imageUrl ?? null,
      },
      include: { items: true },
    });
  } catch (error) {
    if (error instanceof Error) throw new Error(`Failed to create menu: ${error.message}`);
    throw new Error('Failed to create menu');
  }
};

export const updateMenu = async (id: string, data: UpdateMenu) => {
  try {
    const existing = await prisma.menu.findUnique({ where: { id } });
    if (!existing) throw new Error('Menu not found');
    return await prisma.menu.update({
      where: { id },
      data: {
        name: data.name ?? undefined,
        description: data.description ?? undefined,
        isActive: data.isActive ?? undefined,
        displayOrder: data.displayOrder ?? undefined,
        imageUrl: data.imageUrl ?? undefined,
        updatedAt: new Date(),
      },
      include: { items: true },
    });
  } catch (error) {
    if (error instanceof Error) throw new Error(`Failed to update menu: ${error.message}`);
    throw new Error('Failed to update menu');
  }
};

export const deleteMenu = async (id: string) => {
  try {
    await prisma.menu.update({ where: { id }, data: { isActive: false, updatedAt: new Date() } });
  } catch (error) {
    if (error instanceof Error) throw new Error(`Failed to delete menu: ${error.message}`);
    throw new Error('Failed to delete menu');
  }
};

export const hardDeleteMenu = async (id: string) => {
  try {
    const count = await prisma.menuItem.count({ where: { menuId: id } });
    if (count > 0) throw new Error('Cannot hard delete menu with attached menu items');
    await prisma.menu.delete({ where: { id } });
  } catch (error) {
    if (error instanceof Error) throw new Error(`Failed to hard delete menu: ${error.message}`);
    throw new Error('Failed to hard delete menu');
  }
};

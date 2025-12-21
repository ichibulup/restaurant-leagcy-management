/*
  Warnings:

  - You are about to drop the column `maxQuantity` on the `InventoryItem` table. All the data in the column will be lost.
  - You are about to drop the column `minQuantity` on the `InventoryItem` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "InventoryItem" DROP COLUMN "maxQuantity",
DROP COLUMN "minQuantity";

/*
  Warnings:

  - You are about to drop the column `attachment` on the `projects` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `projects` DROP COLUMN `attachment`,
    ADD COLUMN `attachment_name` VARCHAR(191) NULL,
    ADD COLUMN `attachment_url` VARCHAR(191) NULL;

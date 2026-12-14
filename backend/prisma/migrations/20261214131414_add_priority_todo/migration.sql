/*
  Warnings:

  - You are about to alter the column `description` on the `todo` table. The data in that column could be lost. The data in that column will be cast from `Text` to `Json`.
  - Added the required column `completed_at` to the `todo` table without a default value. This is not possible if the table is not empty.
  - Added the required column `priority` to the `todo` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `todo` ADD COLUMN `completed_at` DATETIME(3) NOT NULL,
    ADD COLUMN `priority` INTEGER NOT NULL,
    MODIFY `description` JSON NULL,
    MODIFY `completed` ENUM('completed', 'progress', 'incompleted') NULL DEFAULT 'incompleted';

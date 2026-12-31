/*
  Warnings:

  - You are about to drop the `projects_assigned` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `projects_assigned` DROP FOREIGN KEY `projects_assigned_member_id_fkey`;

-- DropForeignKey
ALTER TABLE `projects_assigned` DROP FOREIGN KEY `projects_assigned_project_id_fkey`;

-- DropTable
DROP TABLE `projects_assigned`;

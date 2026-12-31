/*
  Warnings:

  - The values [progress] on the enum `tasks_completed` will be removed. If these variants are still used in the database, this will fail.
  - The values [progress] on the enum `tasks_completed` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterTable
ALTER TABLE `task_shared` MODIFY `task_status` ENUM('inreview', 'completed', 'reject', 'incompleted') NOT NULL DEFAULT 'incompleted';

-- AlterTable
ALTER TABLE `tasks` MODIFY `completed` ENUM('inreview', 'completed', 'reject', 'incompleted') NOT NULL DEFAULT 'incompleted';

/*
  Warnings:

  - Made the column `completed` on table `todo` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX `users_phone_key` ON `users`;

-- AlterTable
ALTER TABLE `todo` MODIFY `completed` ENUM('completed', 'progress', 'incompleted') NOT NULL DEFAULT 'incompleted',
    MODIFY `completed_at` DATETIME(3) NULL;

-- CreateIndex
CREATE INDEX `users_first_name_last_name_idx` ON `users`(`first_name`, `last_name`);

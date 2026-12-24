-- AlterTable
ALTER TABLE `users` ADD COLUMN `addedBy` INTEGER NULL,
    ADD COLUMN `role` ENUM('user', 'pm') NOT NULL DEFAULT 'pm';

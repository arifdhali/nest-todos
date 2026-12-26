/*
  Warnings:

  - You are about to drop the column `shareable` on the `todo` table. All the data in the column will be lost.
  - You are about to drop the column `user_id` on the `todo` table. All the data in the column will be lost.
  - You are about to drop the `shared_todos` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `creator_id` to the `todo` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `shared_todos` DROP FOREIGN KEY `shared_todos_reciver_id_fkey`;

-- DropForeignKey
ALTER TABLE `shared_todos` DROP FOREIGN KEY `shared_todos_sender_id_fkey`;

-- DropForeignKey
ALTER TABLE `shared_todos` DROP FOREIGN KEY `shared_todos_todo_id_fkey`;

-- DropForeignKey
ALTER TABLE `todo` DROP FOREIGN KEY `todo_user_id_fkey`;

-- DropIndex
DROP INDEX `todo_user_id_completed_idx` ON `todo`;

-- DropIndex
DROP INDEX `todo_user_id_created_at_idx` ON `todo`;

-- AlterTable
ALTER TABLE `todo` DROP COLUMN `shareable`,
    DROP COLUMN `user_id`,
    ADD COLUMN `creator_id` INTEGER NOT NULL,
    MODIFY `completed` ENUM('inreview', 'completed', 'progress', 'incompleted') NOT NULL DEFAULT 'incompleted';

-- DropTable
DROP TABLE `shared_todos`;

-- CreateTable
CREATE TABLE `task_shared` (
    `id` VARCHAR(191) NOT NULL,
    `task_id` VARCHAR(191) NOT NULL,
    `members_id` INTEGER NOT NULL,
    `can_read` BOOLEAN NOT NULL DEFAULT true,
    `can_write` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `task_shared_task_id_idx`(`task_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `todo_creator_id_created_at_idx` ON `todo`(`creator_id`, `created_at`);

-- CreateIndex
CREATE INDEX `todo_creator_id_completed_idx` ON `todo`(`creator_id`, `completed`);

-- AddForeignKey
ALTER TABLE `task_shared` ADD CONSTRAINT `task_shared_members_id_fkey` FOREIGN KEY (`members_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `task_shared` ADD CONSTRAINT `task_shared_task_id_fkey` FOREIGN KEY (`task_id`) REFERENCES `todo`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `todo` ADD CONSTRAINT `todo_creator_id_fkey` FOREIGN KEY (`creator_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

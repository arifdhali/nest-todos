/*
  Warnings:

  - You are about to drop the `todo` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `shared_todos_history` DROP FOREIGN KEY `shared_todos_history_todo_id_fkey`;

-- DropForeignKey
ALTER TABLE `task_attachments` DROP FOREIGN KEY `task_attachments_task_id_fkey`;

-- DropForeignKey
ALTER TABLE `task_shared` DROP FOREIGN KEY `task_shared_task_id_fkey`;

-- DropForeignKey
ALTER TABLE `todo` DROP FOREIGN KEY `todo_creator_id_fkey`;

-- DropForeignKey
ALTER TABLE `todo` DROP FOREIGN KEY `todo_project_id_fkey`;

-- DropIndex
DROP INDEX `task_attachments_task_id_fkey` ON `task_attachments`;

-- DropTable
DROP TABLE `todo`;

-- CreateTable
CREATE TABLE `tasks` (
    `id` VARCHAR(191) NOT NULL,
    `creator_id` INTEGER NOT NULL,
    `project_id` VARCHAR(191) NOT NULL,
    `subject` VARCHAR(191) NOT NULL,
    `description` JSON NULL,
    `completed` ENUM('inreview', 'completed', 'progress', 'incompleted') NOT NULL DEFAULT 'incompleted',
    `status` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `completed_at` DATETIME(3) NULL,
    `priority` INTEGER NOT NULL,

    INDEX `tasks_creator_id_created_at_idx`(`creator_id`, `created_at`),
    INDEX `tasks_creator_id_completed_idx`(`creator_id`, `completed`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `task_attachments` ADD CONSTRAINT `task_attachments_task_id_fkey` FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `task_shared` ADD CONSTRAINT `task_shared_task_id_fkey` FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tasks` ADD CONSTRAINT `tasks_creator_id_fkey` FOREIGN KEY (`creator_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tasks` ADD CONSTRAINT `tasks_project_id_fkey` FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `shared_todos_history` ADD CONSTRAINT `shared_todos_history_todo_id_fkey` FOREIGN KEY (`todo_id`) REFERENCES `tasks`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

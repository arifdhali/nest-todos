-- DropForeignKey
ALTER TABLE `task_shared` DROP FOREIGN KEY `task_shared_members_id_fkey`;

-- DropForeignKey
ALTER TABLE `tasks` DROP FOREIGN KEY `tasks_creator_id_fkey`;

-- DropForeignKey
ALTER TABLE `tasks` DROP FOREIGN KEY `tasks_project_id_fkey`;

-- DropIndex
DROP INDEX `task_shared_members_id_fkey` ON `task_shared`;

-- DropIndex
DROP INDEX `tasks_project_id_fkey` ON `tasks`;

-- AddForeignKey
ALTER TABLE `task_shared` ADD CONSTRAINT `task_shared_members_id_fkey` FOREIGN KEY (`members_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tasks` ADD CONSTRAINT `tasks_creator_id_fkey` FOREIGN KEY (`creator_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tasks` ADD CONSTRAINT `tasks_project_id_fkey` FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

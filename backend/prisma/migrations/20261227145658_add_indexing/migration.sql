-- DropIndex
DROP INDEX `projects_title_user_id_idx` ON `projects`;

-- CreateIndex
CREATE INDEX `projects_user_id_project_status_idx` ON `projects`(`user_id`, `project_status`);

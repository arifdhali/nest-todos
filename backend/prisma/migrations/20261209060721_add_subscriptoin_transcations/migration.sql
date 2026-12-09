-- CreateTable
CREATE TABLE `subscriptions_transcations` (
    `id` VARCHAR(191) NOT NULL,
    `subscriptionsId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

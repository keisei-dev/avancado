-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE 'NEW_REVIEW';
ALTER TYPE "NotificationType" ADD VALUE 'CONTENT_HIDDEN';

-- AlterTable
ALTER TABLE "User" ADD COLUMN "mutedNotificationTypes" "NotificationType"[] DEFAULT ARRAY[]::"NotificationType"[];
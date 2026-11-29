-- AlterTable
ALTER TABLE "Todo" ADD COLUMN     "dueDate" DATE,
ADD COLUMN     "priority" TEXT NOT NULL DEFAULT 'Medium';

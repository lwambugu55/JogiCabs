-- AlterTable
ALTER TABLE "Driver" ADD COLUMN     "invitedAt" TIMESTAMP(3),
ADD COLUMN     "passwordHash" TEXT,
ADD COLUMN     "setupToken" TEXT,
ADD COLUMN     "setupTokenExpiresAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "Driver_email_key" ON "Driver"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Driver_setupToken_key" ON "Driver"("setupToken");

-- CreateTable
CREATE TABLE "BusinessSettings" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "companyName" TEXT NOT NULL DEFAULT 'JogiCabs Logistics Ltd.',
    "supportPhone" TEXT NOT NULL DEFAULT '+254 700 000 000',
    "supportEmail" TEXT NOT NULL DEFAULT 'hello@jogicabs.co.ke',
    "notifSms" BOOLEAN NOT NULL DEFAULT true,
    "notifEmail" BOOLEAN NOT NULL DEFAULT true,
    "notifPush" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BusinessSettings_pkey" PRIMARY KEY ("id")
);

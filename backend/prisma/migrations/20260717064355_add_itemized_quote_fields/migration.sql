-- AlterTable
ALTER TABLE "Trip" ADD COLUMN     "baseFare" DOUBLE PRECISION,
ADD COLUMN     "discount" DOUBLE PRECISION,
ADD COLUMN     "distanceCharge" DOUBLE PRECISION,
ADD COLUMN     "extraCharges" DOUBLE PRECISION,
ADD COLUMN     "quoteTerms" TEXT,
ADD COLUMN     "quoteValidUntil" TIMESTAMP(3),
ADD COLUMN     "waitingCharge" DOUBLE PRECISION;


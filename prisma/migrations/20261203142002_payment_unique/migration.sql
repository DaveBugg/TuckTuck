-- DropIndex
DROP INDEX "ResourcePayment_resourceId_paidAt_idx";

-- CreateIndex
CREATE UNIQUE INDEX "ResourcePayment_resourceId_paidAt_key" ON "ResourcePayment"("resourceId", "paidAt");


-- Bank account each business is paid into (Paystack subaccount).
CREATE TABLE IF NOT EXISTS "PayoutAccount" (
    "id" TEXT NOT NULL,
    "businessId" TEXT NOT NULL,
    "subaccountCode" TEXT NOT NULL,
    "bankName" TEXT NOT NULL,
    "bankCode" TEXT NOT NULL,
    "accountLast4" TEXT NOT NULL,
    "accountName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PayoutAccount_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "PayoutAccount_businessId_fkey" FOREIGN KEY ("businessId")
      REFERENCES "Business"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "PayoutAccount_businessId_key" ON "PayoutAccount"("businessId");

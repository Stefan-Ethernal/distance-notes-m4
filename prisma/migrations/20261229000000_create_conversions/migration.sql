-- CreateTable
CREATE TABLE "conversions" (
    "id" SERIAL NOT NULL,
    "km" DECIMAL(8,2) NOT NULL,
    "miles" DECIMAL(8,2) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conversions_pkey" PRIMARY KEY ("id")
);

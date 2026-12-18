-- A sitter request can have 1 to 3 pets. SitterRequest.petId stays as the main pet.

-- CreateTable
CREATE TABLE "SitterRequestPet" (
    "requestId" UUID NOT NULL,
    "petId" UUID NOT NULL,

    CONSTRAINT "SitterRequestPet_pkey" PRIMARY KEY ("requestId","petId")
);

-- CreateIndex
CREATE INDEX "SitterRequestPet_petId_idx" ON "SitterRequestPet"("petId");

-- AddForeignKey
ALTER TABLE "SitterRequestPet" ADD CONSTRAINT "SitterRequestPet_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "SitterRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SitterRequestPet" ADD CONSTRAINT "SitterRequestPet_petId_fkey" FOREIGN KEY ("petId") REFERENCES "Pet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Existing requests get their one pet
INSERT INTO "SitterRequestPet" ("requestId", "petId")
SELECT "id", "petId" FROM "SitterRequest";

-- Same as the other tables
ALTER TABLE "SitterRequestPet" ENABLE ROW LEVEL SECURITY;

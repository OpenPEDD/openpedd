-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "private";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "vacancy_status" AS ENUM ('open', 'CLOSED');

-- CreateTable
CREATE TABLE "vacancy" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL DEFAULT 'a { brace } // and a slash',
    "salary" DECIMAL(10,2),
    "tags" TEXT[],
    "status" "vacancy_status" NOT NULL DEFAULT 'open',
    "company_id" UUID NOT NULL,
    "lead_id" UUID,

    CONSTRAINT "vacancy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "companies" (
    "id" UUID NOT NULL,
    "tax_id" TEXT NOT NULL,
    "country" TEXT NOT NULL,

    CONSTRAINT "companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Skill" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "private"."PriceList" (
    "companyId" UUID NOT NULL,
    "year" INTEGER NOT NULL,
    "meta" JSONB NOT NULL,
    "old" tsvector,

    CONSTRAINT "PriceList_pkey" PRIMARY KEY ("companyId","year")
);

-- CreateTable
CREATE TABLE "private"."person" (
    "id" BIGSERIAL NOT NULL,
    "email" VARCHAR(120) NOT NULL,
    "born_at" TIMESTAMPTZ(3),
    "weight" DOUBLE PRECISION NOT NULL,
    "photo" BYTEA,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "secret" TEXT NOT NULL,

    CONSTRAINT "person_key" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tag" (
    "code" TEXT NOT NULL,

    CONSTRAINT "Tag_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "Visit" (
    "personId" BIGINT NOT NULL,
    "day" DATE NOT NULL,

    CONSTRAINT "visit_key" PRIMARY KEY ("personId","day")
);

-- CreateTable
CREATE TABLE "Note" (
    "id" INTEGER NOT NULL,
    "personId" BIGINT,
    "day" DATE,

    CONSTRAINT "Note_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Old" (
    "id" INTEGER NOT NULL,

    CONSTRAINT "Old_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_Watched" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_Watched_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_SkillToVacancy" (
    "A" INTEGER NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_SkillToVacancy_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "private"."_Friends" (
    "A" BIGINT NOT NULL,
    "B" BIGINT NOT NULL,

    CONSTRAINT "_Friends_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "private"."_PersonToTag" (
    "A" BIGINT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_PersonToTag_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "vacancy_lead_id_key" ON "vacancy"("lead_id");

-- CreateIndex
CREATE INDEX "vacancy_company_id_idx" ON "vacancy"("company_id");

-- CreateIndex
CREATE UNIQUE INDEX "companies_tax_id_key" ON "companies"("tax_id");

-- CreateIndex
CREATE UNIQUE INDEX "by_country" ON "companies"("country", "tax_id");

-- CreateIndex
CREATE UNIQUE INDEX "one_email" ON "private"."person"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Visit_day_key" ON "Visit"("day" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "Note_personId_day_key" ON "Note"("personId", "day");

-- CreateIndex
CREATE INDEX "_Watched_B_index" ON "_Watched"("B");

-- CreateIndex
CREATE INDEX "_SkillToVacancy_B_index" ON "_SkillToVacancy"("B");

-- CreateIndex
CREATE INDEX "_Friends_B_index" ON "private"."_Friends"("B");

-- CreateIndex
CREATE INDEX "_PersonToTag_B_index" ON "private"."_PersonToTag"("B");

-- AddForeignKey
ALTER TABLE "vacancy" ADD CONSTRAINT "vacancy_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vacancy" ADD CONSTRAINT "vacancy_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "vacancy"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "private"."PriceList" ADD CONSTRAINT "PriceList_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Visit" ADD CONSTRAINT "visit_person" FOREIGN KEY ("personId") REFERENCES "private"."person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Note" ADD CONSTRAINT "Note_personId_day_fkey" FOREIGN KEY ("personId", "day") REFERENCES "Visit"("personId", "day") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_Watched" ADD CONSTRAINT "_Watched_A_fkey" FOREIGN KEY ("A") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_Watched" ADD CONSTRAINT "_Watched_B_fkey" FOREIGN KEY ("B") REFERENCES "vacancy"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_SkillToVacancy" ADD CONSTRAINT "_SkillToVacancy_A_fkey" FOREIGN KEY ("A") REFERENCES "Skill"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_SkillToVacancy" ADD CONSTRAINT "_SkillToVacancy_B_fkey" FOREIGN KEY ("B") REFERENCES "vacancy"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "private"."_Friends" ADD CONSTRAINT "_Friends_A_fkey" FOREIGN KEY ("A") REFERENCES "private"."person"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "private"."_Friends" ADD CONSTRAINT "_Friends_B_fkey" FOREIGN KEY ("B") REFERENCES "private"."person"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "private"."_PersonToTag" ADD CONSTRAINT "_PersonToTag_A_fkey" FOREIGN KEY ("A") REFERENCES "private"."person"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "private"."_PersonToTag" ADD CONSTRAINT "_PersonToTag_B_fkey" FOREIGN KEY ("B") REFERENCES "Tag"("code") ON DELETE CASCADE ON UPDATE CASCADE;


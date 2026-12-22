-- Written by hand: Prisma 7 keeps no protection.
ALTER TABLE "vacancy" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."companies" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "vacancy_read" ON "vacancy"
  FOR SELECT TO authenticated, "staff"
  USING ("company_id" = current_setting('app.company')::uuid);
CREATE POLICY old_one ON companies USING (true);
DROP POLICY IF EXISTS old_one ON companies;
COMMENT ON TABLE "Skill" IS 'ENT-02';

CREATE SCHEMA "private";
--> statement-breakpoint
CREATE TYPE "invoice_state" AS ENUM('draft', 'sent');--> statement-breakpoint
CREATE TABLE "company" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "company" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "invoice_tag" (
	"invoice_id" uuid,
	"tag_id" uuid,
	CONSTRAINT "invoice_tag_pkey" PRIMARY KEY("invoice_id","tag_id")
);
--> statement-breakpoint
CREATE TABLE "invoices" (
	"id" uuid PRIMARY KEY,
	"total" integer NOT NULL,
	"status" "invoice_state" NOT NULL,
	"company_id" uuid NOT NULL,
	"replaces_id" uuid UNIQUE
);
--> statement-breakpoint
CREATE TABLE "private"."secret" (
	"id" uuid PRIMARY KEY,
	"done" boolean
);
--> statement-breakpoint
CREATE TABLE "tag" (
	"id" uuid PRIMARY KEY,
	"label" text
);
--> statement-breakpoint
ALTER TABLE "invoice_tag" ADD CONSTRAINT "invoice_tag_invoice_id_invoices_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id");--> statement-breakpoint
ALTER TABLE "invoice_tag" ADD CONSTRAINT "invoice_tag_tag_id_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "tag"("id");--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_company_id_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "company"("id");--> statement-breakpoint
CREATE POLICY "company_read" ON "company" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);
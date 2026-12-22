CREATE SCHEMA "private";
--> statement-breakpoint
CREATE TYPE "public"."invoice_state" AS ENUM('draft', 'sent');--> statement-breakpoint
CREATE TABLE "company" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "company" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "invoice_tag" (
	"invoice_id" uuid NOT NULL,
	"tag_id" uuid NOT NULL,
	CONSTRAINT "invoice_tag_invoice_id_tag_id_pk" PRIMARY KEY("invoice_id","tag_id")
);
--> statement-breakpoint
CREATE TABLE "invoices" (
	"id" uuid PRIMARY KEY NOT NULL,
	"total" integer NOT NULL,
	"status" "invoice_state" NOT NULL,
	"company_id" uuid NOT NULL,
	"replaces_id" uuid,
	CONSTRAINT "invoices_replaces_id_unique" UNIQUE("replaces_id")
);
--> statement-breakpoint
CREATE TABLE "private"."secret" (
	"id" uuid PRIMARY KEY NOT NULL,
	"done" boolean
);
--> statement-breakpoint
CREATE TABLE "tag" (
	"id" uuid PRIMARY KEY NOT NULL,
	"label" text
);
--> statement-breakpoint
ALTER TABLE "invoice_tag" ADD CONSTRAINT "invoice_tag_invoice_id_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoices"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice_tag" ADD CONSTRAINT "invoice_tag_tag_id_tag_id_fk" FOREIGN KEY ("tag_id") REFERENCES "public"."tag"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_company_id_company_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."company"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE POLICY "company_read" ON "company" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);
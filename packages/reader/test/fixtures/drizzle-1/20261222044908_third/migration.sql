ALTER TYPE "invoice_state" ADD VALUE 'paid';--> statement-breakpoint
ALTER TABLE "company" RENAME TO "customer";--> statement-breakpoint
DROP TABLE "private"."secret";--> statement-breakpoint
ALTER TABLE "invoices" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "customer" RENAME COLUMN "name" TO "full_name";
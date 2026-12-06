CREATE TABLE "asset" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" text NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"cnpj" text,
	"asset_class" text NOT NULL,
	"asset_type" text,
	"sub_type" text,
	"current_price" numeric,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "dividend" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" text NOT NULL,
	"code" text NOT NULL,
	"date" date NOT NULL,
	"amount" numeric NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "purchase" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" text NOT NULL,
	"code" text NOT NULL,
	"date" date NOT NULL,
	"quantity" integer NOT NULL,
	"price" numeric NOT NULL,
	"settlement_fee" numeric DEFAULT '0',
	"exchange_fee" numeric DEFAULT '0',
	"note" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sale" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" text NOT NULL,
	"code" text NOT NULL,
	"asset_class" text NOT NULL,
	"operation_type" text NOT NULL,
	"date" date NOT NULL,
	"quantity" integer NOT NULL,
	"price" numeric NOT NULL,
	"settlement_fee" numeric DEFAULT '0',
	"exchange_fee" numeric DEFAULT '0',
	"exemption_override" integer,
	"note" text,
	"created_at" timestamp DEFAULT now()
);

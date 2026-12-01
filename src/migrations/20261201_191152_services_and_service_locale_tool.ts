import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`services_intro_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_intro_paragraphs_order_idx\` ON \`services_intro_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_intro_paragraphs_parent_id_idx\` ON \`services_intro_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_intro_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_intro_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_intro_paragraphs_locales_locale_parent_id_unique\` ON \`services_intro_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_offer_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_offer_paragraphs_order_idx\` ON \`services_offer_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_offer_paragraphs_parent_id_idx\` ON \`services_offer_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_offer_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_offer_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_offer_paragraphs_locales_locale_parent_id_unique\` ON \`services_offer_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_offer_items_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_offer_items\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_offer_items_paragraphs_order_idx\` ON \`services_offer_items_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_offer_items_paragraphs_parent_id_idx\` ON \`services_offer_items_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_offer_items_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_offer_items_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_offer_items_paragraphs_locales_locale_parent_id_uni\` ON \`services_offer_items_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_offer_items_services\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_offer_items\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_offer_items_services_order_idx\` ON \`services_offer_items_services\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_offer_items_services_parent_id_idx\` ON \`services_offer_items_services\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_offer_items_services_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_offer_items_services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_offer_items_services_locales_locale_parent_id_uniqu\` ON \`services_offer_items_services_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_offer_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_offer_items_order_idx\` ON \`services_offer_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_offer_items_parent_id_idx\` ON \`services_offer_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_offer_items_locales\` (
  	\`name\` text,
  	\`title\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_offer_items\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_offer_items_locales_locale_parent_id_unique\` ON \`services_offer_items_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_philosophy_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_philosophy_paragraphs_order_idx\` ON \`services_philosophy_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_philosophy_paragraphs_parent_id_idx\` ON \`services_philosophy_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_philosophy_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_philosophy_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_philosophy_paragraphs_locales_locale_parent_id_uniq\` ON \`services_philosophy_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_process_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_process_paragraphs_order_idx\` ON \`services_process_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_process_paragraphs_parent_id_idx\` ON \`services_process_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_process_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_process_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_process_paragraphs_locales_locale_parent_id_unique\` ON \`services_process_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_process_phases_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_process_phases\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_process_phases_paragraphs_order_idx\` ON \`services_process_phases_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_process_phases_paragraphs_parent_id_idx\` ON \`services_process_phases_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_process_phases_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_process_phases_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_process_phases_paragraphs_locales_locale_parent_id_\` ON \`services_process_phases_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_process_phases\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_process_phases_order_idx\` ON \`services_process_phases\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_process_phases_parent_id_idx\` ON \`services_process_phases\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_process_phases_locales\` (
  	\`name\` text,
  	\`title\` text,
  	\`result\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_process_phases\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_process_phases_locales_locale_parent_id_unique\` ON \`services_process_phases_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_ways_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_ways_paragraphs_order_idx\` ON \`services_ways_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_ways_paragraphs_parent_id_idx\` ON \`services_ways_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_ways_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_ways_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_ways_paragraphs_locales_locale_parent_id_unique\` ON \`services_ways_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_ways_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_ways_items_order_idx\` ON \`services_ways_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_ways_items_parent_id_idx\` ON \`services_ways_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_ways_items_locales\` (
  	\`title\` text,
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_ways_items\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_ways_items_locales_locale_parent_id_unique\` ON \`services_ways_items_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_tech_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_tech_paragraphs_order_idx\` ON \`services_tech_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_tech_paragraphs_parent_id_idx\` ON \`services_tech_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_tech_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_tech_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_tech_paragraphs_locales_locale_parent_id_unique\` ON \`services_tech_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_featured_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_featured_paragraphs_order_idx\` ON \`services_featured_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_featured_paragraphs_parent_id_idx\` ON \`services_featured_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_featured_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_featured_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_featured_paragraphs_locales_locale_parent_id_unique\` ON \`services_featured_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_faq_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_faq_paragraphs_order_idx\` ON \`services_faq_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_faq_paragraphs_parent_id_idx\` ON \`services_faq_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_faq_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_faq_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_faq_paragraphs_locales_locale_parent_id_unique\` ON \`services_faq_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_faq_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_faq_items_order_idx\` ON \`services_faq_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_faq_items_parent_id_idx\` ON \`services_faq_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_faq_items_locales\` (
  	\`question\` text,
  	\`answer\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_faq_items\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_faq_items_locales_locale_parent_id_unique\` ON \`services_faq_items_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_cta_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_cta_paragraphs_order_idx\` ON \`services_cta_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_cta_paragraphs_parent_id_idx\` ON \`services_cta_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_cta_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_cta_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_cta_paragraphs_locales_locale_parent_id_unique\` ON \`services_cta_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_cta_topics\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_cta_topics_order_idx\` ON \`services_cta_topics\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_cta_topics_parent_id_idx\` ON \`services_cta_topics\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_cta_topics_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_cta_topics\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_cta_topics_locales_locale_parent_id_unique\` ON \`services_cta_topics_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_cta_goal_options\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_cta_goal_options_order_idx\` ON \`services_cta_goal_options\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_cta_goal_options_parent_id_idx\` ON \`services_cta_goal_options\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_cta_goal_options_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_cta_goal_options\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_cta_goal_options_locales_locale_parent_id_unique\` ON \`services_cta_goal_options_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_closing_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`services_closing_paragraphs_order_idx\` ON \`services_closing_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_closing_paragraphs_parent_id_idx\` ON \`services_closing_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services_closing_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services_closing_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_closing_paragraphs_locales_locale_parent_id_unique\` ON \`services_closing_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`services\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`slug\` text,
  	\`intro_cta_target\` text,
  	\`cta_hide_phone\` integer DEFAULT false,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft'
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_slug_idx\` ON \`services\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`services_updated_at_idx\` ON \`services\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`services_created_at_idx\` ON \`services\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`services__status_idx\` ON \`services\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`services_locales\` (
  	\`title\` text,
  	\`description\` text,
  	\`hero_eyebrow\` text,
  	\`hero_title\` text,
  	\`intro_cta\` text,
  	\`offer_label\` text,
  	\`offer_title\` text,
  	\`offer_list_label\` text,
  	\`offer_closing_title\` text,
  	\`offer_closing_text\` text,
  	\`offer_closing_cta\` text,
  	\`philosophy_label\` text,
  	\`philosophy_title\` text,
  	\`philosophy_tagline\` text,
  	\`process_label\` text,
  	\`process_title\` text,
  	\`process_result_label\` text,
  	\`process_note\` text,
  	\`ways_label\` text,
  	\`ways_title\` text,
  	\`tech_label\` text,
  	\`tech_title\` text,
  	\`featured_label\` text,
  	\`featured_title\` text,
  	\`faq_label\` text,
  	\`faq_title\` text,
  	\`cta_label\` text,
  	\`cta_title\` text,
  	\`cta_title_highlight\` text,
  	\`cta_topic\` text,
  	\`cta_company\` text,
  	\`cta_website\` text,
  	\`cta_goal_label\` text,
  	\`cta_name\` text,
  	\`cta_message\` text,
  	\`cta_submit\` text,
  	\`closing_label\` text,
  	\`closing_title\` text,
  	\`closing_tagline\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`services_locales_locale_parent_id_unique\` ON \`services_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_intro_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_intro_paragraphs_order_idx\` ON \`_services_v_version_intro_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_intro_paragraphs_parent_id_idx\` ON \`_services_v_version_intro_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_intro_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_intro_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_intro_paragraphs_locales_locale_parent_i\` ON \`_services_v_version_intro_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_offer_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_offer_paragraphs_order_idx\` ON \`_services_v_version_offer_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_offer_paragraphs_parent_id_idx\` ON \`_services_v_version_offer_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_offer_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_offer_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_offer_paragraphs_locales_locale_parent_i\` ON \`_services_v_version_offer_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_offer_items_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_offer_items\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_offer_items_paragraphs_order_idx\` ON \`_services_v_version_offer_items_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_offer_items_paragraphs_parent_id_idx\` ON \`_services_v_version_offer_items_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_offer_items_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_offer_items_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_offer_items_paragraphs_locales_locale_pa\` ON \`_services_v_version_offer_items_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_offer_items_services\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_offer_items\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_offer_items_services_order_idx\` ON \`_services_v_version_offer_items_services\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_offer_items_services_parent_id_idx\` ON \`_services_v_version_offer_items_services\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_offer_items_services_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_offer_items_services\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_offer_items_services_locales_locale_pare\` ON \`_services_v_version_offer_items_services_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_offer_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_offer_items_order_idx\` ON \`_services_v_version_offer_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_offer_items_parent_id_idx\` ON \`_services_v_version_offer_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_offer_items_locales\` (
  	\`name\` text,
  	\`title\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_offer_items\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_offer_items_locales_locale_parent_id_uni\` ON \`_services_v_version_offer_items_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_philosophy_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_philosophy_paragraphs_order_idx\` ON \`_services_v_version_philosophy_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_philosophy_paragraphs_parent_id_idx\` ON \`_services_v_version_philosophy_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_philosophy_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_philosophy_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_philosophy_paragraphs_locales_locale_par\` ON \`_services_v_version_philosophy_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_process_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_process_paragraphs_order_idx\` ON \`_services_v_version_process_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_process_paragraphs_parent_id_idx\` ON \`_services_v_version_process_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_process_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_process_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_process_paragraphs_locales_locale_parent\` ON \`_services_v_version_process_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_process_phases_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_process_phases\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_process_phases_paragraphs_order_idx\` ON \`_services_v_version_process_phases_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_process_phases_paragraphs_parent_id_idx\` ON \`_services_v_version_process_phases_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_process_phases_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_process_phases_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_process_phases_paragraphs_locales_locale\` ON \`_services_v_version_process_phases_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_process_phases\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_process_phases_order_idx\` ON \`_services_v_version_process_phases\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_process_phases_parent_id_idx\` ON \`_services_v_version_process_phases\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_process_phases_locales\` (
  	\`name\` text,
  	\`title\` text,
  	\`result\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_process_phases\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_process_phases_locales_locale_parent_id_\` ON \`_services_v_version_process_phases_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_ways_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_ways_paragraphs_order_idx\` ON \`_services_v_version_ways_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_ways_paragraphs_parent_id_idx\` ON \`_services_v_version_ways_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_ways_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_ways_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_ways_paragraphs_locales_locale_parent_id\` ON \`_services_v_version_ways_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_ways_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_ways_items_order_idx\` ON \`_services_v_version_ways_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_ways_items_parent_id_idx\` ON \`_services_v_version_ways_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_ways_items_locales\` (
  	\`title\` text,
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_ways_items\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_ways_items_locales_locale_parent_id_uniq\` ON \`_services_v_version_ways_items_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_tech_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_tech_paragraphs_order_idx\` ON \`_services_v_version_tech_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_tech_paragraphs_parent_id_idx\` ON \`_services_v_version_tech_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_tech_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_tech_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_tech_paragraphs_locales_locale_parent_id\` ON \`_services_v_version_tech_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_featured_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_featured_paragraphs_order_idx\` ON \`_services_v_version_featured_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_featured_paragraphs_parent_id_idx\` ON \`_services_v_version_featured_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_featured_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_featured_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_featured_paragraphs_locales_locale_paren\` ON \`_services_v_version_featured_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_faq_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_faq_paragraphs_order_idx\` ON \`_services_v_version_faq_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_faq_paragraphs_parent_id_idx\` ON \`_services_v_version_faq_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_faq_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_faq_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_faq_paragraphs_locales_locale_parent_id_\` ON \`_services_v_version_faq_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_faq_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_faq_items_order_idx\` ON \`_services_v_version_faq_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_faq_items_parent_id_idx\` ON \`_services_v_version_faq_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_faq_items_locales\` (
  	\`question\` text,
  	\`answer\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_faq_items\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_faq_items_locales_locale_parent_id_uniqu\` ON \`_services_v_version_faq_items_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_cta_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_cta_paragraphs_order_idx\` ON \`_services_v_version_cta_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_cta_paragraphs_parent_id_idx\` ON \`_services_v_version_cta_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_cta_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_cta_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_cta_paragraphs_locales_locale_parent_id_\` ON \`_services_v_version_cta_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_cta_topics\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_cta_topics_order_idx\` ON \`_services_v_version_cta_topics\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_cta_topics_parent_id_idx\` ON \`_services_v_version_cta_topics\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_cta_topics_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_cta_topics\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_cta_topics_locales_locale_parent_id_uniq\` ON \`_services_v_version_cta_topics_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_cta_goal_options\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_cta_goal_options_order_idx\` ON \`_services_v_version_cta_goal_options\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_cta_goal_options_parent_id_idx\` ON \`_services_v_version_cta_goal_options\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_cta_goal_options_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_cta_goal_options\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_cta_goal_options_locales_locale_parent_i\` ON \`_services_v_version_cta_goal_options_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_closing_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_version_closing_paragraphs_order_idx\` ON \`_services_v_version_closing_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_closing_paragraphs_parent_id_idx\` ON \`_services_v_version_closing_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_version_closing_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v_version_closing_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_version_closing_paragraphs_locales_locale_parent\` ON \`_services_v_version_closing_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_services_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_slug\` text,
  	\`version_intro_cta_target\` text,
  	\`version_cta_hide_phone\` integer DEFAULT false,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`snapshot\` integer,
  	\`published_locale\` text,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_services_v_parent_idx\` ON \`_services_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_version_slug_idx\` ON \`_services_v\` (\`version_slug\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_version_updated_at_idx\` ON \`_services_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_version_created_at_idx\` ON \`_services_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_version_version__status_idx\` ON \`_services_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_created_at_idx\` ON \`_services_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_updated_at_idx\` ON \`_services_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_snapshot_idx\` ON \`_services_v\` (\`snapshot\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_published_locale_idx\` ON \`_services_v\` (\`published_locale\`);`)
  await db.run(sql`CREATE INDEX \`_services_v_latest_idx\` ON \`_services_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`_services_v_locales\` (
  	\`version_title\` text,
  	\`version_description\` text,
  	\`version_hero_eyebrow\` text,
  	\`version_hero_title\` text,
  	\`version_intro_cta\` text,
  	\`version_offer_label\` text,
  	\`version_offer_title\` text,
  	\`version_offer_list_label\` text,
  	\`version_offer_closing_title\` text,
  	\`version_offer_closing_text\` text,
  	\`version_offer_closing_cta\` text,
  	\`version_philosophy_label\` text,
  	\`version_philosophy_title\` text,
  	\`version_philosophy_tagline\` text,
  	\`version_process_label\` text,
  	\`version_process_title\` text,
  	\`version_process_result_label\` text,
  	\`version_process_note\` text,
  	\`version_ways_label\` text,
  	\`version_ways_title\` text,
  	\`version_tech_label\` text,
  	\`version_tech_title\` text,
  	\`version_featured_label\` text,
  	\`version_featured_title\` text,
  	\`version_faq_label\` text,
  	\`version_faq_title\` text,
  	\`version_cta_label\` text,
  	\`version_cta_title\` text,
  	\`version_cta_title_highlight\` text,
  	\`version_cta_topic\` text,
  	\`version_cta_company\` text,
  	\`version_cta_website\` text,
  	\`version_cta_goal_label\` text,
  	\`version_cta_name\` text,
  	\`version_cta_message\` text,
  	\`version_cta_submit\` text,
  	\`version_closing_label\` text,
  	\`version_closing_title\` text,
  	\`version_closing_tagline\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_services_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_services_v_locales_locale_parent_id_unique\` ON \`_services_v_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`ALTER TABLE \`payload_mcp_api_keys\` ADD \`services_find\` integer DEFAULT false;`)
  await db.run(sql`ALTER TABLE \`payload_mcp_api_keys\` ADD \`services_create\` integer DEFAULT false;`)
  await db.run(sql`ALTER TABLE \`payload_mcp_api_keys\` ADD \`services_update\` integer DEFAULT false;`)
  await db.run(sql`ALTER TABLE \`payload_mcp_api_keys\` ADD \`payload_mcp_tool_pigmento_set_service_locale\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`services_id\` integer REFERENCES services(id);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_services_id_idx\` ON \`payload_locked_documents_rels\` (\`services_id\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`services_intro_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`services_intro_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`services_offer_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`services_offer_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`services_offer_items_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`services_offer_items_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`services_offer_items_services\`;`)
  await db.run(sql`DROP TABLE \`services_offer_items_services_locales\`;`)
  await db.run(sql`DROP TABLE \`services_offer_items\`;`)
  await db.run(sql`DROP TABLE \`services_offer_items_locales\`;`)
  await db.run(sql`DROP TABLE \`services_philosophy_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`services_philosophy_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`services_process_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`services_process_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`services_process_phases_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`services_process_phases_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`services_process_phases\`;`)
  await db.run(sql`DROP TABLE \`services_process_phases_locales\`;`)
  await db.run(sql`DROP TABLE \`services_ways_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`services_ways_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`services_ways_items\`;`)
  await db.run(sql`DROP TABLE \`services_ways_items_locales\`;`)
  await db.run(sql`DROP TABLE \`services_tech_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`services_tech_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`services_featured_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`services_featured_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`services_faq_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`services_faq_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`services_faq_items\`;`)
  await db.run(sql`DROP TABLE \`services_faq_items_locales\`;`)
  await db.run(sql`DROP TABLE \`services_cta_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`services_cta_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`services_cta_topics\`;`)
  await db.run(sql`DROP TABLE \`services_cta_topics_locales\`;`)
  await db.run(sql`DROP TABLE \`services_cta_goal_options\`;`)
  await db.run(sql`DROP TABLE \`services_cta_goal_options_locales\`;`)
  await db.run(sql`DROP TABLE \`services_closing_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`services_closing_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`services\`;`)
  await db.run(sql`DROP TABLE \`services_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_intro_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_intro_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_offer_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_offer_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_offer_items_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_offer_items_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_offer_items_services\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_offer_items_services_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_offer_items\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_offer_items_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_philosophy_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_philosophy_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_process_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_process_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_process_phases_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_process_phases_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_process_phases\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_process_phases_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_ways_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_ways_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_ways_items\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_ways_items_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_tech_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_tech_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_featured_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_featured_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_faq_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_faq_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_faq_items\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_faq_items_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_cta_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_cta_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_cta_topics\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_cta_topics_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_cta_goal_options\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_cta_goal_options_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_closing_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`_services_v_version_closing_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`_services_v\`;`)
  await db.run(sql`DROP TABLE \`_services_v_locales\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_payload_locked_documents_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`users_id\` integer,
  	\`media_id\` integer,
  	\`projects_id\` integer,
  	\`proposals_id\` integer,
  	\`legal_id\` integer,
  	\`team_members_id\` integer,
  	\`payload_mcp_api_keys_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`projects_id\`) REFERENCES \`projects\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`proposals_id\`) REFERENCES \`proposals\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`legal_id\`) REFERENCES \`legal\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`team_members_id\`) REFERENCES \`team_members\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`payload_mcp_api_keys_id\`) REFERENCES \`payload_mcp_api_keys\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_payload_locked_documents_rels\`("id", "order", "parent_id", "path", "users_id", "media_id", "projects_id", "proposals_id", "legal_id", "team_members_id", "payload_mcp_api_keys_id") SELECT "id", "order", "parent_id", "path", "users_id", "media_id", "projects_id", "proposals_id", "legal_id", "team_members_id", "payload_mcp_api_keys_id" FROM \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`ALTER TABLE \`__new_payload_locked_documents_rels\` RENAME TO \`payload_locked_documents_rels\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_projects_id_idx\` ON \`payload_locked_documents_rels\` (\`projects_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_proposals_id_idx\` ON \`payload_locked_documents_rels\` (\`proposals_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_legal_id_idx\` ON \`payload_locked_documents_rels\` (\`legal_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_team_members_id_idx\` ON \`payload_locked_documents_rels\` (\`team_members_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_payload_mcp_api_keys_id_idx\` ON \`payload_locked_documents_rels\` (\`payload_mcp_api_keys_id\`);`)
  await db.run(sql`ALTER TABLE \`payload_mcp_api_keys\` DROP COLUMN \`services_find\`;`)
  await db.run(sql`ALTER TABLE \`payload_mcp_api_keys\` DROP COLUMN \`services_create\`;`)
  await db.run(sql`ALTER TABLE \`payload_mcp_api_keys\` DROP COLUMN \`services_update\`;`)
  await db.run(sql`ALTER TABLE \`payload_mcp_api_keys\` DROP COLUMN \`payload_mcp_tool_pigmento_set_service_locale\`;`)
}

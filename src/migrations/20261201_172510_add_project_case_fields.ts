import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`projects_chapters_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`projects_chapters\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`projects_chapters_paragraphs_order_idx\` ON \`projects_chapters_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`projects_chapters_paragraphs_parent_id_idx\` ON \`projects_chapters_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`projects_chapters_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`projects_chapters_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`projects_chapters_paragraphs_locales_locale_parent_id_unique\` ON \`projects_chapters_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`projects_chapters\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`key\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`projects\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`projects_chapters_order_idx\` ON \`projects_chapters\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`projects_chapters_parent_id_idx\` ON \`projects_chapters\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`projects_chapters_locales\` (
  	\`title\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`projects_chapters\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`projects_chapters_locales_locale_parent_id_unique\` ON \`projects_chapters_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_projects_v_version_chapters_paragraphs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_projects_v_version_chapters\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_projects_v_version_chapters_paragraphs_order_idx\` ON \`_projects_v_version_chapters_paragraphs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_projects_v_version_chapters_paragraphs_parent_id_idx\` ON \`_projects_v_version_chapters_paragraphs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_projects_v_version_chapters_paragraphs_locales\` (
  	\`text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_projects_v_version_chapters_paragraphs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_projects_v_version_chapters_paragraphs_locales_locale_paren\` ON \`_projects_v_version_chapters_paragraphs_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_projects_v_version_chapters\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`key\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_projects_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_projects_v_version_chapters_order_idx\` ON \`_projects_v_version_chapters\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_projects_v_version_chapters_parent_id_idx\` ON \`_projects_v_version_chapters\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_projects_v_version_chapters_locales\` (
  	\`title\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_projects_v_version_chapters\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_projects_v_version_chapters_locales_locale_parent_id_unique\` ON \`_projects_v_version_chapters_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`ALTER TABLE \`projects\` ADD \`sector\` text;`)
  await db.run(sql`ALTER TABLE \`projects_locales\` ADD \`industry\` text;`)
  await db.run(sql`ALTER TABLE \`_projects_v\` ADD \`version_sector\` text;`)
  await db.run(sql`ALTER TABLE \`_projects_v_locales\` ADD \`version_industry\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`projects_chapters_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`projects_chapters_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`projects_chapters\`;`)
  await db.run(sql`DROP TABLE \`projects_chapters_locales\`;`)
  await db.run(sql`DROP TABLE \`_projects_v_version_chapters_paragraphs\`;`)
  await db.run(sql`DROP TABLE \`_projects_v_version_chapters_paragraphs_locales\`;`)
  await db.run(sql`DROP TABLE \`_projects_v_version_chapters\`;`)
  await db.run(sql`DROP TABLE \`_projects_v_version_chapters_locales\`;`)
  await db.run(sql`ALTER TABLE \`projects\` DROP COLUMN \`sector\`;`)
  await db.run(sql`ALTER TABLE \`projects_locales\` DROP COLUMN \`industry\`;`)
  await db.run(sql`ALTER TABLE \`_projects_v\` DROP COLUMN \`version_sector\`;`)
  await db.run(sql`ALTER TABLE \`_projects_v_locales\` DROP COLUMN \`version_industry\`;`)
}

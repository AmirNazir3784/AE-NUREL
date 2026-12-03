-- AENural migration 003 — Premiere Pro extension backend (AE Nural v0.6.11+).
--
-- Apply AFTER 001-initial-mysql.sql and 002-email-delivery-attempts.sql,
-- to the SAME database, only once per database. Safe to run more than
-- once: CREATE TABLE IF NOT EXISTS with all indexes defined inline, so a
-- re-run is a no-op.
--
-- Additive only: no DROP, no ALTER of any existing table, no data
-- deletion, no change to any Better Auth or application table.
-- Review before importing, as with 001 and 002.
--
-- What it adds: the 3 tables from Naveed's Backend Developer
-- Specification (Dec 3, 2026) for the Premiere Pro extension backend:
--   * premiere_device_codes — email pairing codes (10-char user code
--     shown in Premiere, approved on the website at /premiere/pair).
--   * premiere_sessions — refresh tokens for the extension. Only the
--     SHA-256 HASH of a refresh token is stored here, never the token
--     itself. Access tokens are stateless JWTs and are not stored.
--   * premiere_usage_jobs — idempotent quota reservation/settlement for
--     captions, Silence Remover and Format Converter (one row per
--     client-generated 64-char hex job id).
--
-- Column types match server/membership/schema.mjs exactly (and the other
-- application tables): timestamps are varchar(32) holding UTC ISO
-- strings ('2026-12-03T10:00:00.000Z'), NOT MySQL TIMESTAMP columns, so
-- reads return identical strings on MySQL and on the SQLite dev
-- database (mysql2 returns TIMESTAMP columns as Date objects, SQLite
-- as strings — varchar avoids that split entirely). `revoked` is
-- integer 0/1, the application-table flag convention.
--
-- Fresh databases do NOT need this file separately: the next
-- `npm run membership:prepare-mysql` regeneration of
-- 001-initial-mysql.sql includes the same tables (it is generated from
-- server/membership/schema.mjs), and importing that regenerated 001
-- creates them. This file exists for databases that already imported
-- the current 001 (including the live Hostinger database).
--
-- Apply (example — use the dev database, never production, until the
-- production checklist explicitly approves it):
--   mysql --host=127.0.0.1 --port=3306 --user=<db-user> -p <db-name> \
--     < server/membership/migrations/003-premiere.sql
-- Verify:
--   SHOW CREATE TABLE premiere_device_codes;
--   SHOW CREATE TABLE premiere_sessions;
--   SHOW CREATE TABLE premiere_usage_jobs;
SET NAMES utf8mb4;

create table if not exists `premiere_device_codes` (
  `device_code` varchar(128) not null primary key,
  `user_code` char(10) not null unique,
  `hub_id` varchar(64) not null,
  `email` varchar(255) not null,
  `user_id` varchar(36),
  `status` varchar(16) not null default 'pending',
  `expires_at` varchar(32) not null,
  `created_at` varchar(32) not null,
  key `premiere_device_codes_user_code_idx` (`user_code`),
  key `premiere_device_codes_email_status_idx` (`email`, `status`),
  key `premiere_device_codes_user_id_idx` (`user_id`),
  constraint `premiere_device_codes_user_id_fk` foreign key (`user_id`) references `user` (`id`) on delete cascade
);

create table if not exists `premiere_sessions` (
  `id` varchar(36) not null primary key,
  `user_id` varchar(36) not null,
  `refresh_token_hash` char(64) not null unique,
  `revoked` integer not null default 0,
  `expires_at` varchar(32) not null,
  `created_at` varchar(32) not null,
  key `premiere_sessions_user_id_idx` (`user_id`),
  constraint `premiere_sessions_user_id_fk` foreign key (`user_id`) references `user` (`id`) on delete cascade
);

create table if not exists `premiere_usage_jobs` (
  `job_id` char(64) not null primary key,
  `user_id` varchar(36) not null,
  `tool_id` varchar(32) not null,
  `state` varchar(16) not null default 'reserved',
  `created_at` varchar(32) not null,
  `settled_at` varchar(32),
  key `premiere_usage_jobs_user_tool_created_idx` (`user_id`, `tool_id`, `created_at`),
  constraint `premiere_usage_jobs_user_id_fk` foreign key (`user_id`) references `user` (`id`) on delete cascade
);

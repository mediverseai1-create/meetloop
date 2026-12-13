// Runs schema.sql on a real Postgres (PGlite) with a minimal stand-in for Supabase's auth schema.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const A = "11111111-1111-1111-1111-111111111111";
const B = "22222222-2222-2222-2222-222222222222";
const C = "33333333-3333-3333-3333-333333333333";

test("schema applies and isolates workspaces", async () => {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz, raw_user_meta_data jsonb default '{}');
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth, public to authenticated, anon, service_role;
    grant execute on function auth.uid() to authenticated, anon, service_role;
  `);
  await db.exec(readFileSync("supabase/schema.sql", "utf8"));
  await db.exec(`grant all on all tables in schema public to authenticated, service_role; grant all on all sequences in schema public to authenticated, service_role;`);
  await db.exec(`insert into auth.users values ('${A}','a@x.test',now(),'{"company":"A Co"}'), ('${B}','b@x.test',now(),'{}'), ('${C}','c@x.test',now(),'{}')`);

  const as = async (uid: string) => { await db.exec(`reset role; select set_config('test.uid','${uid}',false); set role authenticated;`); };
  const one = async <T>(sql: string) => (await db.query<T>(sql)).rows[0];

  await as(A);
  const orgA = (await one<{ o: string }>("select ensure_workspace() o")).o;
  assert.equal((await one<{ o: string }>("select ensure_workspace() o")).o, orgA, "idempotent");
  const deal = (await one<{ id: string }>(`insert into deals (org_id,name,amount) values ('${orgA}','Secret deal',500) returning id`)).id;

  await as(B);
  const orgB = (await one<{ o: string }>("select ensure_workspace() o")).o;
  assert.notEqual(orgA, orgB);
  assert.equal((await db.query("select * from deals")).rows.length, 0, "B cannot read A");
  await assert.rejects(db.query(`insert into deals (org_id,name) values ('${orgA}','intruder')`));
  await assert.rejects(db.query(`insert into calls (org_id,deal_id,title) values ('${orgB}','${deal}','cross-tenant link')`), "composite FK blocks cross-org link");
  await assert.rejects(db.query(`select consume_usage('${orgB}','ask',0,999999)`), "clients cannot meter");
  await db.query(`update subscriptions set plan='pro'`);
  assert.equal((await one<{ plan: string }>("select plan from subscriptions")).plan, "free", "clients cannot upgrade themselves");
  assert.equal((await db.query(`update organizations set name='hacked' where id='${orgA}'`)).affectedRows, 0);

  await as(A);
  await db.query(`insert into invites (org_id,email) values ('${orgA}','c@x.test')`);
  await as(C);
  assert.equal((await one<{ o: string }>("select ensure_workspace() o")).o, orgA, "invited user joins");
  assert.equal((await db.query("select * from deals")).rows.length, 1);
  assert.equal((await db.query("select * from api_keys")).rows.length, 0);
  await assert.rejects(db.query(`insert into api_keys (org_id,name,prefix,key_hash) values ('${orgA}','k','p','h')`), "members cannot mint keys");

  await db.exec("reset role");
  const use = async (k: string, cost: number, lim: number) => (await one<{ r: boolean }>(`select consume_usage('${orgA}','${k}',${cost},${lim}) r`)).r;
  assert.equal(await use("ask", 5, 10), true);
  assert.equal(await use("ask", 5, 10), true);
  assert.equal(await use("ask", 5, 10), false, "credit limit");
  assert.equal(await use("call", 0, 1), true);
  assert.equal(await use("call", 0, 1), false, "call limit");

  // Scheduling: atomic booking, round-robin, isolation.
  await as(A);
  const page = (await one<{ id: string }>(`insert into booking_pages (org_id,slug,name,host_ids) values ('${orgA}','intro-abc','Intro',array['${A}','${C}','${B}']::uuid[]) returning id`)).id;
  await assert.rejects(db.query(`select book_slot('${page}', now() + interval '2 days', 'n', 'e@x.test', '')`), "clients cannot call book_slot");
  await db.exec("reset role");
  const when = new Date(Date.now() + 2 * 86400000).toISOString();
  const bookIt = async () => (await one<{ id: string | null }>(`select book_slot('${page}', '${when}', 'Vee', 'V@x.test', '') id`)).id;
  assert.ok(await bookIt());
  assert.ok(await bookIt(), "second host takes the same time");
  assert.equal(await bookIt(), null, "non-member host is never booked");
  assert.equal((await db.query("select distinct host_id from bookings")).rows.length, 2);
  await as(B);
  assert.equal((await db.query("select * from bookings")).rows.length, 0, "B cannot read A bookings");
  await assert.rejects(db.query(`insert into quotas (org_id,user_id,amount) values ('${orgB}','${A}',1)`), "quota only for own members");
});

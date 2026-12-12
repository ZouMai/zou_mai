/* S'exécute sur PostgreSQL WASM local. Aucun compte, résultat ni personnage fictif n'est inséré. */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
const { PGlite } = await import(process.env.QUEST_PGLITE || '@electric-sql/pglite');
const db = new PGlite();
await db.exec(`
create role anon;
create role authenticated;
create role service_role bypassrls;
create table public.tables_accounts(id uuid primary key);
create table public.site_events(
 id bigint primary key, account_id uuid, event_type text, activity text,
 score smallint, max_score smallint, errors smallint, perfect boolean, occurred_at timestamptz);
create table public.tables_attempts(
 id bigint primary key, account_id uuid, a smallint, correct boolean, played_at timestamptz);
create table public.site_arcade_rounds(
 account_id uuid, match_id uuid, game text, challenge text, result jsonb, played_at timestamptz);
grant select on public.site_events, public.tables_attempts, public.site_arcade_rounds to service_role;
`);
const dir=new URL('../supabase/migrations/', import.meta.url);
for(const file of readdirSync(dir).filter(n=>/_quest_(?:acquis_v2|duels_historiques)\.sql$/.test(n)).sort())
  await db.exec(readFileSync(new URL(file,dir),'utf8'));
await db.exec('set role service_role');
assert.deepEqual((await db.query('select public.site_quest_stats(null) as data')).rows[0].data,{byActivity:[],byTable:[],days:0});
assert.deepEqual((await db.query('select count(*)::int as n from public.site_quest_earned')).rows,[{n:0}]);
assert.deepEqual((await db.query('select count(*)::int as n from public.site_quest_wardrobe')).rows,[{n:0}]);
for(const role of ['anon','authenticated']){
  await db.exec('reset role; set role '+role);
  await assert.rejects(db.query('select public.site_quest_stats(null)'),/permission denied/);
  await assert.rejects(db.query('select * from public.site_quest_earned'),/permission denied/);
  await assert.rejects(db.query('select * from public.site_quest_wardrobe'),/permission denied/);
}
await db.close();
console.log('Migration validée sur PostgreSQL : agrégat vide et droits conformes.');

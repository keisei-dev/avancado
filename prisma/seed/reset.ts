import { execSync } from "node:child_process";
import { prisma } from "./client";

// Tables that must survive a reset:
// - _prisma_migrations: the migration history (deleting it breaks `migrate deploy`)
// - spatial_ref_sys: a PostGIS system table (only listed in case it is in "public")
const KEEP_TABLES = ["_prisma_migrations", "spatial_ref_sys"];

/** Shows which database we are about to wipe, without the password. */
function databaseHost(): string {
  try {
    return new URL(process.env.DIRECT_URL ?? "").host;
  } catch {
    return "(unknown)";
  }
}

async function main() {
  // Safety switch: this deletes EVERY row in our app tables.
  if (!process.argv.includes("--yes")) {
    console.log(
      `This deletes ALL rows in every app table of ${databaseHost()}\n` +
        "(test data, real sign-ups, everything), then runs the seeds again.\n" +
        "Supabase Auth users and Storage files are NOT touched.\n\n" +
        "Run again with --yes to continue: npm run db:demo:reset -- --yes",
    );
    return;
  }

  // 1. Find every table in the "public" schema (where Prisma creates our tables).
  const tables: { tablename: string }[] = await prisma.$queryRaw`
    SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  `;
  const names = tables
    .map((table) => table.tablename)
    .filter((name) => !KEEP_TABLES.includes(name));

  // 2. TRUNCATE empties all of them in one statement.
  //    CASCADE also empties tables that point to them, so the order does not matter.
  //    Table names come from the database itself (not from a user), and we put
  //    them in double quotes, so $executeRawUnsafe is safe here.
  const list = names.map((name) => `"public"."${name}"`).join(", ");
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${list} CASCADE`);
  console.log(`Emptied ${names.length} tables on ${databaseHost()}.`);
  await prisma.$disconnect();

  // 3. Run the demo seed again (it also seeds the place categories first).
  execSync("npx tsx prisma/seed/demo/index.ts", { stdio: "inherit" });
}

main().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});

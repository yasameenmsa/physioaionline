/**
 * Deactivate obvious test / placeholder questions (e.g. "What is this?" with
 * options aaa/bbb/ccc) so they never appear in the live question bank or the
 * random sample widget.
 *
 *   npx tsx scripts/cleanup-questions.ts            # dry run (default)
 *   npx tsx scripts/cleanup-questions.ts --apply    # deactivate junk questions
 */
import fs from 'fs';
import path from 'path';

const APPLY = process.argv.includes('--apply');

function loadLocalEnv() {
  for (const file of ['.env.local', '.env']) {
    try {
      const content = fs.readFileSync(path.resolve(process.cwd(), file), 'utf8');
      for (const line of content.split(/\r?\n/)) {
        const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
        if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
      }
    } catch {
      // file not present — fine
    }
  }
}

const PLACEHOLDER_OPTIONS = /^(aaa|bbb|ccc|ddd|option\s*\d|test|k-tap)$/i;

function junkReason(q: any): string | null {
  const text = String(q.questionText || '').trim();
  const options = Array.isArray(q.options) ? q.options.map((o: any) => String(o).trim()) : [];
  if (text.length < 25) return 'question text too short';
  if (/what is this|test question|lorem ipsum/i.test(text)) return 'placeholder question text';
  if (options.length < 2) return 'fewer than 2 options';
  if (options.length !== 4) return `expected 4 options, found ${options.length}`;
  if (options.some((o: string) => !o || PLACEHOLDER_OPTIONS.test(o))) return 'placeholder option text';
  if (new Set(options.map((o: string) => o.toLowerCase())).size !== options.length) return 'duplicate options';
  if (String(q.explanation || '').trim().length < 10) return 'missing explanation';
  return null;
}

async function main() {
  loadLocalEnv();
  const { connectDB } = await import('../lib/db');
  const Question = (await import('../models/Question')).default;
  const Category = (await import('../models/Category')).default;
  await connectDB();

  const categories = await Category.collection.find({}).toArray();
  const byId = new Map(categories.map((c: any) => [String(c._id), c.name]));

  const all: any[] = await Question.collection.find({}).toArray();
  const active = all.filter((q) => q.active !== false);
  console.log(`Total questions: ${all.length} (active: ${active.length})\n`);

  const junk = active.map((q) => ({ q, reason: junkReason(q) })).filter((x) => x.reason);
  console.log(`Junk / placeholder questions: ${junk.length}`);
  for (const { q, reason } of junk) {
    console.log(`  - [${q._id}] (${reason}) ${JSON.stringify(String(q.questionText).slice(0, 70))}`);
  }

  const counts = new Map<string, number>();
  for (const q of active) {
    const name = byId.get(String(q.category)) || 'Unknown';
    counts.set(name, (counts.get(name) || 0) + 1);
  }
  console.log('\nActive questions by category:');
  for (const [name, count] of [...counts.entries()].sort((a, b) => b[1] - a[1])) {
    console.log(`  ${String(count).padStart(4)}  ${name}`);
  }

  if (!APPLY) {
    console.log('\nDry run — nothing changed. Re-run with --apply to deactivate junk questions.');
    return;
  }

  let deactivated = 0;
  for (const { q } of junk) {
    await Question.collection.updateOne({ _id: q._id }, { $set: { active: false, updatedAt: new Date() } });
    deactivated++;
  }
  console.log(`\nDeactivated ${deactivated} junk question(s).`);
}

main()
  .then(async () => {
    try {
      const { disconnectDB } = await import('../lib/db');
      await disconnectDB();
    } catch {}
  })
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => process.exit());

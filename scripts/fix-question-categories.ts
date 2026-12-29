/**
 * One-off data fix: questions imported from past exams were all assigned to
 * "Cardiopulmonary". This moves each reviewed question to its correct exam
 * category. Explicit ID → category-slug map (reviewed manually, no heuristics).
 *
 *   npx tsx scripts/fix-question-categories.ts           # dry run
 *   npx tsx scripts/fix-question-categories.ts --apply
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
    } catch {}
  }
}

/** slug → question ids to move into that category */
const MOVES: Record<string, string[]> = {
  orthopedics: [
    '6ac0e7201d48079581eb0714', // active abduction 150°
    '6ac0e7201d48079581eb0715', // ankle inversion injury / Ottawa rules
    '6ac0e7201d48079581eb0716', // adhesive capsulitis ROM limitation
    '6ac0e7201d48079581eb0717', // transtibial amputation phantom pain
    '6ac0e7201d48079581eb0718', // runner knee stiffness
    '6ac0e7201d48079581eb0719', // idiopathic scoliosis screening
    '6ac0e7201d48079581eb071d', // scapular abduction shoulder pain
    '6ac0e7201d48079581eb071e', // ankle inversion sprain ligament
    '6ac0e7201d48079581eb0720', // myofascial pain syndrome findings
    '6ac0e7201d48079581eb0721', // lurching backward gait (gluteus maximus)
    '6ac0e7201d48079581eb0732', // scoliosis examination
    '6ac0e7201d48079581eb0736', // transfemoral prosthesis gait
    '6ac0e7201d48079581eb0738', // Q-angle patellofemoral tracking
    '6ac0e7201d48079581eb0739', // orthotic intervention ankle sprain
    '6ac0e7201d48079581eb073f', // THR bed mobility precautions
    '6ac0e7201d48079581eb0743', // ACL reconstruction 2 weeks post-op
  ],
  neurology: [
    '6ac0e7201d48079581eb0723', // cauda equina crutches
    '6ac0e7201d48079581eb0724', // stroke sensory testing
    '6ac0e7201d48079581eb0726', // stroke gait recurvatum
    '6ac0e7201d48079581eb0729', // tetraplegia C6 transfer
    '6ac0e7201d48079581eb072b', // selective stretching SCI C6
    '6ac0e7201d48079581eb072d', // finger-to-nose test
    '6ac0e7201d48079581eb072f', // TBI spasticity Modified Ashworth
  ],
  pediatrics: [
    '6ac0e7201d48079581eb071b', // clubfoot newborn stretching
    '6ac0e7201d48079581eb0725', // full-term infant posture
    '6ac0e7201d48079581eb0727', // Klumpke's paralysis infant
    '6ac0e7201d48079581eb072a', // child spastic diplegia relaxation
    '6ac0e7201d48079581eb072e', // child Arnold-Chiari shunt
  ],
  'assessment-and-examination': [
    '6ac0e7201d48079581eb0713', // ultrasound imaging limitations
    '6ac0e7201d48079581eb071a', // active straight leg raise lordosis
    '6ac0e7201d48079581eb071c', // hamstring weakness gait observation
    '6ac0e7201d48079581eb0722', // neural tension ankle position
    '6ac0e7201d48079581eb0728', // vertebral artery test
    '6ac0e7201d48079581eb072c', // C6 nerve root sensory testing
  ],
  electrotherapy: [
    '6ac0e7201d48079581eb073a', // iontophoresis calcific bursitis
    '6ac0e7201d48079581eb073b', // decubitus ulcer modality contraindicated
    '6ac0e7201d48079581eb073c', // continuous ultrasound obese hip
    '6ac0e7201d48079581eb073d', // hydrocortisone iontophoresis
  ],
  'therapeutic-exercise': [
    '6a06eee05c587cd1254ffac5', // diabetic exercise & insulin
    '6ac0e7201d48079581eb0740', // lupus initial plan of care
    '6ac0e7201d48079581eb0741', // post-cesarean day 3 exercises
    '6ac0e7201d48079581eb0744', // BMI 37 exercise conditioning
  ],
  'professional-practice': [
    '6ac0e7201d48079581eb0737', // patient fall in parallel bars
    '6ac0e7201d48079581eb0742', // elderly UTI — refer to physician
  ],
};

async function main() {
  loadLocalEnv();
  const { connectDB } = await import('../lib/db');
  const Question = (await import('../models/Question')).default;
  const Category = (await import('../models/Category')).default;
  const mongoose = (await import('mongoose')).default;
  const oid = (id: string) => new mongoose.Types.ObjectId(id);
  await connectDB();

  const categories = await Category.collection.find({}).toArray();
  const bySlug = new Map(categories.map((c: any) => [String(c.slug), c]));
  const byId = new Map(categories.map((c: any) => [String(c._id), c]));

  let planned = 0;
  const apply: { id: string; to: any }[] = [];

  for (const [slug, ids] of Object.entries(MOVES)) {
    const target = bySlug.get(slug);
    if (!target) {
      console.warn(`! category "${slug}" not found — skipping its ${ids.length} question(s)`);
      continue;
    }
    for (const id of ids) {
      const q: any = await Question.collection.findOne({ _id: oid(id) });
      if (!q) {
        console.warn(`! question ${id} not found`);
        continue;
      }
      const from = byId.get(String(q.category))?.name || 'Unknown';
      if (String(q.category) === String(target._id)) continue;
      planned++;
      console.log(`  ${id}  ${from} → ${target.name}`);
      apply.push({ id, to: target });
    }
  }

  console.log(`\nPlanned moves: ${planned}`);
  if (!APPLY) {
    console.log('Dry run — nothing changed. Re-run with --apply to move these questions.');
    return;
  }

  for (const { id, to } of apply) {
    await Question.collection.updateOne(
      { _id: oid(id) },
      { $set: { category: to._id, updatedAt: new Date() } }
    );
  }
  console.log(`Moved ${apply.length} question(s).`);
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

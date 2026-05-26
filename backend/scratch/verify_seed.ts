import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Starting database seeding verification...\n');

  const userCount = await prisma.users.count();
  const cropCount = await prisma.crops.count();
  const diseaseCount = await prisma.diseases.count();
  const fertilizerCount = await prisma.fertilizers.count();

  console.log(`📊 DB Statistics:`);
  console.log(`   - Users:       ${userCount}`);
  console.log(`   - Crops:       ${cropCount}`);
  console.log(`   - Diseases:    ${diseaseCount}`);
  console.log(`   - Fertilizers: ${fertilizerCount}`);

  console.log('\n🌾 Sample Crops:');
  const crops = await prisma.crops.findMany({ take: 3 });
  for (const c of crops) {
    console.log(`   * ${c.name} (Season: ${c.season})`);
  }

  console.log('\n🦠 Sample Diseases:');
  const diseases = await prisma.diseases.findMany({ include: { crops: true }, take: 3 });
  for (const d of diseases) {
    console.log(`   * ${d.name} for crop: ${d.crops?.name || 'Unknown'}`);
  }

  console.log('\n🧪 Sample Fertilizers:');
  const fertilizers = await prisma.fertilizers.findMany({ take: 3 });
  for (const f of fertilizers) {
    console.log(`   * ${f.name} (Type: ${f.type})`);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

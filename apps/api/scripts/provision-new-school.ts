import { PrismaClient } from '@prisma/client';
import { DEFAULT_STAGING_FEATURE_FLAGS } from '@school-os/shared-types';

async function main() {
  const args = process.argv.slice(2);
  const nameArg = args.find((a) => a.startsWith('--name='))?.split('=')[1] || 'New Demo School';
  const codeArg = args.find((a) => a.startsWith('--code='))?.split('=')[1] || `SCH${Math.floor(100 + Math.random() * 900)}`;

  const prisma = new PrismaClient();

  try {
    console.log(`\n🏫 Provisioning New Isolated School Tenant: "${nameArg}" [Code: ${codeArg}]...`);

    const school = await prisma.school.create({
      data: {
        code: codeArg.toUpperCase(),
        name: nameArg,
      },
    });

    const settings = await prisma.schoolSettings.create({
      data: {
        schoolId: school.id,
        schoolName: nameArg,
        schoolNameUrdu: nameArg,
        schoolCode: codeArg.toUpperCase(),
        address: 'Plot 0, Cantonment Sector, Demo City',
        bankName: 'DEMO BANK LTD',
        branchName: 'Cantonment Branch',
        accountTitle: `${nameArg.toUpperCase()} COLLECTION ACCOUNT`,
        accountNumber: 'DEMO-0000-0000000000',
        iban: 'PK00DEMO0000000000000000',
        currency: 'PKR',
        timezone: 'Asia/Karachi',
        brandingConfig: {
          primaryColor: '#0f172a',
          secondaryColor: '#3b82f6',
          logoUrl: '/logos/default.png',
          motto: 'Knowledge is Light',
        },
        featureFlags: DEFAULT_STAGING_FEATURE_FLAGS,
      },
    });

    const campusBoys = await prisma.campus.create({
      data: {
        schoolId: school.id,
        code: 'BOYS',
        name: `${nameArg} (Boys Campus)`,
        address: 'Main Wing',
      },
    });

    const campusGirls = await prisma.campus.create({
      data: {
        schoolId: school.id,
        code: 'GIRLS',
        name: `${nameArg} (Girls Campus)`,
        address: 'Junior Wing',
      },
    });

    console.log(`✅ Successfully provisioned isolated school tenant!`);
    console.log(`   School ID: ${school.id}`);
    console.log(`   Campuses: ${campusBoys.name} (${campusBoys.id}), ${campusGirls.name} (${campusGirls.id})`);
    console.log(`   Settings: Currency=${settings.currency}, Timezone=${settings.timezone}\n`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('Failed to provision school:', err);
  process.exit(1);
});

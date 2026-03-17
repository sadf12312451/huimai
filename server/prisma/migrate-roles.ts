import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const nurseResult = await prisma.user.updateMany({
    where: { role: 'nurse' },
    data: { role: 'caregiver' },
  });
  console.log(`Updated ${nurseResult.count} users from 'nurse' to 'caregiver'`);

  const doctorResult = await prisma.user.updateMany({
    where: { role: 'doctor' },
    data: { role: 'caregiver' },
  });
  console.log(`Updated ${doctorResult.count} users from 'doctor' to 'caregiver'`);

  const shiftNurse = await prisma.shiftRecord.updateMany({
    where: { shiftType: 'nurse' as any },
    data: { shiftType: 'caregiver' },
  });
  if (shiftNurse.count > 0) console.log(`Updated ${shiftNurse.count} shift records`);

  console.log('Migration complete!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

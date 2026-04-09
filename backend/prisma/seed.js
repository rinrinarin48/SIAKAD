const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');
  const saltRounds = 10;
  
  // Create Lecturer
  const passLecturer = await bcrypt.hash('dosenganteng', saltRounds);
  const lecturer = await prisma.user.upsert({
    where: { username: 'lecturer1' },
    update: { password: passLecturer },
    create: {
      username: 'lecturer1',
      password: passLecturer,
      name: 'Dr. John Doe',
      role: 'LECTURER',
    },
  });
  console.log('Lecturer seeded:', lecturer.username);

  // Create Student
  const passStudent = await bcrypt.hash('mahasiswarajin', saltRounds);
  const student = await prisma.user.upsert({
    where: { username: 'student1' },
    update: { password: passStudent },
    create: {
      username: 'student1',
      password: passStudent,
      name: 'Alice Smith',
      role: 'STUDENT',
    },
  });
  console.log('Student seeded:', student.username);

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

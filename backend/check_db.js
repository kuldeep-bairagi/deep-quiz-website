const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const count = await prisma.question.count();
  console.log('Total Questions:', count);
  if (count > 0) {
    const q = await prisma.question.findFirst();
    console.log('First Question:', q);
  }
}

main().finally(() => prisma.$disconnect());

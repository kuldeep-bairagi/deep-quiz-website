const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const topic = await prisma.topic.findFirst({
    where: { name: 'Algorithms Basics' },
    include: {
      _count: {
        select: {
          questions: {
            where: { status: 'APPROVED', isActive: true },
          },
        },
      },
    },
  });
  console.log('Topic found:', JSON.stringify(topic, null, 2));
}

main().finally(() => prisma.$disconnect());

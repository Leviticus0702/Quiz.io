const prisma = require('./prisma');

async function main() {
  await prisma.user.create({
    data: {
      Avatar: 'avatars/thunderberg.jpg',
      Username: 'bob3',
      Email: 'bobsmith3@gmail.com',
      Password: '12345678'
      
    },
  });

  
  const allUsers = await prisma.user.findMany({
    select: {
      Username: true
    },
  })
  console.log(allUsers)
};

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1) 
  });
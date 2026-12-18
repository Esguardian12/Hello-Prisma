import { prisma } from "./lib/prisma.js";

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "alice@prisma.io" },
    update: {},
    create: {
      name: "Alice",
      email: "alice@prisma.io",
      posts: {
        create: {
          title: "Hello World",
          content: "This is my first post!",
          published: true,
        },
      },
    },
    include: {
      posts: true,
    },
  });
  console.log("Created/found user:", user);

  const allUsers = await prisma.user.findMany({
    include: {
      posts: true,
    },
  });
  console.log("All users:", JSON.stringify(allUsers, null, 2));
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });


// import { prisma } from "./lib/prisma.js";

// async function main() {
//     // Create a new user with a post
//     const user = await prisma.user.create({ // create is for a new user.    upsert is for the user already existing 
//         data: {
//             name: "Alice",
//             email: "alice@prisma.io",
//             posts: {
//                 create: {
//                     title: "Hello World",
//                     content: "This is my first post!",
//                     published: true,
//                 },
//             },
//         },
//         include: {
//             posts: true,
//         },
//     });
//     console.log("Created user:", user);
// }

//     // Fetch all users with their posts
//     const allUsers = await prisma.user.findMany({
//         include: {
//             posts: true,
//         },
//     });
//     console.log("All users:", JSON.stringify(allUsers, null, 2));

// main()
//     .then(async () => {
//         await prisma.$disconnect();
//     })
//     .catch(async (e) => {
//         console.error(e);
//         await prisma.$disconnect();
//         process.exit(1);
//     });
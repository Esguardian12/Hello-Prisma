import { prisma } from "./lib/prisma.js";

async function main() {
  // 1. CREATE (Multiple records with skipDuplicates: true)
  const batchUsers = await prisma.user.createMany({
    data: [
      { name: "Bob", email: "bob@prisma.io"},
      { name: "Yewande", email: "yewande@prisma.io"},
    ],
    skipDuplicates: true,
  });
  console.log("1. Batch created count:", batchUsers);

  // 2. CREATE (Single record with a nested Post to test update & Delete
  const elsa = await prisma.user.create({
    data: {
      name: "Elsa Prisma",
      email: "elsa@prisma.io",
      posts: {
        create: {
          title: "Testing Prisma CRUD",
          content: "Draft post content",
          published: false,
        },
      },
    },
    include: {
      posts: true,
    },
  });
  console.log("2. Created Elsa:", elsa);

  // 3. READ (Query a single unique user and all users with posts)
  const foundElsa = await prisma.user.findUnique({
    where: { email: "elsa@prisma.io" },
    include: { posts: true },
  });
  console.log("3. Read Elsa:", foundElsa);

  // 4. UPDATE (Modify Elsa's name and publish all unpublished posts)
  const updatedElsa = await prisma.user.update({
    where: { email: "elsa@prisma.io"},
    data: { name: "Elsa the Developer"},
  });
  console.log("4. Updated Elsa:", updatedElsa);

  const publishedCount = await prisma.post.updateMany({
    where: { published: false },
    data: { published: true },
  });
  console.log("4b. Published posts count:", publishedCount);

  // 5.DELETE (Delete Elsa's posts first due to foreign key, then delete Elsa)
  await prisma.post.deleteMany({
    where: { authorId: elsa.id },
  });
  const deletedElsa = await prisma.user.delete({
    where: { id: elsa.id },
  });
  console.log("5. Deleted Elsa:", deletedElsa);

  // Final Read: Show remaining users in the database
  const allUsers = await prisma.user.findMany({
    include: { posts: true },
  });
  console.log("Final users in DB:", JSON.stringify(allUsers, null, 2));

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

// * Using Raw SQL for the main *
// import { prisma } from "./lib/prisma.js";

// async function main() {
//   // 1. $executeRaw: Insert a temporary test user safely
//   const testEmail = "rawtest@prisma.io";
//   const initialName = "Raw SQL User";

//   const insertedCount = await prisma.$executeRaw`
//     INSERT INTO "User" (email, name)
//     VALUES (${testEmail}, ${initialName})
//     ON CONFLICT (email) DO NOTHING
//   `;
//   console.log("1. $executeRaw inserted rows:", insertedCount);

//   // 2. $queryRaw: Read the user back with a parameterized SELECT
//   const users = await prisma.$queryRaw`
//     SELECT id, email, name
//     FROM "User"
//     WHERE email = ${testEmail}
//   `;
//   console.log("2. $queryRaw selected user:", users);

//   // 3. $executeRaw: Update the user's name
//   const updatedName = "Raw SQL Updated";
//   const updatedCount = await prisma.$executeRaw`
//     UPDATE "User"
//     SET name = ${updatedName}
//     WHERE email = ${testEmail}
//   `;
//   console.log("3. $executeRaw updated rows:", updatedCount);

//   // 4. $queryRaw: Verify the updated row
//   const updatedUsers = await prisma.$queryRaw`
//     SELECT id, email, name
//     FROM "User"
//     WHERE email = ${testEmail}
//   `;
//   console.log("4. $queryRaw after update:", updatedUsers);

//   // 5. $executeRaw: Clean up the test user so script.js can be re-run freely
//   const deletedCount = await prisma.$executeRaw`
//     DELETE FROM "User"
//     WHERE email = ${testEmail}
//   `;
//   console.log("5. $executeRaw deleted rows:", deletedCount);
// }

// main()
//   .then(async () => {
//     await prisma.$disconnect();
//   })
//   .catch(async (e) => {
//     console.error(e);
//     await prisma.$disconnect();
//     process.exit(1);
//   });


// * The other script.js are at the bottom for other versions of script.js files. *
// import { prisma } from "./lib/prisma.js";

// async function main() {
//   const user = await prisma.user.upsert({
//     where: { email: "alice@prisma.io" },
//     update: {},
//     create: {
//       name: "Alice",
//       email: "alice@prisma.io",
//       posts: {
//         create: {
//           title: "Hello World",
//           content: "This is my first post!",
//           published: true,
//         },
//       },
//     },
//     include: {
//       posts: true,
//     },
//   });
//   console.log("Created/found user:", user);

//   const allUsers = await prisma.user.findMany({
//     include: {
//       posts: true,
//     },
//   });
//   console.log("All users:", JSON.stringify(allUsers, null, 2));
// }

// main()
//   .then(async () => {
//     await prisma.$disconnect();
//   })
//   .catch(async (e) => {
//     console.error(e);
//     await prisma.$disconnect();
//     process.exit(1);
//   });


// * ORIGINAL script.js * 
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
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL?.split(",")[0]?.trim();

async function main() {
  if (!ADMIN_EMAIL) {
    throw new Error("ADMIN_EMAIL environment variable is required to run the seed.");
  }

  const user = await db.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: {},
    create: { email: ADMIN_EMAIL, name: "Daniel Adesanya" },
  });

  await db.profile.upsert({
    where: { userId: user.id },
    update: {
      bio: "a passionate and dedicated software developer with experience building high-quality web and mobile applications.",
      location: "Lagos, Nigeria",
      resumeUrl: "https://drive.google.com/file/d/1DW_M8WeHG2Ksc6TtByr3CVofKA6aUX6r/preview",
      githubUsername: "4x3l3r8",
      skills: ["React", "Next.js", "TypeScript", "JavaScript", "Node.js", "Chakra UI"],
    },
    create: {
      userId: user.id,
      bio: "a passionate and dedicated software developer with experience building high-quality web and mobile applications.",
      location: "Lagos, Nigeria",
      resumeUrl: "https://drive.google.com/file/d/1DW_M8WeHG2Ksc6TtByr3CVofKA6aUX6r/preview",
      githubUsername: "4x3l3r8",
      skills: ["React", "Next.js", "TypeScript", "JavaScript", "Node.js", "Chakra UI"],
    },
  });

  await db.project.deleteMany({ where: { userId: user.id } });
  await db.workExperience.deleteMany({ where: { userId: user.id } });

  await db.project.createMany({
    data: [
      {
        title: "Star Wars Movie Details",
        description:
          "A fun project that brings the world of Star Wars to fans through a simple, user-friendly interface displaying movie details fetched from an external API.",
        imageUrl: "/starwars.png",
        projectUrl: "https://summitech-starwars.netlify.app/",
        technologies: ["React", "JavaScript"],
        startDate: new Date("2022-01-01"),
        userId: user.id,
        published: true,
      },
      {
        title: "ChapChap Social",
        description:
          "A robust social media platform designed for seamless real-time communication. This MERN stack project empowers users to connect via real-time chat, create and manage groups, and explore social interactions. Features: JWT-secured authentication, real-time messaging with Socket.io, intuitive group management tools, and responsive design.",
        imageUrl: "/chapchap.png",
        projectUrl: "https://chapchap-social.netlify.app/",
        technologies: ["MongoDB", "Express", "React", "Node.js", "Socket.io", "JWT"],
        startDate: new Date("2023-01-01"),
        userId: user.id,
        published: true,
      },
      {
        title: "Luminate",
        description:
          "Luminate is a Learning Management System (LMS) built with modern web technologies to facilitate both asynchronous and synchronous learning between students and instructors. It provides an intuitive interface that encourages self-learning, with features for managing course content including lessons, quizzes, and assignments, and helps schools bring their learning resources online.",
        imageUrl: "/luminate.svg",
        projectUrl: "https://luminate.sidmach.com",
        technologies: ["React", "TypeScript"],
        startDate: new Date("2023-06-01"),
        userId: user.id,
        published: true,
      },
    ],
  });

  await db.workExperience.createMany({
    data: [
      {
        title: "Software Engineer (Frontend)",
        company: "Sidmach Technologies",
        location: "Ikeja",
        description:
          "Led the redesign of a proprietary LMS, significantly boosting its performance and usability. Delivered UI designs and features for high-impact projects like School Portals and Result Management Systems and the WAEC E-Study. Enhanced team productivity by 50% through peer programming, mentorship and knowledge-sharing sessions.",
        startDate: new Date("2020-11-01"),
        endDate: null,
        userId: user.id,
        published: true,
      },
      {
        title: "Frontend Engineer",
        company: "Harde Business School",
        location: "Ikeja",
        description:
          "Engineered scalable, user-centric interfaces for HARDEVERSE LMS, amassing over 10,000 users. Ensured application reliability through testing and API integration, achieving a 7000+ returning user base.",
        startDate: new Date("2022-10-01"),
        endDate: new Date("2024-01-31"),
        userId: user.id,
        published: true,
      },
      {
        title: "Software Developer Intern",
        company: "ChamsAccess Technologies",
        location: "Victoria Island",
        description:
          "Triaged multiple tasks and competing priorities in servicing requests from senior managers. Reviewed and made refinements in existing programs to improve techniques.",
        startDate: new Date("2023-11-01"),
        endDate: null,
        userId: user.id,
        published: true,
      },
    ],
  });

  console.log(`Seed complete for ${ADMIN_EMAIL}.`);
}

main()
  .then(async () => {
    await db.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });

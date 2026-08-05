import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

const exams = [
  // Engineering
  {
    name: "JEE Main",
    slug: "jee-main",
    category: "Engineering",
    icon: "🔧",
    description: "Joint Entrance Examination Main for engineering admissions",
  },
  {
    name: "JEE Advanced",
    slug: "jee-advanced",
    category: "Engineering",
    icon: "⚙️",
    description: "For admission into IITs",
  },
  {
    name: "BITSAT",
    slug: "bitsat",
    category: "Engineering",
    icon: "🔬",
    description: "BITS Pilani Admission Test",
  },
  {
    name: "VITEEE",
    slug: "viteee",
    category: "Engineering",
    icon: "🛠️",
    description: "VIT Engineering Entrance Exam",
  },
  {
    name: "WBJEE",
    slug: "wbjee",
    category: "Engineering",
    icon: "📐",
    description: "West Bengal Joint Entrance Examination",
  },
  {
    name: "MHT CET",
    slug: "mht-cet",
    category: "Engineering",
    icon: "📏",
    description: "Maharashtra Common Entrance Test",
  },

  // Medical
  {
    name: "NEET UG",
    slug: "neet-ug",
    category: "Medical",
    icon: "🩺",
    description: "National Eligibility cum Entrance Test for MBBS/BDS",
  },
  {
    name: "NEET PG",
    slug: "neet-pg",
    category: "Medical",
    icon: "💊",
    description: "NEET for Post Graduate medical admissions",
  },
  {
    name: "AIIMS",
    slug: "aiims",
    category: "Medical",
    icon: "🏥",
    description: "All India Institute of Medical Sciences",
  },
  {
    name: "JIPMER",
    slug: "jipmer",
    category: "Medical",
    icon: "🧬",
    description:
      "Jawaharlal Institute of Postgraduate Medical Education & Research",
  },

  // Management
  {
    name: "CAT",
    slug: "cat",
    category: "Management",
    icon: "📊",
    description: "Common Admission Test for IIMs",
  },
  {
    name: "XAT",
    slug: "xat",
    category: "Management",
    icon: "📈",
    description: "Xavier Aptitude Test",
  },
  {
    name: "MAT",
    slug: "mat",
    category: "Management",
    icon: "💼",
    description: "Management Aptitude Test",
  },
  {
    name: "SNAP",
    slug: "snap",
    category: "Management",
    icon: "🎯",
    description: "Symbiosis National Aptitude Test",
  },
  {
    name: "CMAT",
    slug: "cmat",
    category: "Management",
    icon: "📉",
    description: "Common Management Admission Test",
  },

  // Government
  {
    name: "UPSC CSE",
    slug: "upsc",
    category: "Government",
    icon: "🏛️",
    description: "Union Public Service Commission - Civil Services",
  },
  {
    name: "SSC CGL",
    slug: "ssc-cgl",
    category: "Government",
    icon: "📋",
    description: "Staff Selection Commission - Combined Graduate Level",
  },
  {
    name: "SSC CHSL",
    slug: "ssc-chsl",
    category: "Government",
    icon: "📑",
    description: "Combined Higher Secondary Level Exam",
  },
  {
    name: "SSC MTS",
    slug: "ssc-mts",
    category: "Government",
    icon: "📄",
    description: "Multi Tasking Staff Examination",
  },
  {
    name: "Banking PO",
    slug: "banking-po",
    category: "Government",
    icon: "🏦",
    description: "Bank Probationary Officer Examinations",
  },
  {
    name: "Banking Clerk",
    slug: "banking-clerk",
    category: "Government",
    icon: "💰",
    description: "Bank Clerk Examinations",
  },

  // Defence
  {
    name: "NDA",
    slug: "nda",
    category: "Defence",
    icon: "🎖️",
    description: "National Defence Academy Examination",
  },
  {
    name: "CDS",
    slug: "cds",
    category: "Defence",
    icon: "🪖",
    description: "Combined Defence Services Examination",
  },
  {
    name: "AFCAT",
    slug: "afcat",
    category: "Defence",
    icon: "✈️",
    description: "Air Force Common Admission Test",
  },
  {
    name: "Indian Navy",
    slug: "indian-navy",
    category: "Defence",
    icon: "⚓",
    description: "Indian Navy Entrance Exams",
  },

  // Law
  {
    name: "CLAT",
    slug: "clat",
    category: "Law",
    icon: "⚖️",
    description: "Common Law Admission Test",
  },
  {
    name: "AILET",
    slug: "ailet",
    category: "Law",
    icon: "📜",
    description: "All India Law Entrance Test",
  },
  {
    name: "LSAT India",
    slug: "lsat",
    category: "Law",
    icon: "🎓",
    description: "Law School Admission Test",
  },
  {
    name: "MH CET Law",
    slug: "mh-cet-law",
    category: "Law",
    icon: "📚",
    description: "Maharashtra Law Entrance Test",
  },

  // Railways
  {
    name: "RRB NTPC",
    slug: "rrb-ntpc",
    category: "Railways",
    icon: "🚆",
    description: "Non-Technical Popular Categories",
  },
  {
    name: "RRB Group D",
    slug: "rrb-group-d",
    category: "Railways",
    icon: "🚂",
    description: "Railway Group D Recruitment",
  },
  {
    name: "RRB ALP",
    slug: "rrb-alp",
    category: "Railways",
    icon: "🚊",
    description: "Assistant Loco Pilot",
  },
  {
    name: "RRB JE",
    slug: "rrb-je",
    category: "Railways",
    icon: "🚉",
    description: "Junior Engineer",
  },

  // Others
  {
    name: "GATE",
    slug: "gate",
    category: "Others",
    icon: "🎯",
    description: "Graduate Aptitude Test in Engineering",
  },
  {
    name: "CUET",
    slug: "cuet",
    category: "Others",
    icon: "🎓",
    description: "Common University Entrance Test",
  },
  {
    name: "UGC NET",
    slug: "ugc-net",
    category: "Others",
    icon: "👨‍🏫",
    description: "University Grants Commission NET",
  },
  {
    name: "CSIR NET",
    slug: "csir-net",
    category: "Others",
    icon: "🔬",
    description: "CSIR National Eligibility Test",
  },
  {
    name: "CTET",
    slug: "ctet",
    category: "Others",
    icon: "📖",
    description: "Central Teacher Eligibility Test",
  },
];

async function main() {
  console.log("🌱 Seeding exams...");

  for (const exam of exams) {
    await prisma.exam.upsert({
      where: { slug: exam.slug },
      update: exam,
      create: exam,
    });
  }

  console.log(`✅ Seeded ${exams.length} exams`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

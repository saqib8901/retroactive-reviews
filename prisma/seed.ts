import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.business.upsert({
    where: { slug: "poshdental" },
    update: {},
    create: {
      slug: "poshdental",
      name: "Posh Dental",
      googleReviewUrl:
        "https://search.google.com/local/writereview?placeid=REPLACE_WITH_REAL_PLACE_ID",
      brandColor: "#C0392B",
      ownerEmail: "owner@poshdental.example",
    },
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

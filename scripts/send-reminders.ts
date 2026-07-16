import "dotenv/config";
import { prisma } from "../src/lib/prisma";
import { sendReminderForReviewRequest } from "../src/lib/reviewRequests";

const MIN_AGE_DAYS = 3;
const MAX_AGE_DAYS = 30;

async function main() {
  const now = Date.now();
  const eligible = await prisma.reviewRequest.findMany({
    where: {
      clickedAt: null,
      remindedAt: null,
      sentAt: {
        lte: new Date(now - MIN_AGE_DAYS * 24 * 60 * 60 * 1000),
        gte: new Date(now - MAX_AGE_DAYS * 24 * 60 * 60 * 1000),
      },
    },
    include: { business: true },
  });

  console.log(`Found ${eligible.length} review request(s) eligible for a reminder.`);

  let sent = 0;
  let failed = 0;

  for (const request of eligible) {
    try {
      await sendReminderForReviewRequest({
        requestId: request.id,
        businessName: request.business.name,
        businessSlug: request.business.slug,
        channel: request.channel as "sms" | "email",
        contact: request.contact,
      });
      sent += 1;
    } catch (error) {
      failed += 1;
      console.error(`Reminder failed for ${request.contact} (${request.id}):`, error);
    }
  }

  console.log(`Reminders sent: ${sent}. Failed: ${failed}.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

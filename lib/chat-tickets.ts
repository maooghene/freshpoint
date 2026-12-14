import type { ComplaintCategory } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createAndNotifyComplaint } from "@/lib/complaints";

const PREFIX = "Chat: ";
const FOLLOW_UP_WINDOW_MS = 10 * 60 * 1000;

/**
 * Saves a chat message for the team to answer later. Follow-up messages sent
 * within 10 minutes are added to the same ticket, so one conversation does not
 * flood the console and inbox.
 */
export async function saveChatTicket(params: {
  userId: string;
  businessId?: string;
  category: ComplaintCategory;
  message: string;
}): Promise<void> {
  const { userId, businessId, category, message } = params;

  const open = await prisma.complaint.findFirst({
    where: {
      userId,
      businessId: businessId ?? null,
      status: "OPEN",
      summary: { startsWith: PREFIX },
      createdAt: { gte: new Date(Date.now() - FOLLOW_UP_WINDOW_MS) },
    },
    orderBy: { createdAt: "desc" },
  });

  if (open) {
    // The admin console shows the summary, so follow-ups go in both fields.
    await prisma.complaint.update({
      where: { id: open.id },
      data: {
        summary: `${open.summary}\n${message}`,
        rawMessage: `${open.rawMessage}\n${message}`,
      },
    });
    return;
  }

  await createAndNotifyComplaint({
    userId,
    classification: {
      isComplaint: true,
      category,
      severity: category === "OTHER" ? "LOW" : "MEDIUM",
      relatedBusinessId: businessId,
      summary: `${PREFIX}${message}`,
    },
    rawMessage: message,
  });
}

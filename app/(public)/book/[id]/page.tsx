import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { withSalePricing } from "@/lib/pricing";
import BookingWizardClient from "@/components/public/booking/BookingWizardClient";
import { BackLink, PageContainer, PageShell } from "@/components/shell/page";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function BookingWizardPage({ params }: PageProps) {
  const { id } = await params;

  const item = await prisma.item.findFirst({
    where: { id, isActive: true },
    include: {
      business: {
        include: {
          schedules: true,
          staff: {
            where: { isActive: true },
            include: {
              schedules: true,
            },
          },
        },
      },
    },
  });

  if (!item) {
    notFound();
  }

  return (
    <PageShell>
      <PageContainer className="max-w-5xl">
        <BackLink href={`/explore/${item.business.slug}`}>
          {item.business.name}
        </BackLink>
        <BookingWizardClient
          item={
            withSalePricing(item) as unknown as Parameters<
              typeof BookingWizardClient
            >[0]["item"]
          }
        />
      </PageContainer>
    </PageShell>
  );
}

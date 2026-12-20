import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import CustomerHistoryLedger from "@/components/orders/CustomerHistoryLedger";
import { PageContainer, PageHeader, PageShell } from "@/components/shell/page";

export default async function CustomerOrdersHistoryPage() {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    redirect("/sign-in");
  }

  // Identify the core User record from the Clerk session context link
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });

  if (!user) {
    redirect("/explore");
  }

  // Aggregate customer data history with item details and business models
  const rawOrders = await prisma.order.findMany({
    where: { userId: user.id },
    include: {
      business: {
        select: {
          name: true,
          phone: true,
          address: true,
        },
      },
      items: {
        include: {
          item: {
            select: {
              name: true,
              image: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Explicit type transformation filtering to prevent serialization anomalies
  const structuredOrders = rawOrders.map((order) => ({
    id: order.id,
    code: order.code || "",
    status: String(order.status),
    totalAmount: Number(order.totalAmount),
    isDelivery: Boolean(order.isDelivery),
    deliveryAddress: order.deliveryAddress
      ? String(order.deliveryAddress)
      : null,
    deliveryFee: order.deliveryFee ? Number(order.deliveryFee) : 0,
    createdAt: order.createdAt.toISOString(),
    businessId: order.businessId, // ✅ ADDED — needed by OrderCard → ReviewModal for the ratings POST
    business: {
      name: order.business.name,
      phone: order.business.phone,
      address: order.business.address,
    },
    items: order.items.map((lineItem) => ({
      id: lineItem.id,
      itemId: lineItem.itemId, // ✅ ADDED — needed by OrderCard → ReviewModal (item.itemId)
      quantity: lineItem.quantity,
      price: Number(lineItem.price),
      name: lineItem.item?.name || "Product Item",
      image: lineItem.item?.image || null,
    })),
  }));

  return (
    <PageShell>
      <PageContainer narrow className="max-w-4xl space-y-6">
        <PageHeader
          eyebrow="Orders"
          title="My orders"
          description="See what you bought, track delivery and open your receipts."
        />
        <CustomerHistoryLedger initialOrders={structuredOrders} />
      </PageContainer>
    </PageShell>
  );
}

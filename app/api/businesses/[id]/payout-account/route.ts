import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { parseJsonBody } from "@/lib/validation";
import { authorizeBusinessAccess } from "@/lib/authorize-business-access";
import { auditImpersonatedAction } from "@/lib/impersonation-audit";

const bodySchema = z.object({
  bankCode: z.string().regex(/^[A-Za-z0-9-]{2,20}$/),
  accountNumber: z.string().regex(/^\d{10}$/),
  /** False: only look up the account name. True: save it. */
  confirm: z.boolean(),
});

function paystack(path: string, init: RequestInit = {}) {
  return fetch(`https://api.paystack.co${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(15_000),
  }).then((res) => res.json());
}

async function listBanks(): Promise<{ name: string; code: string }[]> {
  const result = await paystack("/bank?country=nigeria&currency=NGN&perPage=100");
  if (!result?.status) return [];
  return result.data.map((b: { name: string; code: string }) => ({
    name: b.name,
    code: b.code,
  }));
}

/** Only the owner (or a platform admin) may see or change where money goes. */
async function requireOwner(businessId: string) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return null;
  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });
  const business = await prisma.business.findUnique({
    where: { id: businessId },
    select: { id: true, ownerId: true, name: true },
  });
  if (!user || !business) return null;
  const allowed = await authorizeBusinessAccess({
    businessId: business.id,
    ownerId: business.ownerId,
    systemUserId: user.id,
    allowStaff: false,
  });
  return allowed ? { user, business } : null;
}

type Context = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Context) {
  const access = await requireOwner((await params).id);
  if (!access) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return NextResponse.json({ banks: await listBanks() });
}

export async function POST(req: NextRequest, { params }: Context) {
  const limited = await rateLimit(req, RATE_LIMITS.payment);
  if (limited) return limited;

  const access = await requireOwner((await params).id);
  if (!access) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { user, business } = access;

  const parsed = await parseJsonBody(req, bodySchema);
  if (!parsed.ok) return parsed.response;
  const { bankCode, accountNumber, confirm } = parsed.data;

  try {
    const resolved = await paystack(
      `/bank/resolve?account_number=${accountNumber}&bank_code=${encodeURIComponent(bankCode)}`,
    );
    const accountName: string | undefined = resolved?.data?.account_name;
    if (!resolved?.status || !accountName) {
      return NextResponse.json(
        { error: "We could not find that account. Check the bank and number." },
        { status: 400 },
      );
    }
    if (!confirm) return NextResponse.json({ accountName });

    const bankName =
      (await listBanks()).find((b) => b.code === bankCode)?.name ?? bankCode;

    const created = await paystack("/subaccount", {
      method: "POST",
      body: JSON.stringify({
        business_name: business.name,
        bank_code: bankCode,
        account_number: accountNumber,
        percentage_charge: 0,
      }),
    });
    const subaccountCode: string | undefined = created?.data?.subaccount_code;
    if (!created?.status || !subaccountCode) {
      console.error("PAYOUT_SUBACCOUNT_FAILURE:", created?.message);
      return NextResponse.json(
        { error: "Paystack could not add this account. Please try again." },
        { status: 502 },
      );
    }

    const data = {
      subaccountCode,
      bankName,
      bankCode,
      accountName,
      accountLast4: accountNumber.slice(-4),
    };
    await prisma.payoutAccount.upsert({
      where: { businessId: business.id },
      create: { businessId: business.id, ...data },
      update: data,
    });
    await auditImpersonatedAction({
      businessId: business.id,
      ownerId: business.ownerId,
      actorUserId: user.id,
      action: "PAYOUT_ACCOUNT_CHANGED",
      metadata: { bankName, accountLast4: data.accountLast4 },
    });

    return NextResponse.json({ accountName, saved: true });
  } catch (error) {
    console.error("PAYOUT_ACCOUNT_FAILURE:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}

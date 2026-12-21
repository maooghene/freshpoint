import { PageHeading } from "@/components/business/PageHeading";
import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import PersonalSettingsForm from "./PersonalSettingsForm";

export default async function StaffSettingsPage() {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    redirect("/staff/sign-in");
  }

  // 1. Resolve core registered user profile constraints
  const userProfile = await prisma.user.findUnique({
    where: { clerkId },
    select: { email: true },
  });

  if (!userProfile) {
    notFound();
  }

  // 2. Fetch the staff workspace line element corresponding to this authenticated individual
  const staffProfile = await prisma.staffProfile.findFirst({
    where: {
      email: {
        equals: userProfile.email,
        mode: "insensitive",
      },
    },
    select: {
      name: true,
      role: true,
      email: true,
      isActive: true,
    },
  });

  // Security Guard: Prevent unassigned or inactive entries from bypassing boundaries
  if (!staffProfile || !staffProfile.isActive) {
    redirect("/staff/sign-in");
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 pb-12">
      <PageHeading
        plain="My"
        accent="settings"
        description="Your name, role and contact details."
      />

      <PersonalSettingsForm staff={staffProfile} />
    </div>
  );
}

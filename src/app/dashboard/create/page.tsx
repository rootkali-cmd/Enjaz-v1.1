import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import CreateClient from "./CreateClient";
import { getEffectivePlan } from "@/lib/subscription-core";

export default async function CreatePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { email: session.user.email! },
    include: { businesses: { take: 1 }, subscription: true },
  });

  const business = user?.businesses[0];

  return (
    <CreateClient
      businessName={business?.name || ""}
      businessType={business?.type || ""}
      description={business?.description || ""}
      targetAudience={business?.targetAudience || ""}
      productService={business?.productService || ""}
      city={business?.city || ""}
      country={business?.country || ""}
      plan={getEffectivePlan(user?.subscription)}
    />
  );
}

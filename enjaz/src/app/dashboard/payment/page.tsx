import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/constants";
import PaymentClient from "./PaymentClient";

interface Props {
  searchParams: Promise<{ plan?: string; token?: string; paypal?: string; PayerID?: string }>;
}

export default async function PaymentPage({ searchParams: searchParamsPromise }: Props) {
  const searchParams = await searchParamsPromise;
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const planId = searchParams.plan || "starter";
  const plan = PLANS.find((p) => p.id === planId);

  if (!plan || plan.price === 0) {
    redirect("/dashboard/billing");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email! },
  });

  return (
    <PaymentClient
      plan={plan}
      userName={user?.name || ""}
      paypalOrderId={searchParams.token || ""}
      paypalStatus={searchParams.paypal || ""}
    />
  );
}

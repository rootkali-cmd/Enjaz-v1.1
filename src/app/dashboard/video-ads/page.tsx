import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import VideoAdClient from "./VideoAdClient";
import { getEffectivePlan } from "@/lib/subscription-core";

export default async function VideoAdsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { email: session.user.email! },
    include: { subscription: true },
  });

  const plan = getEffectivePlan(user?.subscription);
  const usageCount = await prisma.generation.count({
    where: { userId: user!.id, contentType: "video_ad_script" },
  });

  return <VideoAdClient plan={plan} usageCount={usageCount} />;
}

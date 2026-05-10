import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    }

    const tasks = await prisma.task.findMany({
      where: { userId: session.user.id },
      include: { business: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ tasks });
  } catch (err) {
    logger.error("Tasks GET error", { error: String(err) });
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    }

    const body = await req.json();
    if (!body.title) {
      return NextResponse.json({ error: "العنوان مطلوب" }, { status: 400 });
    }

    const task = await prisma.task.create({
      data: {
        userId: session.user.id,
        title: body.title,
        description: body.description || null,
        priority: body.priority || "medium",
        status: body.status || "pending",
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        businessId: body.businessId || null,
      },
    });

    logger.info("Task created", { userId: session.user.id, taskId: task.id });

    return NextResponse.json({ task });
  } catch (err) {
    logger.error("Task POST error", { error: String(err) });
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    }

    const body = await req.json();
    const { id, ...data } = body;

    if (!id) {
      return NextResponse.json({ error: "المعرف مطلوب" }, { status: 400 });
    }

    const task = await prisma.task.updateMany({
      where: { id, userId: session.user.id },
      data,
    });

    return NextResponse.json({ task });
  } catch (err) {
    logger.error("Task PATCH error", { error: String(err) });
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    }

    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ error: "المعرف مطلوب" }, { status: 400 });
    }

    await prisma.task.deleteMany({ where: { id, userId: session.user.id } });

    return NextResponse.json({ success: true });
  } catch (err) {
    logger.error("Task DELETE error", { error: String(err) });
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

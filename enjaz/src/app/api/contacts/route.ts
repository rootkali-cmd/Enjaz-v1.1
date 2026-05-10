import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { decryptCustomerText, encryptCustomerText } from "@/lib/customer-data";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    }

    const contacts = await prisma.contact.findMany({
      where: { userId: session.user.id },
      include: { business: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      contacts: contacts.map((contact) => ({
        ...contact,
        phone: decryptCustomerText(contact.phone),
        email: decryptCustomerText(contact.email),
        notes: decryptCustomerText(contact.notes),
      })),
    });
  } catch (err) {
    logger.error("Contacts GET error", { error: String(err) });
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
    if (!body.name) {
      return NextResponse.json({ error: "الاسم مطلوب" }, { status: 400 });
    }

    const contact = await prisma.contact.create({
      data: {
        userId: session.user.id,
        name: body.name,
        phone: encryptCustomerText(body.phone || null),
        email: encryptCustomerText(body.email || null),
        notes: encryptCustomerText(body.notes || null),
        status: body.status || "lead",
        source: body.source || null,
        businessId: body.businessId || null,
      },
    });

    logger.info("Contact created", { userId: session.user.id, contactId: contact.id });

    return NextResponse.json({
      contact: {
        ...contact,
        phone: decryptCustomerText(contact.phone),
        email: decryptCustomerText(contact.email),
        notes: decryptCustomerText(contact.notes),
      },
    });
  } catch (err) {
    logger.error("Contact POST error", { error: String(err) });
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

    const contact = await prisma.contact.updateMany({
      where: { id, userId: session.user.id },
      data: {
        ...data,
        ...(Object.prototype.hasOwnProperty.call(data, "phone") ? { phone: encryptCustomerText(data.phone || null) } : {}),
        ...(Object.prototype.hasOwnProperty.call(data, "email") ? { email: encryptCustomerText(data.email || null) } : {}),
        ...(Object.prototype.hasOwnProperty.call(data, "notes") ? { notes: encryptCustomerText(data.notes || null) } : {}),
      },
    });

    return NextResponse.json({ contact });
  } catch (err) {
    logger.error("Contact PATCH error", { error: String(err) });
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

    await prisma.contact.deleteMany({ where: { id, userId: session.user.id } });

    return NextResponse.json({ success: true });
  } catch (err) {
    logger.error("Contact DELETE error", { error: String(err) });
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

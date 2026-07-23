import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        wishlist: {
          include: { skin: { include: { images: true } } },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: user.wishlist });
  } catch (error) {
    console.error("Get wishlist error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { skinId } = await req.json();

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const existing = await prisma.wishlist.findFirst({
      where: { userId: user.id, skinId },
    });

    if (existing) {
      // Remove from wishlist if already exists (toggle)
      await prisma.wishlist.delete({ where: { id: existing.id } });
      return NextResponse.json({ success: true, data: null, message: "Removed from wishlist" });
    }

    const wishlistItem = await prisma.wishlist.create({
      data: { userId: user.id, skinId },
      include: { skin: { include: { images: true } } },
    });

    return NextResponse.json(
      { success: true, data: wishlistItem, message: "Added to wishlist" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Wishlist error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}


import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/skins/[id] - Get skin by ID
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const skin = await prisma.skin.findUnique({
      where: { id },
      include: {
        images: true,
        reviews: {
          include: {
            user: {
              select: { id: true, name: true, image: true },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        _count: { select: { reviews: true, purchases: true } },
      },
    });

    if (!skin) {
      return NextResponse.json(
        { error: "Skin tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: skin });
  } catch (error) {
    console.error("Get skin error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}


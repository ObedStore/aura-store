import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// GET /api/downloads/[purchaseId] - Download skin (1x only, then delete)
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ purchaseId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { purchaseId } = await params;

    const purchase = await prisma.purchase.findFirst({
      where: { id: purchaseId, userId: user.id, status: "completed" },
      include: { skin: true },
    });

    if (!purchase) {
      return NextResponse.json(
        { error: "Purchase not found" },
        { status: 404 }
      );
    }

    if (purchase.downloaded) {
      return NextResponse.json(
        { error: "Skin sudah pernah di-download. File tidak tersedia lagi." },
        { status: 400 }
      );
    }

    const skinData = purchase.skin.skinData;

    if (!skinData) {
      return NextResponse.json(
        { error: "File skin tidak tersedia" },
        { status: 404 }
      );
    }

    // Mark as downloaded and delete skin data
    await prisma.purchase.update({
      where: { id: purchaseId },
      data: { downloaded: true },
    });

    // Delete skinData from the skin record after download
    await prisma.skin.update({
      where: { id: purchase.skinId },
      data: { skinData: "" },
    });

    // Decode base64 and return as file
    const buffer = Buffer.from(skinData, "base64");

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="${purchase.skin.name}.png"`,
        "Content-Length": buffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Download error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}


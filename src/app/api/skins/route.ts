import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// GET /api/skins - Get all available skins
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const sort = searchParams.get("sort") || "newest";
    const category = searchParams.get("category") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");
    const featured = searchParams.get("featured");

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    if (category) {
      where.category = category;
    }

    if (featured === "true") {
      where.featured = true;
    }

    // Don't show sold out skins unless explicitly requested
    const showSoldOut = searchParams.get("soldOut") === "true";
    if (!showSoldOut) {
      where.sold = false;
    }

    let orderBy: any = { createdAt: "desc" };
    if (sort === "oldest") orderBy = { createdAt: "asc" };
    if (sort === "price_asc") orderBy = { price: "asc" };
    if (sort === "price_desc") orderBy = { price: "desc" };
    if (sort === "popular") orderBy = { purchaseCount: "desc" };
    if (sort === "rating") orderBy = { averageRating: "desc" };

    const skip = (page - 1) * limit;

    const [skins, total] = await Promise.all([
      prisma.skin.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          images: true,
          _count: { select: { reviews: true } },
        },
      }),
      prisma.skin.count({ where }),
    ]);

    // Get unique categories for filter
    const categoriesResult = await prisma.skin.findMany({
      select: { category: true },
      distinct: ["category"],
      where: { category: { not: null } },
    });

    const categories = categoriesResult
      .map((c: { category: string | null }) => c.category)
      .filter((c: string | null): c is string => c !== null);

    return NextResponse.json({
      success: true,
      data: {
        skins,
        categories,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get skins error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}

// POST /api/skins - Create a new skin (admin only)
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, description, price, category, images, skinData } = body;

    if (!name || !price || !skinData) {
      return NextResponse.json(
        { error: "Nama, harga, dan file skin harus diisi" },
        { status: 400 }
      );
    }

    const skin = await prisma.skin.create({
      data: {
        name,
        description,
        price: parseInt(price),
        category,
        skinData, // Base64 encoded skin PNG
        images: {
          create: images?.map((url: string) => ({ url })) || [],
        },
      },
      include: { images: true },
    });

    return NextResponse.json({ success: true, data: skin }, { status: 201 });
  } catch (error) {
    console.error("Create skin error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}


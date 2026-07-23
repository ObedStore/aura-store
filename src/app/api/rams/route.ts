import { NextResponse } from "next/server";
import { ramsApi } from "@/lib/rams";
import { auth } from "@/lib/auth";

// POST /api/rams/deposit - Create deposit for skin purchase
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { skinId, amount } = await req.json();

    if (!skinId || !amount) {
      return NextResponse.json(
        { error: "Skin ID dan amount diperlukan" },
        { status: 400 }
      );
    }

    // Create deposit via Rams API
    const deposit = await ramsApi.createDeposit(amount, "qris");

    return NextResponse.json({
      success: true,
      data: {
        depositId: deposit.data.depositId,
        amount: deposit.data.amount,
        uniqueCode: deposit.data.uniqueCode,
        totalAmount: deposit.data.totalAmount,
        qrImage: deposit.data.qrImage,
        qrString: deposit.data.qrString,
        expiredAt: deposit.data.expiredAt,
      },
    });
  } catch (error) {
    console.error("Create deposit error:", error);
    return NextResponse.json(
      { error: "Gagal membuat deposit" },
      { status: 500 }
    );
  }
}

// GET /api/rams/status/[depositId] - Check deposit status
export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const depositId = searchParams.get("depositId");

    if (!depositId) {
      return NextResponse.json(
        { error: "Deposit ID diperlukan" },
        { status: 400 }
      );
    }

    const status = await ramsApi.checkDepositStatus(depositId);

    return NextResponse.json({
      success: true,
      data: status.data,
    });
  } catch (error) {
    console.error("Check deposit error:", error);
    return NextResponse.json(
      { error: "Gagal cek status deposit" },
      { status: 500 }
    );
  }
}


// Rams Payment Gateway Integration
// Docs: https://ramashop.my.id/api/public

const API_KEY = process.env.RAMS_API_KEY!;
const BASE_URL = process.env.RAMS_API_URL!;

interface RamsResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

interface BalanceData {
  balance: number;
  username: string;
  email: string;
}

interface DepositData {
  depositId: string;
  amount: number;
  uniqueCode: number;
  totalAmount: number;
  fee: number;
  getBalance: number;
  qrImage: string;
  qrString: string;
  status: string;
  expiredAt: string;
}

interface DepositStatusData {
  status: "pending" | "success" | "already";
  paidAmount?: number;
  paidAt?: string;
}

interface HistoryItem {
  id: string;
  type: string;
  amount: number;
  status: string;
  createdAt: string;
}

async function fetchRams<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<RamsResponse<T>> {
  const url = `${BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      "X-API-Key": API_KEY,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Rams API Error: ${response.status} - ${error}`);
  }

  return response.json();
}

export const ramsApi = {
  // Cek Saldo
  async getBalance(): Promise<RamsResponse<BalanceData>> {
    return fetchRams<BalanceData>("/balance");
  },

  // Buat Deposit QRIS
  async createDeposit(
    amount: number,
    method: string = "qris"
  ): Promise<RamsResponse<DepositData>> {
    return fetchRams<DepositData>("/deposit/create", {
      method: "POST",
      body: JSON.stringify({ amount, method }),
    });
  },

  // Cek Status Deposit
  async checkDepositStatus(
    depositId: string
  ): Promise<RamsResponse<DepositStatusData>> {
    return fetchRams<DepositStatusData>(`/deposit/status/${depositId}`);
  },

  // Riwayat Transaksi
  async getHistory(): Promise<RamsResponse<HistoryItem[]>> {
    return fetchRams<HistoryItem[]>("/history");
  },
};

// Polling status deposit
export function pollDepositStatus(
  depositId: string,
  onSuccess: () => void,
  onPending?: () => void,
  intervalMs: number = 10000
): { stop: () => void } {
  let isRunning = true;

  const check = async () => {
    if (!isRunning) return;

    try {
      const result = await ramsApi.checkDepositStatus(depositId);
      const status = result.data.status;

      if (status === "success" || status === "already") {
        onSuccess();
        isRunning = false;
        return;
      }

      if (status === "pending" && onPending) {
        onPending();
      }
    } catch (error) {
      console.error("Polling error:", error);
    }

    if (isRunning) {
      setTimeout(check, intervalMs);
    }
  };

  check();

  return {
    stop: () => {
      isRunning = false;
    },
  };
}


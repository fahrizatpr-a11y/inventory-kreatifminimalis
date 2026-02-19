export interface Product {
  id: string;
  name: string;
  sku: string;
  costPrice: number;
  stock: number;
  imageUrl?: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
}

export interface Transaction {
  id: string;
  receiptNo: string;
  items: {
    productId: string;
    productName: string;
    productSku: string;
    quantity: number;
    costPrice: number;
    lineTotal: number;
  }[];
  totalCost: number;
  cashReceived: number;
  profit: number;
  timestamp: string;
}

export interface DashboardMetrics {
  totalStockValue: number;
  dailyCashFlow: number;
  dailyProfit: number;
  todayTransactions: number;
}

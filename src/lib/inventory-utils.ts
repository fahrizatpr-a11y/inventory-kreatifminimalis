import * as XLSX from 'xlsx';
import { Product, Transaction } from '@/types/inventory';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateReceiptNumber(): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${timestamp}${random}`;
}

export function exportToExcel(data: any[], filename: string, sheetName: string) {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, filename);
}

export function exportInventory(products: Product[]) {
  const data = products.map(p => ({
    'Product Name': p.name,
    'SKU': p.sku,
    'Cost Price': p.costPrice,
    'Stock Level': p.stock,
    'Image URL': p.imageUrl || '',
  }));
  exportToExcel(data, 'inventory.xlsx', 'Inventory');
}

export function exportTransactions(transactions: Transaction[]) {
  const data = transactions.map(t => ({
    'Receipt No': t.receiptNo,
    'Date & Time': new Date(t.timestamp).toLocaleString('id-ID'),
    'Items': t.items.map(i => `${i.productName} x${i.quantity}`).join(', '),
    'Total Cost': t.totalCost,
    'Cash Received': t.cashReceived,
    'Profit': t.profit,
  }));
  exportToExcel(data, 'transactions.xlsx', 'Transactions');
}

export async function importInventoryFromExcel(file: File): Promise<Product[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        const products: Product[] = jsonData.map((row: any) => ({
          id: crypto.randomUUID(),
          name: row['Product Name'] || row.name || '',
          sku: row['SKU'] || row.sku || '',
          costPrice: Number(row['Cost Price'] || row.costPrice || 0),
          stock: Number(row['Stock Level'] || row.stock || 0),
          imageUrl: row['Image URL'] || row.imageUrl || '',
          createdAt: new Date().toISOString(),
        }));
        
        resolve(products);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsBinaryString(file);
  });
}

export function filterByDate(timestamp: string, dateFilter: 'today' | 'week' | 'month' | 'all'): boolean {
  const date = new Date(timestamp);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  switch (dateFilter) {
    case 'today':
      return date >= today;
    case 'week':
      const weekAgo = new Date(today);
      weekAgo.setDate(today.getDate() - 7);
      return date >= weekAgo;
    case 'month':
      const monthAgo = new Date(today);
      monthAgo.setMonth(today.getMonth() - 1);
      return date >= monthAgo;
    case 'all':
    default:
      return true;
  }
}

export function filterByDateRange(timestamp: string, from?: Date, to?: Date): boolean {
  if (!from || !to) return false;
  
  const date = new Date(timestamp);
  const fromDate = new Date(from.getFullYear(), from.getMonth(), from.getDate(), 0, 0, 0);
  const toDate = new Date(to.getFullYear(), to.getMonth(), to.getDate(), 23, 59, 59);
  
  return date >= fromDate && date <= toDate;
}

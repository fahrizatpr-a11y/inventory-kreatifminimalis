import { useState } from 'react';
import { ArrowUpDown, Download, Trash2, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Transaction } from '@/types/inventory';
import { formatCurrency, exportTransactions } from '@/lib/inventory-utils';

interface TransactionHistoryProps {
  transactions: Transaction[];
  onDeleteTransaction: (transactionId: string) => void;
  onEditTransaction?: (transactionId: string) => void;
}

type SortKey = 'receiptNo' | 'timestamp' | 'totalCost' | 'profit';
type SortOrder = 'asc' | 'desc';

export function TransactionHistory({ transactions, onDeleteTransaction, onEditTransaction }: TransactionHistoryProps) {
  const [sortKey, setSortKey] = useState<SortKey>('timestamp');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('desc');
    }
  };

  const sortedTransactions = [...transactions].sort((a, b) => {
    let aVal: any = a[sortKey];
    let bVal: any = b[sortKey];

    if (sortKey === 'timestamp') {
      aVal = new Date(aVal).getTime();
      bVal = new Date(bVal).getTime();
    }

    if (sortOrder === 'asc') {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });

  const formatDateTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
      time: date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };
  };

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-stone-500">No transactions yet</p>
        <p className="text-sm text-stone-400 mt-1">Complete your first sale to see it here</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold font-['Space_Grotesk']">Transaction History</h2>
          <p className="text-sm text-stone-600 mt-1">View all completed transactions with receipt numbers and profit</p>
        </div>
        <Button
          onClick={() => exportTransactions(transactions)}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          <Download className="w-4 h-4 mr-2" />
          Download Transaksi
        </Button>
      </div>

      <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-stone-50">
              <TableHead>
                <button
                  onClick={() => handleSort('receiptNo')}
                  className="flex items-center gap-1 font-semibold hover:text-emerald-600"
                >
                  Receipt No.
                  <ArrowUpDown className="w-4 h-4" />
                </button>
              </TableHead>
              <TableHead>
                <button
                  onClick={() => handleSort('timestamp')}
                  className="flex items-center gap-1 font-semibold hover:text-emerald-600"
                >
                  Date & Time
                  <ArrowUpDown className="w-4 h-4" />
                </button>
              </TableHead>
              <TableHead>Items</TableHead>
              <TableHead className="text-right">
                <button
                  onClick={() => handleSort('totalCost')}
                  className="flex items-center gap-1 font-semibold hover:text-emerald-600 ml-auto"
                >
                  Total Cost
                  <ArrowUpDown className="w-4 h-4" />
                </button>
              </TableHead>
              <TableHead className="text-right">Cash Received</TableHead>
              <TableHead className="text-right">
                <button
                  onClick={() => handleSort('profit')}
                  className="flex items-center gap-1 font-semibold hover:text-emerald-600 ml-auto"
                >
                  Profit
                  <ArrowUpDown className="w-4 h-4" />
                </button>
              </TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedTransactions.map((transaction) => {
              const dateTime = formatDateTime(transaction.timestamp);
              return (
                <TableRow key={transaction.id} className="hover:bg-stone-50">
                  <TableCell className="font-mono-data font-medium">
                    {transaction.receiptNo || 'N/A'}
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{dateTime.date}</p>
                      <p className="text-sm text-stone-500 font-mono-data">{dateTime.time}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1 max-w-md">
                      {transaction.items.map((item, idx) => (
                        <div key={idx} className="text-sm">
                          <span className="font-medium">{item.productName}</span>
                          <span className="text-stone-500"> × {item.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-mono-data font-semibold">
                    {formatCurrency(transaction.totalCost)}
                  </TableCell>
                  <TableCell className="text-right font-mono-data font-semibold">
                    {formatCurrency(transaction.cashReceived)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge
                      className={`font-mono-data font-semibold ${
                        transaction.profit < 0
                          ? 'bg-rose-100 text-rose-700 hover:bg-rose-100'
                          : transaction.profit > 0
                          ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      {transaction.profit < 0 ? '-' : '+'}
                      {formatCurrency(Math.abs(transaction.profit))}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-1 justify-end">
                      {onEditTransaction && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEditTransaction(transaction.id)}
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (confirm('Are you sure you want to delete this transaction?')) {
                            onDeleteTransaction(transaction.id);
                          }
                        }}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Transaction } from '@/types/inventory';
import { formatCurrency } from '@/lib/inventory-utils';

interface EditTransactionModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (transactionId: string, receiptNo: string, cashReceived: number) => void;
  transaction: Transaction | null;
}

export function EditTransactionModal({ open, onClose, onSave, transaction }: EditTransactionModalProps) {
  const [receiptNo, setReceiptNo] = useState('');
  const [cashReceived, setCashReceived] = useState('');

  useEffect(() => {
    if (transaction && open) {
      setReceiptNo(transaction.receiptNo);
      setCashReceived(transaction.cashReceived.toString());
    }
  }, [transaction, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!transaction) return;
    
    const cashValue = Number(cashReceived);
    if (isNaN(cashValue) || cashValue <= 0) {
      alert('Please enter a valid cash amount');
      return;
    }

    onSave(transaction.id, receiptNo, cashValue);
    onClose();
  };

  if (!transaction) return null;

  const newProfit = Number(cashReceived) - transaction.totalCost;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold font-['Space_Grotesk']">
            Edit Transaction
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="bg-stone-50 p-4 rounded-lg space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-stone-600">Transaction ID:</span>
              <span className="text-sm font-mono-data text-stone-900">{transaction.id.slice(0, 8)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-stone-600">Items:</span>
              <span className="text-sm text-stone-900">{transaction.items.length} items</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-stone-600">Total Cost:</span>
              <span className="text-sm font-mono-data font-semibold text-stone-900">
                {formatCurrency(transaction.totalCost)}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="receiptNo">Receipt Number</Label>
            <Input
              id="receiptNo"
              placeholder="Enter receipt number"
              value={receiptNo}
              onChange={(e) => setReceiptNo(e.target.value)}
              className="font-mono-data"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cashReceived">Cash Received (IDR) *</Label>
            <Input
              id="cashReceived"
              type="number"
              placeholder="0"
              value={cashReceived}
              onChange={(e) => setCashReceived(e.target.value)}
              required
              min="0"
            />
            <div className="flex justify-between items-center pt-2">
              <span className="text-sm text-stone-600">New Profit:</span>
              <span 
                className={`font-semibold font-mono-data ${
                  newProfit < 0 ? 'text-rose-600' : newProfit > 0 ? 'text-emerald-600' : 'text-stone-900'
                }`}
              >
                {formatCurrency(newProfit)}
              </span>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">
              Update Transaction
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

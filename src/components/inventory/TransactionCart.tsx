import { useState } from 'react';
import { X, Plus, Minus, ShoppingBag } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { CartItem } from '@/types/inventory';
import { formatCurrency } from '@/lib/inventory-utils';

interface TransactionCartProps {
  cart: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearAll: () => void;
  onCompleteTransaction: (receiptNo: string, cashReceived: number) => void;
}

export function TransactionCart({ 
  cart, 
  onUpdateQuantity, 
  onRemoveItem, 
  onClearAll,
  onCompleteTransaction 
}: TransactionCartProps) {
  const [receiptNo, setReceiptNo] = useState('');
  const [cashReceived, setCashReceived] = useState('');

  const totalCost = cart.reduce((sum, item) => sum + (item.product.costPrice * item.quantity), 0);
  const cashAmount = Number(cashReceived) || 0;
  const profit = cashAmount - totalCost;

  const handleComplete = () => {
    if (cart.length === 0) {
      alert('Cart is empty');
      return;
    }
    if (!cashReceived || cashAmount <= 0) {
      alert('Please enter cash received amount');
      return;
    }

    onCompleteTransaction(receiptNo, cashAmount);
    setReceiptNo('');
    setCashReceived('');
  };

  if (cart.length === 0) {
    return (
      <Card className="p-6 bg-white shadow-lg h-fit sticky top-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-full bg-emerald-100">
            <ShoppingBag className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-['Space_Grotesk']">Transaction Cart</h2>
            <p className="text-sm text-stone-500">0 items selected</p>
          </div>
        </div>
        
        <div className="py-12 text-center">
          <ShoppingBag className="w-16 h-16 mx-auto text-stone-300 mb-4" />
          <p className="text-stone-500">No items in cart</p>
          <p className="text-sm text-stone-400 mt-1">Add products to start a transaction</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-white shadow-lg h-fit sticky top-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-full bg-emerald-100">
            <ShoppingBag className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-['Space_Grotesk']">Transaction Cart</h2>
            <p className="text-sm text-stone-500">{cart.length} items selected</p>
          </div>
        </div>
        <button
          onClick={onClearAll}
          className="text-sm text-rose-600 hover:text-rose-700 font-medium"
        >
          Clear All
        </button>
      </div>

      <div className="space-y-3 mb-6 max-h-[300px] overflow-y-auto">
        {cart.map((item) => (
          <div key={item.productId} className="flex gap-3 p-3 bg-stone-50 rounded-lg">
            <div className="flex-1 min-w-0">
              <p className="font-medium text-stone-900 truncate">{item.product.name}</p>
              <p className="text-sm text-stone-600 font-mono-data">{formatCurrency(item.product.costPrice)}</p>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                size="icon"
                variant="outline"
                className="h-7 w-7"
                onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
              >
                <Minus className="w-3 h-3" />
              </Button>
              <span className="w-8 text-center font-semibold font-mono-data">{item.quantity}</span>
              <Button
                size="icon"
                variant="outline"
                className="h-7 w-7"
                onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                disabled={item.quantity >= item.product.stock}
              >
                <Plus className="w-3 h-3" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                onClick={() => onRemoveItem(item.productId)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="text-right">
              <p className="font-semibold text-stone-900 font-mono-data">
                {formatCurrency(item.product.costPrice * item.quantity)}
              </p>
            </div>
          </div>
        ))}
      </div>

      <Separator className="my-6" />

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="receiptNo" className="text-sm text-stone-600">
            Receipt Number <span className="text-stone-400">(No Resi)</span>
          </Label>
          <Input
            id="receiptNo"
            placeholder="Enter receipt number"
            value={receiptNo}
            onChange={(e) => setReceiptNo(e.target.value)}
            className="font-mono-data"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="cashReceived" className="text-sm text-stone-600">
            Cash Received <span className="text-stone-400">(Uang Masuk)</span> *
          </Label>
          <Input
            id="cashReceived"
            type="number"
            placeholder="0"
            value={cashReceived}
            onChange={(e) => setCashReceived(e.target.value)}
            min="0"
          />
        </div>

        <div className="space-y-2 pt-2">
          <div className="flex justify-between text-sm">
            <span className="text-stone-600">Total Cost</span>
            <span className="font-semibold font-mono-data">{formatCurrency(totalCost)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-stone-600">Cash Received</span>
            <span className="font-semibold font-mono-data">{formatCurrency(cashAmount)}</span>
          </div>
          <Separator />
          <div className="flex justify-between items-center">
            <span className="font-semibold">Profit</span>
            <span 
              className={`text-lg font-bold font-['Space_Grotesk'] ${
                profit < 0 ? 'text-rose-600' : profit > 0 ? 'text-emerald-600' : 'text-stone-900'
              }`}
            >
              {formatCurrency(profit)}
            </span>
          </div>
        </div>

        <Button 
          onClick={handleComplete}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-12 text-base font-semibold"
        >
          Complete Transaction
        </Button>
      </div>
    </Card>
  );
}

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Product } from '@/types/inventory';
import { Badge } from '@/components/ui/badge';

interface StockAdjustModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (newStock: number) => void;
  product: Product | null;
}

export function StockAdjustModal({ open, onClose, onSave, product }: StockAdjustModalProps) {
  const [newStock, setNewStock] = useState('');

  useEffect(() => {
    if (product && open) {
      setNewStock(product.stock.toString());
    }
  }, [product, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const stockValue = Number(newStock);
    if (isNaN(stockValue) || stockValue < 0) {
      alert('Please enter a valid stock number');
      return;
    }

    onSave(stockValue);
    onClose();
  };

  if (!product) return null;

  const stockDifference = Number(newStock) - product.stock;
  const isDifferent = stockDifference !== 0;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold font-['Space_Grotesk']">
            Adjust Stock
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="bg-stone-50 p-4 rounded-lg space-y-2">
            <h3 className="font-semibold text-stone-900">{product.name}</h3>
            <p className="text-xs font-mono-data text-stone-500">{product.sku}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-sm text-stone-600">Current Stock:</span>
              <Badge className={`${product.stock < 10 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'} font-mono-data`}>
                {product.stock}
              </Badge>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="newStock">New Stock Level *</Label>
            <Input
              id="newStock"
              type="number"
              placeholder="Enter new stock quantity"
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
              required
              min="0"
              className="font-mono-data text-lg"
              autoFocus
            />
            {isDifferent && (
              <p className={`text-sm ${stockDifference > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {stockDifference > 0 ? '+' : ''}{stockDifference} units
              </p>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">
              Update Stock
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

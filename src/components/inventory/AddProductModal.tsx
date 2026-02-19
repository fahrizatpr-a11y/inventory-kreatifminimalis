import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload } from 'lucide-react';
import { Product } from '@/types/inventory';

interface AddProductModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (product: Omit<Product, 'id' | 'createdAt'>) => void;
  editingProduct?: Product | null;
}

export function AddProductModal({ open, onClose, onSave, editingProduct }: AddProductModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    costPrice: '',
    stock: '',
    imageUrl: '',
  });

  // Update form data when editingProduct changes
  useEffect(() => {
    if (editingProduct) {
      setFormData({
        name: editingProduct.name,
        sku: editingProduct.sku,
        costPrice: editingProduct.costPrice.toString(),
        stock: editingProduct.stock.toString(),
        imageUrl: editingProduct.imageUrl || '',
      });
    } else {
      setFormData({
        name: '',
        sku: '',
        costPrice: '',
        stock: '',
        imageUrl: '',
      });
    }
  }, [editingProduct, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.sku || !formData.costPrice || !formData.stock) {
      alert('Please fill all required fields');
      return;
    }

    onSave({
      name: formData.name,
      sku: formData.sku,
      costPrice: Number(formData.costPrice),
      stock: Number(formData.stock),
      imageUrl: formData.imageUrl,
    });

    setFormData({
      name: '',
      sku: '',
      costPrice: '',
      stock: '',
      imageUrl: '',
    });
  };

  const handleClose = () => {
    // Reset form to initial state when closing
    setFormData({
      name: '',
      sku: '',
      costPrice: '',
      stock: '',
      imageUrl: '',
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      if (!isOpen) {
        handleClose();
      }
    }}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold font-['Space_Grotesk']">
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label>Product Image</Label>
            <div className="border-2 border-dashed border-stone-200 rounded-lg p-8 text-center hover:border-emerald-400 transition-colors">
              {formData.imageUrl ? (
                <div className="space-y-3">
                  <img 
                    src={formData.imageUrl} 
                    alt="Product preview" 
                    className="w-32 h-32 object-cover mx-auto rounded-lg"
                    onError={(e) => {
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=400&q=80';
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setFormData({ ...formData, imageUrl: '' })}
                  >
                    Remove Image
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="w-10 h-10 mx-auto text-stone-400" />
                  <p className="text-sm text-stone-600">Drag photo here or click to upload</p>
                  <p className="text-xs text-stone-400">PNG, JPG up to 10MB</p>
                  <Input
                    type="text"
                    placeholder="Or paste image URL"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="mt-2"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Product Name *</Label>
            <Input
              id="name"
              placeholder="e.g., Premium Coffee Beans"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sku">SKU *</Label>
            <Input
              id="sku"
              placeholder="e.g., COFFEE-001"
              value={formData.sku}
              onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              className="font-mono-data"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="costPrice">Cost Price (IDR) *</Label>
              <Input
                id="costPrice"
                type="number"
                placeholder="0"
                value={formData.costPrice}
                onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                required
                min="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="stock">Initial Stock *</Label>
              <Input
                id="stock"
                type="number"
                placeholder="0"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                required
                min="0"
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">
              {editingProduct ? 'Update Product' : 'Add Product'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

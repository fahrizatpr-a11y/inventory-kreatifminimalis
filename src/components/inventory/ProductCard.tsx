import { ShoppingCart, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Product } from '@/types/inventory';
import { formatCurrency } from '@/lib/inventory-utils';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onStockAdjust?: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart, onEdit, onDelete, onStockAdjust }: ProductCardProps) {
  const stockColor = product.stock < 10 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700';
  
  const handleStockClick = () => {
    if (onStockAdjust) {
      onStockAdjust(product);
    }
  };
  
  return (
    <Card className="group overflow-hidden bg-white shadow-sm hover:shadow-lg transition-all duration-200">
      <div className="relative aspect-square bg-stone-100 overflow-hidden">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.currentTarget.src = 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=400&q=80';
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingCart className="w-12 h-12 text-stone-300" />
          </div>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="absolute top-2 right-2 p-2 bg-white/80 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
            >
              <MoreVertical className="w-4 h-4 text-stone-700" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(product)}>
              <Pencil className="w-4 h-4 mr-2" />
              Edit Product
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => onDelete(product)}
              className="text-red-600 focus:text-red-600"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Product
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      
      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-stone-900 mb-1 line-clamp-1">{product.name}</h3>
          <p className="text-xs font-mono-data text-stone-500">{product.sku}</p>
        </div>
        
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-stone-600 mb-0.5">Cost Price</p>
            <p className="font-semibold text-stone-900">{formatCurrency(product.costPrice)}</p>
          </div>
          <Badge 
            className={`${stockColor} font-mono-data cursor-pointer hover:opacity-80 transition-opacity`}
            onClick={handleStockClick}
            title="Click to adjust stock"
          >
            {product.stock}
          </Badge>
        </div>
        
        <Button 
          onClick={() => onAddToCart(product)}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
          disabled={product.stock === 0}
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          Add to Cart
        </Button>
      </div>
    </Card>
  );
}

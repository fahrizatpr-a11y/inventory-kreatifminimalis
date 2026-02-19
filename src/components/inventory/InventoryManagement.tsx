import { useState, useMemo } from 'react';
import { Plus, Package, Receipt, Search, Upload, Download, DollarSign, TrendingUp } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Product, CartItem, Transaction } from '@/types/inventory';
import { MetricCard } from './MetricCard';
import { ProductCard } from './ProductCard';
import { AddProductModal } from './AddProductModal';
import { StockAdjustModal } from './StockAdjustModal';
import { EditTransactionModal } from './EditTransactionModal';
import { DateFilter, DateFilterOption } from './DateFilter';
import { TransactionCart } from './TransactionCart';
import { TransactionHistory } from './TransactionHistory';
import { generateReceiptNumber, exportInventory, importInventoryFromExcel, filterByDate, filterByDateRange } from '@/lib/inventory-utils';
import { toast } from 'sonner';
import { DateRange } from 'react-day-picker';

export function InventoryManagement() {
  const [products, setProducts] = useLocalStorage<Product[]>('inventory_products', []);
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('inventory_transactions', []);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [isEditTransactionModalOpen, setIsEditTransactionModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [adjustingStockProduct, setAdjustingStockProduct] = useState<Product | null>(null);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('inventory');
  
  // Date filters for metrics
  const [cashFlowFilter, setCashFlowFilter] = useState<DateFilterOption>('today');
  const [cashFlowDateRange, setCashFlowDateRange] = useState<DateRange | undefined>();
  const [profitFilter, setProfitFilter] = useState<DateFilterOption>('today');
  const [profitDateRange, setProfitDateRange] = useState<DateRange | undefined>();

  // Calculate metrics
  const metrics = useMemo(() => {
    const totalStockValue = products.reduce((sum, p) => sum + (p.costPrice * p.stock), 0);
    
    // Filter transactions based on selected filter options
    const filterTransactions = (filter: DateFilterOption, dateRange?: DateRange) => {
      if (filter === 'today') {
        return transactions.filter(t => filterByDate(t.timestamp, 'today'));
      } else if (filter === '7days') {
        return transactions.filter(t => filterByDate(t.timestamp, 'week'));
      } else if (filter === 'custom' && dateRange?.from && dateRange?.to) {
        return transactions.filter(t => filterByDateRange(t.timestamp, dateRange.from, dateRange.to));
      }
      return [];
    };
    
    const cashFlowTransactions = filterTransactions(cashFlowFilter, cashFlowDateRange);
    const profitTransactions = filterTransactions(profitFilter, profitDateRange);
    const todayTransactions = transactions.filter(t => filterByDate(t.timestamp, 'today'));
    
    const dailyCashFlow = cashFlowTransactions.reduce((sum, t) => sum + t.cashReceived, 0);
    const dailyProfit = profitTransactions.reduce((sum, t) => sum + t.profit, 0);
    
    return {
      totalStockValue,
      dailyCashFlow,
      dailyProfit,
      todayTransactions: todayTransactions.length,
    };
  }, [products, transactions, cashFlowFilter, cashFlowDateRange, profitFilter, profitDateRange]);

  // Filter products by search
  const filteredProducts = useMemo(() => {
    if (!searchQuery) return products;
    const query = searchQuery.toLowerCase();
    return products.filter(p => 
      p.name.toLowerCase().includes(query) || 
      p.sku.toLowerCase().includes(query)
    );
  }, [products, searchQuery]);

  const handleAddProduct = (productData: Omit<Product, 'id' | 'createdAt'>) => {
    if (editingProduct) {
      setProducts(products.map(p => 
        p.id === editingProduct.id 
          ? { ...productData, id: p.id, createdAt: p.createdAt }
          : p
      ));
      toast.success('Product updated successfully');
      setEditingProduct(null);
    } else {
      const newProduct: Product = {
        ...productData,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      setProducts([...products, newProduct]);
      toast.success('Product added successfully');
    }
    setIsAddModalOpen(false);
  };

  const handleAddToCart = (product: Product) => {
    if (product.stock === 0) {
      toast.error('Product out of stock');
      return;
    }

    const existingItem = cart.find(item => item.productId === product.id);
    
    if (existingItem) {
      if (existingItem.quantity >= product.stock) {
        toast.error('Cannot add more than available stock');
        return;
      }
      setCart(cart.map(item =>
        item.productId === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { productId: product.id, product, quantity: 1 }]);
    }
    toast.success('Added to cart');
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }

    const item = cart.find(i => i.productId === productId);
    if (item && quantity > item.product.stock) {
      toast.error('Cannot exceed available stock');
      return;
    }

    setCart(cart.map(item =>
      item.productId === productId
        ? { ...item, quantity }
        : item
    ));
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
    toast.info('Item removed from cart');
  };

  const handleClearCart = () => {
    if (cart.length > 0 && confirm('Clear all items from cart?')) {
      setCart([]);
      toast.info('Cart cleared');
    }
  };

  const handleCompleteTransaction = (receiptNo: string, cashReceived: number) => {
    const totalCost = cart.reduce((sum, item) => sum + (item.product.costPrice * item.quantity), 0);
    const profit = cashReceived - totalCost;

    const transaction: Transaction = {
      id: crypto.randomUUID(),
      receiptNo: receiptNo || generateReceiptNumber(),
      items: cart.map(item => ({
        productId: item.productId,
        productName: item.product.name,
        productSku: item.product.sku,
        quantity: item.quantity,
        costPrice: item.product.costPrice,
        lineTotal: item.product.costPrice * item.quantity,
      })),
      totalCost,
      cashReceived,
      profit,
      timestamp: new Date().toISOString(),
    };

    // Update stock levels
    const updatedProducts = products.map(p => {
      const cartItem = cart.find(item => item.productId === p.id);
      if (cartItem) {
        return { ...p, stock: p.stock - cartItem.quantity };
      }
      return p;
    });

    setProducts(updatedProducts);
    setTransactions([transaction, ...transactions]);
    setCart([]);
    toast.success('Transaction completed successfully!');
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsAddModalOpen(true);
  };

  const handleDeleteProduct = (product: Product) => {
    if (confirm(`Are you sure you want to delete "${product.name}"? This action cannot be undone.`)) {
      setProducts(products.filter(p => p.id !== product.id));
      // Remove from cart if present
      setCart(cart.filter(item => item.productId !== product.id));
      toast.success('Product deleted successfully');
    }
  };

  const handleDeleteTransaction = (transactionId: string) => {
    const transaction = transactions.find(t => t.id === transactionId);
    
    if (!transaction) return;
    
    const restoreStock = confirm(
      'Delete this transaction? Do you want to restore the stock for items in this transaction?'
    );
    
    if (restoreStock !== null) {
      // Restore stock if user chose "OK/Yes"
      if (restoreStock) {
        const updatedProducts = products.map(p => {
          const transactionItem = transaction.items.find(item => item.productId === p.id);
          if (transactionItem) {
            return { ...p, stock: p.stock + transactionItem.quantity };
          }
          return p;
        });
        setProducts(updatedProducts);
      }
      
      setTransactions(transactions.filter(t => t.id !== transactionId));
      toast.success(restoreStock ? 'Transaction deleted and stock restored' : 'Transaction deleted');
    }
  };

  const handleStockAdjust = (product: Product) => {
    setAdjustingStockProduct(product);
    setIsStockModalOpen(true);
  };

  const handleSaveStockAdjustment = (newStock: number) => {
    if (adjustingStockProduct) {
      setProducts(products.map(p => 
        p.id === adjustingStockProduct.id 
          ? { ...p, stock: newStock }
          : p
      ));
      toast.success('Stock updated successfully');
      setAdjustingStockProduct(null);
    }
  };

  const handleEditTransaction = (transactionId: string) => {
    const transaction = transactions.find(t => t.id === transactionId);
    if (transaction) {
      setEditingTransaction(transaction);
      setIsEditTransactionModalOpen(true);
    }
  };

  const handleSaveTransactionEdit = (transactionId: string, receiptNo: string, cashReceived: number) => {
    setTransactions(transactions.map(t => {
      if (t.id === transactionId) {
        const newProfit = cashReceived - t.totalCost;
        return { ...t, receiptNo, cashReceived, profit: newProfit };
      }
      return t;
    }));
    toast.success('Transaction updated successfully');
    setEditingTransaction(null);
  };

  const handleImportInventory = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const importedProducts = await importInventoryFromExcel(file);
      setProducts([...products, ...importedProducts]);
      toast.success(`Successfully imported ${importedProducts.length} products`);
    } catch (error) {
      toast.error('Failed to import inventory. Please check file format.');
    }
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-[1600px] mx-auto p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-stone-900 font-['Space_Grotesk'] mb-2">
            Inventory Management
          </h1>
          <p className="text-stone-600">Track stock, transactions & profit</p>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="TOTAL STOCK VALUE"
            value={metrics.totalStockValue}
            icon={Package}
            iconBgColor="#34d399"
            isCurrency
          />
          <MetricCard
            title="DAILY CASH FLOW"
            value={metrics.dailyCashFlow}
            icon={DollarSign}
            iconBgColor="#38bdf8"
            isCurrency
            filter={
              <DateFilter
                value={cashFlowFilter}
                dateRange={cashFlowDateRange}
                onChange={(option, range) => {
                  setCashFlowFilter(option);
                  setCashFlowDateRange(range);
                }}
              />
            }
          />
          <MetricCard
            title="DAILY PROFIT"
            value={metrics.dailyProfit}
            icon={TrendingUp}
            iconBgColor="#fb7185"
            isCurrency
            filter={
              <DateFilter
                value={profitFilter}
                dateRange={profitDateRange}
                onChange={(option, range) => {
                  setProfitFilter(option);
                  setProfitDateRange(range);
                }}
              />
            }
          />
          <MetricCard
            title="TODAY TRANSACTIONS"
            value={metrics.todayTransactions}
            icon={Receipt}
            iconBgColor="#fbbf24"
          />
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-[1fr_400px] gap-8">
          <div>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-6">
                <TabsTrigger value="inventory" className="gap-2">
                  <Package className="w-4 h-4" />
                  Inventory
                </TabsTrigger>
                <TabsTrigger value="transactions" className="gap-2">
                  <Receipt className="w-4 h-4" />
                  Transactions
                </TabsTrigger>
              </TabsList>

              <TabsContent value="inventory" className="space-y-6">
                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                    <Input
                      placeholder="Scan barcode atau ketik SKU produk..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 h-12"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => exportInventory(products)}
                      className="gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Export
                    </Button>
                    <label>
                      <Button variant="outline" className="gap-2" asChild>
                        <span>
                          <Upload className="w-4 h-4" />
                          Import
                        </span>
                      </Button>
                      <input
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        onChange={handleImportInventory}
                        className="hidden"
                      />
                    </label>
                    <Button
                      onClick={() => {
                        setEditingProduct(null);
                        setIsAddModalOpen(true);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Product
                    </Button>
                  </div>
                </div>

                {/* Product Grid */}
                {filteredProducts.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-lg border">
                    <Package className="w-16 h-16 mx-auto text-stone-300 mb-4" />
                    <p className="text-stone-500 font-medium mb-2">
                      {searchQuery ? 'No products found' : 'No products yet'}
                    </p>
                    <p className="text-sm text-stone-400 mb-4">
                      {searchQuery ? 'Try a different search term' : 'Add your first product to get started'}
                    </p>
                    {!searchQuery && (
                      <Button
                        onClick={() => setIsAddModalOpen(true)}
                        className="bg-emerald-600 hover:bg-emerald-700"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Product
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {filteredProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onAddToCart={handleAddToCart}
                        onEdit={handleEditProduct}
                        onDelete={handleDeleteProduct}
                        onStockAdjust={handleStockAdjust}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="transactions">
                <TransactionHistory 
                  transactions={transactions}
                  onDeleteTransaction={handleDeleteTransaction}
                  onEditTransaction={handleEditTransaction}
                />
              </TabsContent>
            </Tabs>
          </div>

          {/* Transaction Cart Sidebar */}
          <div className="lg:block">
            <TransactionCart
              cart={cart}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveFromCart}
              onClearAll={handleClearCart}
              onCompleteTransaction={handleCompleteTransaction}
            />
          </div>
        </div>
      </div>

      {/* Add/Edit Product Modal */}
      <AddProductModal
        open={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleAddProduct}
        editingProduct={editingProduct}
      />

      {/* Stock Adjustment Modal */}
      <StockAdjustModal
        open={isStockModalOpen}
        onClose={() => {
          setIsStockModalOpen(false);
          setAdjustingStockProduct(null);
        }}
        onSave={handleSaveStockAdjustment}
        product={adjustingStockProduct}
      />

      {/* Edit Transaction Modal */}
      <EditTransactionModal
        open={isEditTransactionModalOpen}
        onClose={() => {
          setIsEditTransactionModalOpen(false);
          setEditingTransaction(null);
        }}
        onSave={handleSaveTransactionEdit}
        transaction={editingTransaction}
      />
    </div>
  );
}

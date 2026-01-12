import React, { useState } from 'react';
import { ShoppingCart, Check, Trash, Plus, Sparkles, User, AlertTriangle } from 'lucide-react';
import { Client, Product, OrderItem, UnitType } from '../types';
import { suggestRecipeForClient } from '../services/geminiService';

interface OrderEntryProps {
  products: Product[];
  clients: Client[];
  onSubmitOrder: (clientId: string, items: OrderItem[], isPaid: boolean) => void;
}

export const OrderEntry: React.FC<OrderEntryProps> = ({ products, clients, onSubmitOrder }) => {
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [isPaid, setIsPaid] = useState(false);
  const [activeTab, setActiveTab] = useState<'All' | 'Beef' | 'Chicken' | 'Lamb' | 'Pork'>('All');
  const [aiTip, setAiTip] = useState<string>('');

  const addToCart = async (product: Product) => {
    // Check if already in cart
    const existing = cart.find(item => item.productId === product.id);
    if (existing) {
      updateQuantity(product.id, existing.quantity + 1);
      return;
    }

    const newItem: OrderItem = {
      productId: product.id,
      productName: product.name,
      quantity: 1,
      priceAtSale: product.pricePerUnit,
      subtotal: product.pricePerUnit
    };
    setCart([...cart, newItem]);

    // Fun little AI feature: Suggest a pitch when adding items if a client is selected
    if (selectedClientId && Math.random() > 0.7) { // 30% chance to not annoy
        const client = clients.find(c => c.id === selectedClientId);
        if (client) {
           const tip = await suggestRecipeForClient(product.name, client.businessName);
           setAiTip(`💡 Tip for ${client.name}: ${tip}`);
           setTimeout(() => setAiTip(''), 8000);
        }
    }
  };

  const updateQuantity = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(cart.map(item => {
      if (item.productId === productId) {
        return {
          ...item,
          quantity: qty,
          subtotal: qty * item.priceAtSale
        };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const handleSubmit = () => {
    if (!selectedClientId || cart.length === 0) return;
    onSubmitOrder(selectedClientId, cart, isPaid);
    // Reset
    setCart([]);
    setSelectedClientId('');
    setIsPaid(false);
  };

  const filteredProducts = products.filter(p => activeTab === 'All' || p.category === activeTab);
  const cartTotal = cart.reduce((acc, item) => acc + item.subtotal, 0);
  const selectedClient = clients.find(c => c.id === selectedClientId);

  return (
    <div className="flex h-full overflow-hidden">
      {/* Product Selection Area (Left) */}
      <div className="flex-1 flex flex-col h-full bg-slate-50 border-r border-slate-200">
        {/* Categories */}
        <div className="p-4 bg-white shadow-sm z-10">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {['All', 'Beef', 'Chicken', 'Lamb', 'Pork', 'Offal'].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveTab(cat as any)}
                className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                  activeTab === cat 
                  ? 'bg-slate-900 text-white' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.map(product => (
              <button
                key={product.id}
                onClick={() => addToCart(product)}
                disabled={product.stock <= 0}
                className={`text-left p-4 rounded-xl border transition-all ${
                  product.stock <= 0 
                  ? 'opacity-50 bg-slate-100 border-slate-200 cursor-not-allowed' 
                  : 'bg-white border-slate-200 hover:border-red-400 hover:shadow-md'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                   <h4 className="font-bold text-slate-800 line-clamp-2 leading-tight">{product.name}</h4>
                   <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500 font-mono">
                     {product.stock}{product.unit}
                   </span>
                </div>
                <div className="flex justify-between items-end mt-2">
                  <span className="text-red-600 font-bold">{product.pricePerUnit.toFixed(2)} DZD<span className="text-xs text-slate-400 font-normal">/{product.unit}</span></span>
                  <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-red-50 group-hover:text-red-500">
                    <Plus size={16} />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cart Area (Right) */}
      <div className="w-96 bg-white flex flex-col h-full shadow-xl z-20">
        <div className="p-6 bg-slate-900 text-white">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ShoppingCart size={20} /> Current Order
          </h2>
        </div>

        {/* Client Selector */}
        <div className="p-4 border-b border-slate-100">
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Customer</label>
          <div className="relative">
             <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <select
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 outline-none appearance-none"
            >
              <option value="">Select a Client...</option>
              {clients.map(c => (
                <option key={c.id} value={c.id}>{c.businessName} ({c.name})</option>
              ))}
            </select>
          </div>
          {selectedClient && selectedClient.balance > 0 && (
             <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded flex items-center gap-2">
               <AlertTriangle size={12} />
               Outstanding Debt: {selectedClient.balance.toFixed(2)} DZD
             </div>
          )}
          
          {aiTip && (
             <div className="mt-2 text-xs text-blue-800 bg-blue-50 p-2 rounded flex items-start gap-2 animate-pulse">
                <Sparkles size={12} className="mt-0.5 shrink-0" />
                {aiTip}
             </div>
          )}
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="text-center text-slate-400 mt-10">
              <ShoppingCart size={48} className="mx-auto mb-4 opacity-20" />
              <p>Cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.productId} className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="flex-1">
                  <h4 className="font-medium text-slate-800 text-sm">{item.productName}</h4>
                  <div className="text-xs text-slate-500 mt-1">{item.priceAtSale.toFixed(2)} DZD/unit</div>
                </div>
                <div className="flex items-center gap-3">
                  <input 
                    type="number" 
                    value={item.quantity}
                    onChange={(e) => updateQuantity(item.productId, parseFloat(e.target.value))}
                    className="w-16 p-1 text-center bg-white border rounded text-sm font-semibold"
                  />
                  <div className="text-right w-16">
                    <div className="font-bold text-slate-800">{item.subtotal.toFixed(2)}</div>
                  </div>
                  <button onClick={() => removeFromCart(item.productId)} className="text-slate-400 hover:text-red-500">
                    <Trash size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer / Totals */}
        <div className="p-6 bg-slate-50 border-t border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <span className="text-slate-500 font-medium">Total</span>
            <span className="text-2xl font-bold text-slate-900">{cartTotal.toFixed(2)} DZD</span>
          </div>
          
          <div className="flex items-center gap-3 mb-6">
            <button 
              onClick={() => setIsPaid(!isPaid)}
              className={`flex-1 py-2 px-3 rounded-lg border flex items-center justify-center gap-2 transition-all ${
                isPaid 
                ? 'bg-emerald-100 border-emerald-300 text-emerald-800 font-semibold' 
                : 'bg-white border-slate-300 text-slate-500'
              }`}
            >
              {isPaid ? <Check size={16} /> : <div className="w-4 h-4 rounded-full border border-slate-400"></div>}
              Paid Immediately
            </button>
          </div>

          <button 
            disabled={!selectedClientId || cart.length === 0}
            onClick={handleSubmit}
            className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all ${
               !selectedClientId || cart.length === 0
               ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
               : 'bg-red-600 hover:bg-red-700 text-white hover:shadow-red-900/20'
            }`}
          >
            Complete Order
          </button>
        </div>
      </div>
    </div>
  );
};
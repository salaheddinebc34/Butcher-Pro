import React, { useState } from 'react';
import { FileText, ChevronRight, X, Trash2, Calendar, User, Package, AlertTriangle } from 'lucide-react';
import { Order } from '../types';

interface OrderHistoryProps {
  orders: Order[];
  onDeleteOrder: (orderId: string) => void;
}

export const OrderHistory: React.FC<OrderHistoryProps> = ({ orders, onDeleteOrder }) => {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    if (selectedOrder) {
      onDeleteOrder(selectedOrder.id);
      setShowDeleteConfirm(false);
      setSelectedOrder(null);
    }
  };

  return (
    <div className="p-6 h-full flex flex-col">
       <header className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Order History</h2>
          <p className="text-slate-500">View and manage past transactions.</p>
      </header>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex-1 overflow-hidden flex flex-col">
        <div className="overflow-y-auto flex-1">
            {orders.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                    <FileText size={48} className="mb-4 opacity-20" />
                    <p>No orders found.</p>
                </div>
            ) : (
                <div className="divide-y divide-slate-100">
                    {[...orders].reverse().map(order => (
                        <button 
                            key={order.id} 
                            onClick={() => setSelectedOrder(order)}
                            className="w-full p-4 hover:bg-slate-50 transition-colors flex justify-between items-center text-left group"
                        >
                            <div className="flex items-center gap-4">
                                <div className={`p-3 rounded-full ${order.isPaid ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                                    <FileText size={20} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-800">{order.clientName}</h4>
                                    <p className="text-sm text-slate-500 flex items-center gap-2">
                                        <span>{order.date}</span>
                                        <span>•</span>
                                        <span>{order.items.length} items</span>
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="text-right">
                                    <div className="font-bold text-lg text-slate-800">{order.totalAmount.toFixed(2)} DZD</div>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${order.isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                        {order.isPaid ? 'Paid' : 'Credit'}
                                    </span>
                                </div>
                                <ChevronRight size={20} className="text-slate-300 group-hover:text-slate-500" />
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-40 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-2xl font-bold text-slate-900">Order Details</h3>
                            <span className="text-sm text-slate-400 font-mono">#{selectedOrder.id}</span>
                        </div>
                        <p className="text-slate-500 text-sm">Created on {selectedOrder.date}</p>
                    </div>
                    <button onClick={() => setSelectedOrder(null)} className="p-1 hover:bg-slate-200 rounded-full transition-colors">
                        <X size={24} className="text-slate-500" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto">
                    <div className="flex flex-col sm:flex-row gap-6 mb-8">
                        <div className="flex-1 bg-slate-50 p-4 rounded-lg border border-slate-100">
                            <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase mb-2">
                                <User size={14} /> Customer
                            </div>
                            <p className="font-bold text-lg text-slate-800">{selectedOrder.clientName}</p>
                        </div>
                        <div className="flex-1 bg-slate-50 p-4 rounded-lg border border-slate-100">
                             <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase mb-2">
                                <div className={`w-2 h-2 rounded-full ${selectedOrder.isPaid ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                                Payment Status
                            </div>
                            <p className={`font-bold text-lg ${selectedOrder.isPaid ? 'text-emerald-600' : 'text-red-600'}`}>
                                {selectedOrder.isPaid ? 'PAID' : 'ON CREDIT'}
                            </p>
                        </div>
                    </div>

                    <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <Package size={18} /> Order Items
                    </h4>
                    <table className="w-full text-left border-collapse mb-6">
                        <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                            <tr>
                                <th className="p-3 rounded-l-lg">Product</th>
                                <th className="p-3 text-center">Qty</th>
                                <th className="p-3 text-right">Price</th>
                                <th className="p-3 text-right rounded-r-lg">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {selectedOrder.items.map((item, idx) => (
                                <tr key={idx}>
                                    <td className="p-3 font-medium text-slate-700">{item.productName}</td>
                                    <td className="p-3 text-center text-slate-600">{item.quantity}</td>
                                    <td className="p-3 text-right text-slate-600">{item.priceAtSale.toFixed(2)}</td>
                                    <td className="p-3 text-right font-bold text-slate-800">{item.subtotal.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="border-t border-slate-200">
                             <tr>
                                <td colSpan={3} className="p-4 text-right font-bold text-slate-600">Total Amount</td>
                                <td className="p-4 text-right font-bold text-2xl text-slate-900">{selectedOrder.totalAmount.toFixed(2)} DZD</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-between items-center">
                    <button 
                        onClick={handleDeleteClick}
                        className="text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-colors border border-transparent hover:border-red-200"
                    >
                        <Trash2 size={18} /> Delete Order
                    </button>
                    <button 
                        onClick={() => setSelectedOrder(null)}
                        className="bg-slate-900 text-white px-6 py-2 rounded-lg font-bold hover:bg-slate-800 transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Delete Confirmation Modal (Layered on top) */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Delete This Order?</h3>
            <p className="text-slate-500 mb-6 text-sm">
                This will delete the record, <span className="font-bold text-slate-800">restore the stock items</span>, and <span className="font-bold text-slate-800">adjust the client's debt</span> if unpaid.
            </p>
            
            <div className="flex gap-3">
              <button 
                onClick={() => setShowDeleteConfirm(false)} 
                className="flex-1 py-3 text-slate-600 font-bold hover:bg-slate-50 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete} 
                className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-lg shadow-red-900/20 transition-all"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
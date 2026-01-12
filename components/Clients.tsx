import React, { useState } from 'react';
import { Phone, MapPin, DollarSign, Search, Plus, Edit2, Trash2, X, Save, AlertTriangle } from 'lucide-react';
import { Client } from '../types';

interface ClientsProps {
  clients: Client[];
  onAddClient: (client: Client) => void;
  onUpdateClient: (client: Client) => void;
  onDeleteClient: (clientId: string) => void;
  onPayDebt: (clientId: string, amount: number) => void;
}

export const Clients: React.FC<ClientsProps> = ({ clients, onAddClient, onUpdateClient, onDeleteClient, onPayDebt }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [formData, setFormData] = useState<Partial<Client>>({});
  
  // Payment Modal
  const [showPayModal, setShowPayModal] = useState<string | null>(null); // Client ID
  const [payAmount, setPayAmount] = useState<string>('');

  // Delete Confirmation State
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.businessName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openAddModal = () => {
    setFormData({});
    setModalMode('add');
    setShowModal(true);
  };

  const openEditModal = (e: React.MouseEvent, client: Client) => {
    e.stopPropagation();
    setFormData(client);
    setModalMode('edit');
    setShowModal(true);
  };

  const confirmDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setDeleteId(id);
  };

  const handleExecuteDelete = () => {
    if (deleteId) {
      onDeleteClient(deleteId);
      setDeleteId(null);
    }
  };

  const handleSave = () => {
    if(!formData.name || !formData.businessName) return;

    if (modalMode === 'edit' && formData.id) {
        onUpdateClient(formData as Client);
    } else {
        const client: Client = {
          id: Math.random().toString(36).substr(2, 9),
          name: formData.name,
          businessName: formData.businessName,
          phone: formData.phone || '',
          address: formData.address || '',
          balance: 0,
        };
        onAddClient(client);
    }
    setShowModal(false);
    setFormData({});
  };

  const handlePay = () => {
    if (showPayModal && payAmount) {
      onPayDebt(showPayModal, parseFloat(payAmount));
      setShowPayModal(null);
      setPayAmount('');
    }
  };

  return (
    <div className="p-6 h-full flex flex-col">
       <header className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Clients & Accounts</h2>
          <p className="text-slate-500">Track customer details and outstanding balances.</p>
        </div>
        <button 
          onClick={openAddModal}
          className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus size={18} /> New Client
        </button>
      </header>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text"
          placeholder="Search clients..."
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto pb-20">
        {filteredClients.map(client => (
          <div key={client.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between group relative hover:shadow-md transition-shadow">
             
            {/* Action Buttons */}
            <div className="absolute top-3 right-3 flex gap-2 z-10">
                <button 
                  onClick={(e) => openEditModal(e, client)}
                  className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors bg-white border border-transparent hover:border-blue-100"
                  title="Edit Client"
                >
                    <Edit2 size={16} />
                </button>
                <button 
                  onClick={(e) => confirmDelete(e, client.id)}
                  className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors bg-white border border-transparent hover:border-red-100"
                  title="Delete Client"
                >
                    <Trash2 size={16} />
                </button>
            </div>

            <div className="pr-16">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-lg">
                  {client.businessName.substring(0, 2).toUpperCase()}
                </div>
              </div>

               <div className="mb-2">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="text-lg font-bold text-slate-800 leading-tight">{client.businessName}</h3>
                  </div>
                   {client.balance > 0 ? (
                      <span className="inline-block px-2 py-0.5 bg-red-100 text-red-700 text-[10px] font-bold rounded-full uppercase tracking-wider">
                        Owes {client.balance.toFixed(2)} DZD
                      </span>
                    ) : (
                      <span className="inline-block px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full uppercase tracking-wider">
                        Paid
                      </span>
                    )}
               </div>
              <p className="text-sm text-slate-500 mb-4 font-medium">{client.name}</p>
              
              <div className="space-y-2 mb-6">
                <div className="flex items-center gap-3 text-slate-600 text-sm">
                  <Phone size={16} className="shrink-0 text-slate-400" /> 
                  <span className="truncate">{client.phone || 'No phone'}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600 text-sm">
                  <MapPin size={16} className="shrink-0 text-slate-400" /> 
                  <span className="truncate">{client.address || 'No address'}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 mt-auto">
              <button 
                onClick={() => setShowPayModal(client.id)}
                className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 py-2.5 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
              >
                <DollarSign size={16} /> Add Payment
              </button>
            </div>
          </div>
        ))}
      </div>

       {/* Add/Edit Client Modal */}
       {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
                 <h3 className="text-xl font-bold">{modalMode === 'add' ? 'Add New Client' : 'Edit Client'}</h3>
                 <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded-full transition-colors">
                    <X size={20} />
                 </button>
            </div>
           
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Business Name</label>
                <input 
                    value={formData.businessName || ''}
                    className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                    placeholder="e.g. Luigi's Trattoria"
                    onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Contact Name</label>
                <input 
                    value={formData.name || ''}
                    className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                    placeholder="e.g. Mario Rossi"
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phone</label>
                <input 
                    value={formData.phone || ''}
                    className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                    placeholder="e.g. 555-0123"
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>
               <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Address</label>
                <input 
                    value={formData.address || ''}
                    className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                    placeholder="e.g. 123 Main St"
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                />
              </div>
            </div>
            <div className="mt-8 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-5 py-2.5 text-slate-600 hover:bg-slate-50 rounded-lg font-medium transition-colors">Cancel</button>
              <button onClick={handleSave} className="px-6 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 flex items-center gap-2 font-bold shadow-lg shadow-slate-900/20 transition-all">
                 <Save size={18} /> {modalMode === 'add' ? 'Create Client' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Delete Client?</h3>
            <p className="text-slate-500 mb-6">Are you sure you want to remove this client? This action cannot be undone.</p>
            
            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteId(null)} 
                className="flex-1 py-3 text-slate-600 font-bold hover:bg-slate-50 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleExecuteDelete} 
                className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-lg shadow-red-900/20 transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPayModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm">
            <h3 className="text-xl font-bold mb-2">Record Payment</h3>
            <p className="text-slate-500 text-sm mb-6">Enter amount received from client.</p>
            <div className="relative mb-6">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">DZD</span>
                <input 
                  type="number"
                  autoFocus
                  className="w-full p-4 pl-12 text-3xl font-bold border border-slate-300 rounded-xl text-center focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                  placeholder="0.00"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowPayModal(null)} className="flex-1 py-3 text-slate-600 font-medium hover:bg-slate-50 rounded-xl transition-colors">Cancel</button>
              <button onClick={handlePay} className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-lg shadow-emerald-900/20 transition-all">Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
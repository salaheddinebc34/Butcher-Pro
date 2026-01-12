import React, { useState } from 'react';
import { Search, DollarSign, User, CheckCircle, CreditCard, History, Calendar } from 'lucide-react';
import { Client, Payment } from '../types';

interface PaymentsProps {
  clients: Client[];
  payments: Payment[];
  onPayDebt: (clientId: string, amount: number) => void;
}

export const Payments: React.FC<PaymentsProps> = ({ clients, payments, onPayDebt }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [amount, setAmount] = useState('');
  const [success, setSuccess] = useState(false);

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.businessName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectClient = (client: Client) => {
    setSelectedClient(client);
    setSearchTerm(''); // Clear search to focus on selected
    setSuccess(false);
    setAmount('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedClient && amount) {
      onPayDebt(selectedClient.id, parseFloat(amount));
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setAmount('');
        // We keep the client selected so they can see the updated history immediately
      }, 2000);
    }
  };

  // Filter payments based on selection
  const displayedPayments = selectedClient 
    ? payments.filter(p => p.clientId === selectedClient.id) 
    : payments;

  return (
    <div className="p-6 h-full flex flex-col md:flex-row gap-6">
      
      {/* Left Column: Client Selection */}
      <div className="w-full md:w-1/3 flex flex-col h-full">
        <header className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800">New Payment</h2>
          <p className="text-slate-500">Select a client to record a transaction.</p>
        </header>

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text"
            placeholder="Search client..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex-1 overflow-y-auto bg-white rounded-xl shadow-sm border border-slate-200 divide-y divide-slate-100">
          {filteredClients.map(client => (
            <button 
              key={client.id}
              onClick={() => handleSelectClient(client)}
              className={`w-full p-4 text-left hover:bg-slate-50 transition-colors flex justify-between items-center ${selectedClient?.id === client.id ? 'bg-blue-50 border-l-4 border-blue-600' : ''}`}
            >
              <div>
                <h4 className="font-bold text-slate-800">{client.businessName}</h4>
                <p className="text-sm text-slate-500">{client.name}</p>
              </div>
              <div className="text-right">
                <span className={`text-sm font-bold ${client.balance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                  {client.balance > 0 ? `-${client.balance.toFixed(2)}` : '0.00'}
                </span>
              </div>
            </button>
          ))}
          {filteredClients.length === 0 && (
             <div className="p-8 text-center text-slate-400">No clients found.</div>
          )}
        </div>
      </div>

      {/* Right Column: Payment Form & History */}
      <div className="w-full md:w-2/3 flex flex-col gap-6">
        
        {/* Payment Entry Form */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex-shrink-0">
          {selectedClient ? (
            <div className="flex flex-col md:flex-row gap-8 items-center relative overflow-hidden">
               {success && (
                 <div className="absolute inset-0 bg-emerald-50 z-20 flex items-center justify-center rounded-xl animate-in fade-in">
                    <div className="text-center">
                        <CheckCircle size={48} className="text-emerald-500 mx-auto mb-2" />
                        <h3 className="text-xl font-bold text-emerald-800">Payment Recorded!</h3>
                    </div>
                 </div>
               )}

               <div className="flex-1 text-center md:text-left">
                 <div className="flex items-center gap-3 justify-center md:justify-start mb-2">
                    <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500">
                        <User size={20} />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800">{selectedClient.businessName}</h3>
                 </div>
                 <p className="text-slate-500 text-sm mb-4">Entering payment for invoice clearing.</p>
                 <div className="inline-block bg-slate-50 px-4 py-2 rounded-lg border border-slate-100">
                    <span className="text-xs text-slate-400 uppercase font-bold block">Current Balance</span>
                    <span className={`text-2xl font-bold ${selectedClient.balance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                        {selectedClient.balance.toFixed(2)} DZD
                    </span>
                 </div>
               </div>

               <form onSubmit={handleSubmit} className="w-full md:w-1/2">
                 <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Amount (DZD)</label>
                 <div className="flex gap-2">
                   <div className="relative flex-1">
                     <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                     <input 
                        type="number" 
                        step="0.01" 
                        required
                        className="w-full pl-8 pr-4 py-3 font-bold border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none transition-all"
                        placeholder="0.00"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                     />
                   </div>
                   <button 
                    type="submit"
                    className="bg-slate-900 text-white px-6 rounded-xl font-bold hover:bg-slate-800 transition-colors flex items-center justify-center"
                   >
                     <CreditCard size={20} />
                   </button>
                 </div>
               </form>
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 border-2 border-dashed border-slate-100 rounded-lg">
                <DollarSign size={48} className="mx-auto mb-2 opacity-20" />
                <p>Select a client to accept a payment.</p>
            </div>
          )}
        </div>

        {/* Payment History */}
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <History size={18} /> 
                    {selectedClient ? 'Client Payment History' : 'Recent Payments'}
                </h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-0">
                {displayedPayments.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8">
                        <History size={32} className="mb-2 opacity-20" />
                        <p className="text-sm">No payment history found.</p>
                    </div>
                ) : (
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-100 sticky top-0">
                            <tr>
                                <th className="p-3 pl-6">Client</th>
                                <th className="p-3">Date</th>
                                <th className="p-3 pr-6 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {displayedPayments.map(payment => (
                                <tr key={payment.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-3 pl-6 font-bold text-slate-700">{payment.clientName}</td>
                                    <td className="p-3 text-slate-500 flex items-center gap-1">
                                        <Calendar size={12} /> {payment.date}
                                    </td>
                                    <td className="p-3 pr-6 text-right font-bold text-emerald-600">
                                        +{payment.amount.toFixed(2)} DZD
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>

      </div>
    </div>
  );
};
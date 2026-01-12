import React, { useState } from 'react';
import { 
  DollarSign, 
  AlertTriangle, 
  TrendingUp, 
  Activity, 
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Client, Product, Order } from '../types';
import { generateBusinessInsight } from '../services/geminiService';

interface DashboardProps {
  products: Product[];
  clients: Client[];
  orders: Order[];
}

export const Dashboard: React.FC<DashboardProps> = ({ products, clients, orders }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);

  // KPIs
  const totalDebt = clients.reduce((acc, c) => acc + c.balance, 0);
  const lowStockItems = products.filter(p => p.stock <= p.minStockLevel).length;
  const today = new Date().toISOString().split('T')[0];
  const todaySales = orders
    .filter(o => o.date === today)
    .reduce((acc, o) => acc + o.totalAmount, 0);

  // Chart Data preparation
  const salesByDay = orders.slice(-7).reduce((acc: any[], order) => {
    const date = order.date.split('-').slice(1).join('/'); // MM/DD
    const existing = acc.find(item => item.date === date);
    if (existing) {
      existing.amount += order.totalAmount;
    } else {
      acc.push({ date, amount: order.totalAmount });
    }
    return acc;
  }, []);

  const handleGenerateInsight = async () => {
    setLoadingInsight(true);
    const result = await generateBusinessInsight(products, clients, orders);
    setInsight(result);
    setLoadingInsight(false);
  };

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full pb-20">
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Overview</h2>
        <p className="text-slate-500">Welcome back, Boss. Here's what's happening today.</p>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Outstanding Debt</p>
            <h3 className="text-3xl font-bold text-red-600">{totalDebt.toLocaleString()} DZD</h3>
          </div>
          <div className="p-3 bg-red-50 rounded-full">
            <DollarSign className="text-red-600 w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Low Stock Alerts</p>
            <h3 className="text-3xl font-bold text-amber-600">{lowStockItems} Items</h3>
          </div>
          <div className="p-3 bg-amber-50 rounded-full">
            <AlertTriangle className="text-amber-600 w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Today's Sales</p>
            <h3 className="text-3xl font-bold text-emerald-600">{todaySales.toLocaleString()} DZD</h3>
          </div>
          <div className="p-3 bg-emerald-50 rounded-full">
            <TrendingUp className="text-emerald-600 w-6 h-6" />
          </div>
        </div>
      </div>

      {/* AI & Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-80">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Activity size={18} /> Recent Sales Performance
          </h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={salesByDay}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                cursor={{ fill: '#f1f5f9' }}
                formatter={(value: any) => [`${value} DZD`, 'Sales']}
              />
              <Bar dataKey="amount" fill="#dc2626" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* AI Assistant */}
        <div className="bg-slate-900 text-white p-6 rounded-xl shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-32 bg-red-600 rounded-full blur-3xl opacity-10 -mr-10 -mt-10"></div>
          
          <div className="relative z-10 flex flex-col h-full">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <Sparkles className="text-yellow-400" size={20} />
                  Butcher's Assistant AI
                </h3>
                <p className="text-slate-400 text-sm">Get actionable advice on stock & debt.</p>
              </div>
              <button 
                onClick={handleGenerateInsight}
                disabled={loadingInsight}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
              >
                <RefreshCw className={`w-5 h-5 ${loadingInsight ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="flex-1 bg-slate-800/50 rounded-lg p-4 font-mono text-sm leading-relaxed overflow-y-auto">
              {loadingInsight ? (
                <div className="flex items-center justify-center h-full text-slate-400">
                  Analyzing inventory and ledgers...
                </div>
              ) : insight ? (
                <div className="whitespace-pre-line">{insight}</div>
              ) : (
                <div className="flex items-center justify-center h-full text-slate-500 italic">
                  Tap refresh to generate a business report.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
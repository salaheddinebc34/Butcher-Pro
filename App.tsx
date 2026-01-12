import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Inventory } from './components/Inventory';
import { Clients } from './components/Clients';
import { OrderEntry } from './components/OrderEntry';
import { Payments } from './components/Payments';
import { OrderHistory } from './components/OrderHistory';
import { Client, Order, OrderItem, Product, ViewState, Payment } from './types';
import { INITIAL_CLIENTS, INITIAL_ORDERS, INITIAL_PRODUCTS } from './constants';

const App = () => {
  const [currentView, setCurrentView] = useState<ViewState>('DASHBOARD');
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

  // Helper to show temporary toasts
  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  // --- Handlers ---

  const handleAddProduct = (newProduct: Product) => {
    setProducts([...products, newProduct]);
    notify(`Added ${newProduct.name} to inventory.`);
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    setProducts(products.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    notify(`Updated ${updatedProduct.name}.`);
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
    notify('Product removed.');
  };

  const handleAddClient = (newClient: Client) => {
    setClients([...clients, newClient]);
    notify(`Client ${newClient.businessName} created.`);
  };

  const handleUpdateClient = (updatedClient: Client) => {
    setClients(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c));
    notify(`Client ${updatedClient.businessName} updated.`);
  };

  const handleDeleteClient = (clientId: string) => {
    setClients(prev => prev.filter(c => c.id !== clientId));
    notify('Client removed.');
  };

  const handlePayDebt = (clientId: string, amount: number) => {
    const client = clients.find(c => c.id === clientId);
    if (!client) return;

    // Update Client Balance
    setClients(clients.map(c => {
      if (c.id === clientId) {
        return { ...c, balance: Math.max(0, c.balance - amount) };
      }
      return c;
    }));

    // Record Payment History
    const newPayment: Payment = {
        id: Math.random().toString(36).substr(2, 9),
        clientId,
        clientName: client.businessName,
        amount,
        date: new Date().toISOString().split('T')[0]
    };
    setPayments(prev => [newPayment, ...prev]);

    notify(`Payment of ${amount.toFixed(2)} DZD recorded.`);
  };

  const handleDeleteOrder = (orderId: string) => {
    const orderToDelete = orders.find(o => o.id === orderId);
    if (!orderToDelete) return;

    // 1. Restore Stock
    setProducts(currentProducts => currentProducts.map(p => {
        const item = orderToDelete.items.find(i => i.productId === p.id);
        if (item) {
            return { ...p, stock: p.stock + item.quantity };
        }
        return p;
    }));

    // 2. Revert Client Balance (if unpaid)
    if (!orderToDelete.isPaid) {
        setClients(currentClients => currentClients.map(c => {
            if (c.id === orderToDelete.clientId) {
                return { ...c, balance: Math.max(0, c.balance - orderToDelete.totalAmount) };
            }
            return c;
        }));
    }

    // 3. Delete Order
    setOrders(orders.filter(o => o.id !== orderId));
    notify('Order deleted. Stock restored and balance updated.');
  };

  const handleSubmitOrder = (clientId: string, items: OrderItem[], isPaid: boolean) => {
    const total = items.reduce((sum, item) => sum + item.subtotal, 0);
    const date = new Date().toISOString().split('T')[0];

    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9),
      clientId,
      clientName: clients.find(c => c.id === clientId)?.businessName || 'Unknown',
      date,
      items,
      totalAmount: total,
      isPaid
    };

    // 1. Add Order
    setOrders([...orders, newOrder]);

    // 2. Reduce Stock
    setProducts(products.map(p => {
      const soldItem = items.find(i => i.productId === p.id);
      if (soldItem) {
        return { ...p, stock: p.stock - soldItem.quantity };
      }
      return p;
    }));

    // 3. Update Client Debt if unpaid
    if (!isPaid) {
      setClients(clients.map(c => {
        if (c.id === clientId) {
          return { 
            ...c, 
            balance: c.balance + total,
            lastOrderDate: date 
          };
        }
        return c;
      }));
    } else {
        // Update last order date even if paid
        setClients(clients.map(c => {
            if (c.id === clientId) {
              return { ...c, lastOrderDate: date };
            }
            return c;
        }));
    }

    notify('Order placed successfully!');
    setCurrentView('DASHBOARD');
  };

  // --- View Rendering ---

  const renderContent = () => {
    switch (currentView) {
      case 'DASHBOARD':
        return <Dashboard products={products} clients={clients} orders={orders} />;
      case 'INVENTORY':
        return (
          <Inventory 
            products={products} 
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
          />
        );
      case 'CLIENTS':
        return (
          <Clients 
            clients={clients} 
            onAddClient={handleAddClient} 
            onUpdateClient={handleUpdateClient}
            onDeleteClient={handleDeleteClient}
            onPayDebt={handlePayDebt}
          />
        );
      case 'PAYMENTS':
        return <Payments clients={clients} payments={payments} onPayDebt={handlePayDebt} />;
      case 'NEW_ORDER':
        return (
          <OrderEntry 
            products={products} 
            clients={clients} 
            onSubmitOrder={handleSubmitOrder}
          />
        );
      case 'ORDER_HISTORY':
        return <OrderHistory orders={orders} onDeleteOrder={handleDeleteOrder} />;
      default:
        return <Dashboard products={products} clients={clients} orders={orders} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      <Sidebar currentView={currentView} setView={setCurrentView} />
      
      <main className="flex-1 relative h-full">
        {renderContent()}

        {/* Notification Toast */}
        {notification && (
          <div className="absolute bottom-6 right-6 bg-slate-800 text-white px-6 py-3 rounded-lg shadow-2xl animate-bounce">
            {notification}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
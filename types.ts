export enum UnitType {
  KG = 'KG',
  UNIT = 'UNIT',
  BOX = 'BOX'
}

export enum Category {
  BEEF = 'Beef',
  CHICKEN = 'Chicken',
  LAMB = 'Lamb',
  PORK = 'Pork',
  OFFAL = 'Offal'
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  pricePerUnit: number;
  stock: number;
  unit: UnitType;
  minStockLevel: number;
}

export interface Client {
  id: string;
  name: string;
  businessName: string;
  phone: string;
  address: string;
  balance: number; // Positive means they owe money
  lastOrderDate?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  priceAtSale: number;
  subtotal: number;
}

export interface Order {
  id: string;
  clientId: string;
  clientName: string;
  date: string;
  items: OrderItem[];
  totalAmount: number;
  isPaid: boolean;
  notes?: string;
}

export interface Payment {
  id: string;
  clientId: string;
  clientName: string;
  amount: number;
  date: string;
}

export type ViewState = 'DASHBOARD' | 'INVENTORY' | 'CLIENTS' | 'NEW_ORDER' | 'ORDER_HISTORY' | 'PAYMENTS';
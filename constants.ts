import { Category, Client, Order, Product, UnitType } from "./types";

export const INITIAL_PRODUCTS: Product[] = [
  { id: 'p1', name: 'Ribeye Whole Cut', category: Category.BEEF, pricePerUnit: 28.50, stock: 150, unit: UnitType.KG, minStockLevel: 50 },
  { id: 'p2', name: 'Ground Beef (80/20)', category: Category.BEEF, pricePerUnit: 9.50, stock: 300, unit: UnitType.KG, minStockLevel: 100 },
  { id: 'p3', name: 'Chicken Breast Fillet', category: Category.CHICKEN, pricePerUnit: 8.20, stock: 500, unit: UnitType.KG, minStockLevel: 150 },
  { id: 'p4', name: 'Whole Chicken (Grade A)', category: Category.CHICKEN, pricePerUnit: 4.50, stock: 200, unit: UnitType.UNIT, minStockLevel: 50 },
  { id: 'p5', name: 'Lamb Chops', category: Category.LAMB, pricePerUnit: 22.00, stock: 45, unit: UnitType.KG, minStockLevel: 20 },
  { id: 'p6', name: 'Brisket', category: Category.BEEF, pricePerUnit: 14.00, stock: 80, unit: UnitType.KG, minStockLevel: 30 },
];

export const INITIAL_CLIENTS: Client[] = [
  { id: 'c1', name: 'Mario Rossi', businessName: 'Luigi\'s Trattoria', phone: '555-0101', address: '123 Pasta Ln', balance: 450.00, lastOrderDate: '2024-05-20' },
  { id: 'c2', name: 'Sarah Smith', businessName: 'Downtown Burger Co.', phone: '555-0102', address: '45 Main St', balance: 0, lastOrderDate: '2024-05-22' },
  { id: 'c3', name: 'Chef Ken', businessName: 'Golden Dragon Buffet', phone: '555-0103', address: '88 Lucky Ave', balance: 1250.50, lastOrderDate: '2024-05-18' },
  { id: 'c4', name: 'Manager Dave', businessName: 'City Hospital Cafeteria', phone: '555-0104', address: '1 Health Way', balance: 0, lastOrderDate: '2024-05-21' },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'o1',
    clientId: 'c1',
    clientName: 'Luigi\'s Trattoria',
    date: '2024-05-20',
    items: [
      { productId: 'p1', productName: 'Ribeye Whole Cut', quantity: 10, priceAtSale: 28.50, subtotal: 285.00 },
      { productId: 'p2', productName: 'Ground Beef (80/20)', quantity: 20, priceAtSale: 9.50, subtotal: 190.00 }
    ],
    totalAmount: 475.00,
    isPaid: false
  },
  {
    id: 'o2',
    clientId: 'c2',
    clientName: 'Downtown Burger Co.',
    date: '2024-05-22',
    items: [
      { productId: 'p2', productName: 'Ground Beef (80/20)', quantity: 50, priceAtSale: 9.50, subtotal: 475.00 }
    ],
    totalAmount: 475.00,
    isPaid: true
  }
];
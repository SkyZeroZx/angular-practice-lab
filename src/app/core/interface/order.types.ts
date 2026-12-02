export interface Customer {
  fullName: string;
  email: string;
  address: string;
  notes: string;
}

export interface NewOrder {
  customer: Customer;
  items: { productId: number; quantity: number }[];
}

export interface OrderLine {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  customer: Customer;
  lines: OrderLine[];
  total: number;
  createdAt: string;
}

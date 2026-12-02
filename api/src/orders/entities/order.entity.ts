export class Customer {
  fullName: string;
  email: string;
  address: string;
  notes: string;
}

export class OrderLine {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

export class Order {
  id: string;
  userId: number;
  customer: Customer;
  lines: OrderLine[];
  total: number;
  createdAt: string;
}

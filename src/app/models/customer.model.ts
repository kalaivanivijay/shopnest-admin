import { Address } from './order.model';

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  address: Address;
  totalOrders: number;
  totalSpent: number;
  status: 'active' | 'inactive' | 'blocked';
  createdAt: string;
  lastOrderDate?: string;
}
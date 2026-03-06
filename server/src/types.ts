export interface Store {
  id: number;
  name: string;
  address: string | null;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  created_at: string;
}

export interface StoreProduct {
  store_id: number;
  product_id: number;
  quantity: number;
}

export interface ProductWithQuantity extends Product {
  quantity: number;
  store_id?: number;
}

export interface StoreWithInventory extends Store {
  product_count?: number;
  total_value?: number;
}

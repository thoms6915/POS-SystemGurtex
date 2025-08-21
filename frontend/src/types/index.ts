export interface Category {
    id: number;
    name: string;
    description: string | null;
}

export interface Supplier {
    id: number;
    name: string;
    contact_person: string | null;
    email: string;
    phone: string | null;
}

export interface Stock {
    quantity: number;
    low_stock_threshold: number;
    last_updated: string;
}

export interface Product {
    id: number;
    name: string;
    description: string | null;
    sku: string;
    purchase_price: string;
    selling_price: string;
    tax_rate: string;
    category: Category;
    supplier: Supplier;
    stock: Stock;
}

export interface SaleItem {
    product: Product; // On read, DRF should nest the product details
    quantity: number;
    unit_price: string;
    tax_rate: string;
}

export interface Sale {
    id: number;
    timestamp: string;
    cashier: string; // This will be the string representation of the user
    total_amount: string;
    tax_amount: string;
    items: SaleItem[];
}

export interface StoreConfiguration {
    store_name: string;
    address: string | null;
    phone_number: string | null;
    website: string | null;
    logo: string | null; // This will be a URL to the image
}

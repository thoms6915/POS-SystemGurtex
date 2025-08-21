import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product } from '@/types';

// Define the shape of a cart item
export interface CartItem extends Product {
    quantity: number;
}

// Define the shape of the cart state
interface CartState {
    items: CartItem[];
    subtotal: number;
    tax: number;
    total: number;
}

const initialState: CartState = {
    items: [],
    subtotal: 0,
    tax: 0,
    total: 0,
};

// Helper function to recalculate totals
const recalculateTotals = (state: CartState) => {
    let subtotal = 0;
    let tax = 0;

    state.items.forEach(item => {
        const itemSubtotal = parseFloat(item.selling_price) * item.quantity;
        const itemTax = itemSubtotal * (parseFloat(item.tax_rate) / 100);
        subtotal += itemSubtotal;
        tax += itemTax;
    });

    state.subtotal = parseFloat(subtotal.toFixed(2));
    state.tax = parseFloat(tax.toFixed(2));
    state.total = parseFloat((subtotal + tax).toFixed(2));
};


const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addItem: (state, action: PayloadAction<Product>) => {
            const productToAdd = action.payload;
            const existingItem = state.items.find(item => item.id === productToAdd.id);

            if (existingItem) {
                existingItem.quantity++;
            } else {
                state.items.push({ ...productToAdd, quantity: 1 });
            }
            recalculateTotals(state);
        },
        removeItem: (state, action: PayloadAction<number>) => { // payload is productId
            state.items = state.items.filter(item => item.id !== action.payload);
            recalculateTotals(state);
        },
        updateQuantity: (state, action: PayloadAction<{ productId: number; quantity: number }>) => {
            const { productId, quantity } = action.payload;
            const itemToUpdate = state.items.find(item => item.id === productId);

            if (itemToUpdate) {
                if (quantity > 0) {
                    itemToUpdate.quantity = quantity;
                } else {
                    state.items = state.items.filter(item => item.id !== productId);
                }
            }
            recalculateTotals(state);
        },
        clearCart: (state) => {
            state.items = [];
            state.subtotal = 0;
            state.tax = 0;
            state.total = 0;
        },
    },
});

export const { addItem, removeItem, updateQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;

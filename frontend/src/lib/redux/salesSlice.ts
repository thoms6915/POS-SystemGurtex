import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import apiClient from '../axios';
import { clearCart } from './cartSlice';
import { RootState } from './store'; // To get cart state

// The shape of the data we send to the backend
interface SalePayload {
    total_amount: number;
    tax_amount: number;
    items: {
        product: number; // Send product ID
        quantity: number;
        unit_price: string;
        tax_rate: string;
    }[];
}

// The shape of the state for this slice
interface SalesState {
    lastSaleId: number | null;
    loading: boolean;
    error: string | any | null;
}

const initialState: SalesState = {
    lastSaleId: null,
    loading: false,
    error: null,
};

// Async thunk to finalize the sale
export const finalizeSale = createAsyncThunk(
    'sales/finalize',
    async (_, { getState, dispatch, rejectWithValue }) => {
        const state = getState() as RootState;
        const { items, total, tax } = state.cart;

        if (items.length === 0) {
            return rejectWithValue('Cart is empty.');
        }

        const salePayload: SalePayload = {
            total_amount: total,
            tax_amount: tax,
            items: items.map(item => ({
                product: item.id,
                quantity: item.quantity,
                unit_price: item.selling_price,
                tax_rate: item.tax_rate,
            })),
        };

        try {
            const response = await apiClient.post('/sales/', salePayload);
            // After a successful sale, clear the cart
            dispatch(clearCart());
            // Return the successful sale data (which includes the new ID)
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass the error payload
            return rejectWithValue(error.response?.data || 'An unknown error occurred.');
        }
    }
);

const salesSlice = createSlice({
    name: 'sales',
    initialState,
    reducers: {
        // Reducer to clear the last sale ID after navigating to the receipt
        clearLastSaleId: (state) => {
            state.lastSaleId = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(finalizeSale.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.lastSaleId = null;
            })
            .addCase(finalizeSale.fulfilled, (state, action: PayloadAction<{ id: number }>) => {
                state.loading = false;
                // Store the ID of the newly created sale
                state.lastSaleId = action.payload.id;
            })
            .addCase(finalizeSale.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearLastSaleId } = salesSlice.actions;
export default salesSlice.reducer;

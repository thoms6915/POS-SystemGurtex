import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import apiClient from '../axios';

// This is a placeholder. In a real app, you'd get this from your API response.
interface User {
    id: number;
    username: string;
    email: string;
    // You can add role here later
}

interface AuthState {
    user: User | null;
    token: string | null;
    loading: boolean;
    error: string | null;
    isAuthenticated: boolean;
}

// Function to get token from localStorage safely
const getToken = (): string | null => {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('token');
    }
    return null;
};

const initialState: AuthState = {
    user: null,
    token: getToken(),
    loading: false,
    error: null,
    isAuthenticated: !!getToken(),
};

export const loginUser = createAsyncThunk(
    'auth/login',
    async (credentials: Record<string, string>, { rejectWithValue }) => {
        try {
            const response = await apiClient.post('/token/', credentials);
            const { access } = response.data;
            if (typeof window !== 'undefined') {
                localStorage.setItem('token', access);
            }
            // In a real app, you would also fetch the user profile here using the token
            return { token: access };
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Login failed');
        }
    }
);

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            if (typeof window !== 'undefined') {
                localStorage.removeItem('token');
            }
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action: PayloadAction<{ token: string }>) => {
                state.loading = false;
                state.token = action.payload.token;
                state.isAuthenticated = true;
                state.error = null;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
                state.isAuthenticated = false;
            });
    },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;

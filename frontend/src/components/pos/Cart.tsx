'use client';

import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { RootState, AppDispatch } from '@/lib/redux/store';
import { removeItem, updateQuantity } from '@/lib/redux/cartSlice';
import { finalizeSale, clearLastSaleId } from '@/lib/redux/salesSlice';
import {
    Box,
    Typography,
    List,
    ListItem,
    ListItemText,
    IconButton,
    Button,
    Divider,
    Paper,
    CircularProgress,
    Alert
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';

export default function Cart() {
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();
    const cart = useSelector((state: RootState) => state.cart);
    const { loading, error, lastSaleId } = useSelector((state: RootState) => state.sales);

    useEffect(() => {
        if (lastSaleId) {
            router.push(`/receipt/${lastSaleId}`);
            dispatch(clearLastSaleId());
        }
    }, [lastSaleId, router, dispatch]);

    const handleUpdateQuantity = (productId: number, quantity: number) => {
        dispatch(updateQuantity({ productId, quantity }));
    };

    const handleRemoveItem = (productId: number) => {
        dispatch(removeItem(productId));
    };

    const handleFinalizeSale = () => {
        dispatch(finalizeSale());
    };

    return (
        <Paper elevation={3} sx={{ display: 'flex', flexDirection: 'column', height: '100%', p: 2 }}>
            <Typography variant="h6" gutterBottom>
                Current Sale
            </Typography>
            <Divider />
            <List sx={{ flexGrow: 1, overflow: 'auto', my: 1 }}>
                {cart.items.length === 0 && (
                    <ListItem>
                        <ListItemText primary="Cart is empty" sx={{ textAlign: 'center', color: 'text.secondary' }} />
                    </ListItem>
                )}
                {cart.items.map((item) => (
                    <ListItem
                        key={item.id}
                        divider
                        secondaryAction={
                            <IconButton edge="end" aria-label="delete" onClick={() => handleRemoveItem(item.id)}>
                                <DeleteIcon />
                            </IconButton>
                        }
                    >
                        <ListItemText
                            primary={item.name}
                            secondary={`$${parseFloat(item.selling_price).toFixed(2)}`}
                        />
                        <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
                            <IconButton size="small" onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1}>
                                <RemoveCircleOutlineIcon />
                            </IconButton>
                            <Typography sx={{ mx: 1, fontWeight: 'bold' }}>{item.quantity}</Typography>
                            <IconButton size="small" onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}>
                                <AddCircleOutlineIcon />
                            </IconButton>
                        </Box>
                        <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                            ${(parseFloat(item.selling_price) * item.quantity).toFixed(2)}
                        </Typography>
                    </ListItem>
                ))}
            </List>
            <Divider />
            <Box sx={{ mt: 'auto', pt: 2 }}>
                {error && <Alert severity="error" sx={{ mb: 2 }}>{JSON.stringify(error)}</Alert>}
                <Typography variant="h6">Subtotal: ${cart.subtotal.toFixed(2)}</Typography>
                <Typography variant="body1" color="text.secondary">Tax: ${cart.tax.toFixed(2)}</Typography>
                <Typography variant="h5" sx={{ mt: 1, fontWeight: 'bold' }}>Total: ${cart.total.toFixed(2)}</Typography>
                <Button
                    variant="contained"
                    color="primary"
                    fullWidth
                    sx={{ mt: 2 }}
                    disabled={cart.items.length === 0 || loading}
                    onClick={handleFinalizeSale}
                >
                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Finalize Sale'}
                </Button>
            </Box>
        </Paper>
    );
}

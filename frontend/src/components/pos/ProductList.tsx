'use client';

import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import apiClient from '@/lib/axios';
import { Product } from '@/types';
import { addItem } from '@/lib/redux/cartSlice';
import { AppDispatch } from '@/lib/redux/store';
import {
    Grid,
    Card,
    CardContent,
    Typography,
    CardActions,
    Button,
    Box,
    CircularProgress,
    Alert,
    CardMedia,
} from '@mui/material';

interface ProductListProps {
    searchTerm: string;
}

export default function ProductList({ searchTerm }: ProductListProps) {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const dispatch = useDispatch<AppDispatch>();

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);
                // Using the full path since apiClient is configured with /api
                const response = await apiClient.get('/inventory/products/');
                setProducts(response.data);
            } catch (err) {
                setError('Failed to fetch products. Please ensure the backend server is running.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const handleAddToCart = (product: Product) => {
        dispatch(addItem(product));
    };

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}><CircularProgress /></Box>;
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    return (
        <Grid container spacing={2}>
            {filteredProducts.map((product) => (
                <Grid item key={product.id} xs={12} sm={6} md={4} lg={3}>
                    <Card sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                        <CardMedia
                            component="img"
                            height="140"
                            image={`https://via.placeholder.com/150?text=${product.name}`} // Placeholder image
                            alt={product.name}
                        />
                        <CardContent sx={{ flexGrow: 1 }}>
                            <Typography gutterBottom variant="h6" component="div">
                                {product.name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                SKU: {product.sku}
                            </Typography>
                            <Typography variant="h5" component="p" sx={{ mt: 1 }}>
                                ${product.selling_price}
                            </Typography>
                        </CardContent>
                        <CardActions>
                            <Button fullWidth variant="outlined" size="small" onClick={() => handleAddToCart(product)}>
                                Add to Cart
                            </Button>
                        </CardActions>
                    </Card>
                </Grid>
            ))}
        </Grid>
    );
}

'use client';

import { useState } from 'react';
import withAuth from '@/components/withAuth';
import { Container, Grid, Paper, Typography, Box } from '@mui/material';
import ProductList from '@/components/pos/ProductList';
import ProductSearch from '@/components/pos/ProductSearch';
import Cart from '@/components/pos/Cart';

function PosPage() {
    const [searchTerm, setSearchTerm] = useState('');

    return (
        <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom align="center">
                Point of Sale
            </Typography>
            <Grid container spacing={3}>
                {/* Product List and Search */}
                <Grid item xs={12} md={8}>
                    <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: '80vh' }}>
                        <Typography variant="h6" gutterBottom>
                            Products
                        </Typography>
                        <ProductSearch onSearchChange={setSearchTerm} />
                        <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
                           <ProductList searchTerm={searchTerm} />
                        </Box>
                    </Paper>
                </Grid>
                {/* Cart */}
                <Grid item xs={12} md={4}>
                    {/* The Cart component needs to be wrapped in a Paper or Box to have a consistent height */}
                    <Box sx={{ height: '80vh' }}>
                         <Cart />
                    </Box>
                </Grid>
            </Grid>
        </Container>
    );
}

export default withAuth(PosPage);

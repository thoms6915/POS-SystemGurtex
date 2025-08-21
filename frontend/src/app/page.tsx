'use client';

import { useEffect, useState } from 'react';
import withAuth from '@/components/withAuth';
import apiClient from '@/lib/axios';
import {
    Container,
    Grid,
    Paper,
    Typography,
    Box,
    CircularProgress,
    Alert,
    List,
    ListItem,
    ListItemText,
    Card,
    CardContent,
    Avatar,
    ListItemAvatar,
    ListItemIcon,
    Divider
} from '@mui/material';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import ReceiptIcon from '@mui/icons-material/Receipt';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WarningIcon from '@mui/icons-material/Warning';
import { Product } from '@/types'; // Import Product type

interface DashboardData {
    todays_revenue: number;
    transactions_today: number;
    top_selling_products: { product__name: string; product__sku: string; total_quantity_sold: number }[];
    low_stock_items: Product[];
}

const StatCard = ({ title, value, icon }: { title: string; value: string | number; icon: React.ReactElement }) => (
    <Card sx={{ display: 'flex', alignItems: 'center', p: 2 }}>
        <ListItemIcon sx={{ mr: 1, fontSize: 40 }}>{icon}</ListItemIcon>
        <Box>
            <Typography color="text.secondary" gutterBottom>{title}</Typography>
            <Typography variant="h5" component="div">{value}</Typography>
        </Box>
    </Card>
);

function DashboardPage() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const response = await apiClient.get('/dashboard/');
                setData(response.data);
            } catch (err) {
                setError('Failed to load dashboard data.');
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', my: 5 }}><CircularProgress /></Box>;
    if (error) return <Alert severity="error">{error}</Alert>;

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>Dashboard</Typography>
            <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Today's Revenue" value={`$${data?.todays_revenue.toFixed(2)}`} icon={<MonetizationOnIcon color="success" />} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Transactions Today" value={data?.transactions_today ?? 0} icon={<ReceiptIcon color="info" />} />
                </Grid>
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2, height: '100%' }}>
                        <Typography variant="h6" gutterBottom>Top Selling Products (Today)</Typography>
                        <List>
                            {data?.top_selling_products.length === 0 ? (
                                <ListItem><ListItemText primary="No sales today." /></ListItem>
                            ) : data?.top_selling_products.map((item, index) => (
                                <ListItem key={index} divider>
                                    <ListItemAvatar><Avatar>{index + 1}</Avatar></ListItemAvatar>
                                    <ListItemText primary={item.product__name} secondary={`SKU: ${item.product__sku}`} />
                                    <Typography variant="body1">{item.total_quantity_sold} sold</Typography>
                                </ListItem>
                            ))}
                        </List>
                    </Paper>
                </Grid>
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 2, height: '100%' }}>
                        <Typography variant="h6" gutterBottom>Low Stock Items</Typography>
                        <List>
                            {data?.low_stock_items.length === 0 ? (
                                 <ListItem><ListItemText primary="No items with low stock." /></ListItem>
                            ) : data?.low_stock_items.map((item) => (
                                <ListItem key={item.id} divider>
                                    <ListItemIcon><WarningIcon color="warning" /></ListItemIcon>
                                    <ListItemText primary={item.name} secondary={`SKU: ${item.sku}`} />
                                    <Typography variant="body1" color="error">{item.stock.quantity} left</Typography>
                                </ListItem>
                            ))}
                        </List>
                    </Paper>
                </Grid>
            </Grid>
        </Container>
    );
}

export default withAuth(DashboardPage);

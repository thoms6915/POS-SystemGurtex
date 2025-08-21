'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import apiClient from '@/lib/axios';
import { Sale, StoreConfiguration } from '@/types';
import {
    Container,
    Paper,
    Typography,
    Box,
    CircularProgress,
    Alert,
    Button,
    Divider,
    List,
    ListItem,
    ListItemText,
    TextField,
    Grid,
} from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import EmailIcon from '@mui/icons-material/Email';

export default function ReceiptPage() {
    const params = useParams();
    const saleId = params.saleId;
    const [sale, setSale] = useState<Sale | null>(null);
    const [config, setConfig] = useState<StoreConfiguration | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [email, setEmail] = useState('');
    const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

    useEffect(() => {
        if (!saleId) return;

        const fetchData = async () => {
            try {
                setLoading(true);
                const [saleResponse, configResponse] = await Promise.all([
                    apiClient.get(`/sales/${saleId}/`),
                    apiClient.get('/config/'),
                ]);
                setSale(saleResponse.data);
                setConfig(configResponse.data);
            } catch (err) {
                setError('Failed to fetch receipt details.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [saleId]);

    const handlePrint = () => window.print();

    const handleSendEmail = async () => {
        if (!email || !saleId) return;
        setEmailStatus('sending');
        try {
            // This endpoint needs to be created on the backend
            await apiClient.post(`/sales/${saleId}/send_receipt/`, { email });
            setEmailStatus('sent');
        } catch (err) {
            setEmailStatus('error');
        }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', my: 5 }}><CircularProgress /></Box>;
    if (error) return <Alert severity="error">{error}</Alert>;
    if (!sale || !config) return <Alert severity="info">No data found for this receipt.</Alert>;

    return (
        <Container maxWidth="sm" sx={{ my: 4 }}>
            <Paper sx={{ p: 3, '@media print': { boxShadow: 'none', border: 'none' } }}>
                <Box sx={{ textAlign: 'center', mb: 2 }}>
                    {config.logo && <img src={config.logo} alt="Store Logo" style={{ maxWidth: '150px', maxHeight: '100px' }} />}
                    <Typography variant="h4" component="h1">{config.store_name}</Typography>
                    <Typography variant="body1">{config.address}</Typography>
                    <Typography variant="body2">{config.phone_number} | {config.website}</Typography>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Grid container justifyContent="space-between">
                    <Grid item>
                        <Typography variant="body2">Receipt #: {sale.id}</Typography>
                    </Grid>
                    <Grid item>
                        <Typography variant="body2">Date: {new Date(sale.timestamp).toLocaleString()}</Typography>
                    </Grid>
                </Grid>
                <Typography variant="body2" sx={{ mb: 2 }}>Cashier: {sale.cashier}</Typography>
                <Divider sx={{ my: 2 }} />
                <List disablePadding>
                    {sale.items.map((item) => (
                        <ListItem key={item.product.id} sx={{ py: 1, px: 0 }}>
                            <ListItemText primary={`${item.product.name} (x${item.quantity})`} secondary={`SKU: ${item.product.sku}`} />
                            <Typography variant="body1">${(parseFloat(item.unit_price) * item.quantity).toFixed(2)}</Typography>
                        </ListItem>
                    ))}
                </List>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="h6">Subtotal: ${parseFloat(sale.total_amount) - parseFloat(sale.tax_amount)}</Typography>
                    <Typography variant="h6">Tax: ${sale.tax_amount}</Typography>
                    <Typography variant="h5" sx={{ fontWeight: 'bold' }}>Total: ${sale.total_amount}</Typography>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Typography variant="body2" align="center">Thank you for your business!</Typography>
            </Paper>
            <Box sx={{ mt: 3, textAlign: 'center', '@media print': { display: 'none' } }}>
                <Button variant="contained" startIcon={<PrintIcon />} onClick={handlePrint} sx={{ mr: 2 }}>
                    Print Receipt
                </Button>
                <TextField
                    label="Customer Email"
                    variant="outlined"
                    size="small"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    sx={{ mr: 1, width: '250px' }}
                />
                <Button
                    variant="outlined"
                    startIcon={<EmailIcon />}
                    onClick={handleSendEmail}
                    disabled={emailStatus === 'sending' || !email}
                >
                    {emailStatus === 'sending' ? 'Sending...' : 'Email Receipt'}
                </Button>
                {emailStatus === 'sent' && <Alert severity="success" sx={{ mt: 2 }}>Email sent successfully!</Alert>}
                {emailStatus === 'error' && <Alert severity="error" sx={{ mt: 2 }}>Failed to send email.</Alert>}
            </Box>
        </Container>
    );
}

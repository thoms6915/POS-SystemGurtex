'use client';

import { useState } from 'react';
import withAuth from '@/components/withAuth';
import apiClient from '@/lib/axios';
import {
    Container,
    Paper,
    Typography,
    Box,
    CircularProgress,
    Alert,
    Button,
    Grid,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow
} from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

type ReportType = 'monthly' | 'yearly';

function ReportsPage() {
    const [reportType, setReportType] = useState<ReportType>('monthly');
    const [year, setYear] = useState(new Date().getFullYear());
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [reportData, setReportData] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerateReport = async () => {
        setLoading(true);
        setError(null);
        setReportData(null);

        const endpoint = reportType === 'monthly' ? '/reports/monthly/' : '/reports/yearly/';
        const params = reportType === 'monthly' ? { year, month } : { year };

        try {
            const response = await apiClient.get(endpoint, { params });
            setReportData(response.data);
        } catch (err) {
            setError('Failed to generate report.');
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadCsv = async () => {
        const endpoint = reportType === 'monthly' ? '/reports/monthly/' : '/reports/yearly/';
        const params = reportType === 'monthly' ? { year, month, format: 'csv' } : { year, format: 'csv' };

        try {
            const response = await apiClient.get(endpoint, { params, responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            const filename = reportType === 'monthly' ? `monthly_report_${year}_${month}.csv` : `yearly_report_${year}.csv`;
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            setError('Failed to download CSV.');
        }
    };

    const years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i);
    const months = Array.from({ length: 12 }, (_, i) => i + 1);

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>Financial Reports</Typography>
            <Paper sx={{ p: 2 }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={3}>
                        <FormControl fullWidth>
                            <InputLabel>Report Type</InputLabel>
                            <Select value={reportType} label="Report Type" onChange={(e) => setReportType(e.target.value as ReportType)}>
                                <MenuItem value="monthly">Monthly</MenuItem>
                                <MenuItem value="yearly">Yearly</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={3}>
                        <FormControl fullWidth>
                            <InputLabel>Year</InputLabel>
                            <Select value={year} label="Year" onChange={(e) => setYear(e.target.value as number)}>
                                {years.map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
                            </Select>
                        </FormControl>
                    </Grid>
                    {reportType === 'monthly' && (
                        <Grid item xs={12} sm={3}>
                            <FormControl fullWidth>
                                <InputLabel>Month</InputLabel>
                                <Select value={month} label="Month" onChange={(e) => setMonth(e.target.value as number)}>
                                    {months.map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
                                </Select>
                            </FormControl>
                        </Grid>
                    )}
                    <Grid item xs={12} sm={3}>
                        <Button variant="contained" onClick={handleGenerateReport} disabled={loading} fullWidth>
                            {loading ? <CircularProgress size={24} /> : 'Generate Report'}
                        </Button>
                    </Grid>
                </Grid>
            </Paper>

            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}

            {reportData && (
                <Paper sx={{ p: 2, mt: 3 }}>
                    <Button variant="outlined" onClick={handleDownloadCsv}>Download CSV</Button>
                    {reportType === 'monthly' && (
                        <Box>
                            <Typography variant="h6">Monthly Summary</Typography>
                            <Typography>Total Revenue: ${reportData.total_revenue.toFixed(2)}</Typography>
                            <Typography>Total Profit: ${reportData.total_profit.toFixed(2)}</Typography>
                            <Typography>Total Tax: ${reportData.total_tax_collected.toFixed(2)}</Typography>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={reportData.daily_summary}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="day" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="daily_revenue" fill="#8884d8" name="Daily Revenue" />
                                </BarChart>
                            </ResponsiveContainer>
                        </Box>
                    )}
                    {reportType === 'yearly' && (
                         <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Month</TableCell>
                                        <TableCell align="right">Revenue</TableCell>
                                        <TableCell align="right">Profit</TableCell>
                                        <TableCell align="right">Tax</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {reportData.map((row: any) => (
                                        <TableRow key={row.month}>
                                            <TableCell>{row.month}</TableCell>
                                            <TableCell align="right">${row.revenue.toFixed(2)}</TableCell>
                                            <TableCell align="right">${row.profit.toFixed(2)}</TableCell>
                                            <TableCell align="right">${row.tax.toFixed(2)}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </Paper>
            )}
        </Container>
    );
}

export default withAuth(ReportsPage);

'use client';

import { TextField, Box } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import InputAdornment from '@mui/material/InputAdornment';

interface ProductSearchProps {
    onSearchChange: (searchTerm: string) => void;
}

export default function ProductSearch({ onSearchChange }: ProductSearchProps) {
    return (
        <Box sx={{ mb: 2 }}>
            <TextField
                fullWidth
                label="Search Products by Name or SKU"
                variant="outlined"
                onChange={(e) => onSearchChange(e.target.value)}
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                            <SearchIcon />
                        </InputAdornment>
                    ),
                }}
            />
        </Box>
    );
}

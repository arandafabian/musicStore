import { createSlice } from '@reduxjs/toolkit';

// Estado inicial
const initialState = {
  selectedCategory: '',
  selectedBrand: '',
  minPrice: '',
  maxPrice: '',
  searchTerm: '',
  sortBy: 'nombre',
  sortOrder: 'asc',
};

// Slice de filtros
const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
    setBrand: (state, action) => {
      state.selectedBrand = action.payload;
    },
    setMinPrice: (state, action) => {
      state.minPrice = action.payload;
    },
    setMaxPrice: (state, action) => {
      state.maxPrice = action.payload;
    },
    setSearchTerm: (state, action) => {
      state.searchTerm = action.payload;
    },
    setSortBy: (state, action) => {
      state.sortBy = action.payload;
    },
    setSortOrder: (state, action) => {
      state.sortOrder = action.payload;
    },
    clearFilters: (state) => {
      state.selectedCategory = '';
      state.selectedBrand = '';
      state.minPrice = '';
      state.maxPrice = '';
      state.searchTerm = '';
    },
    clearAllFilters: () => initialState,
  },
});

export const {
  setCategory,
  setBrand,
  setMinPrice,
  setMaxPrice,
  setSearchTerm,
  setSortBy,
  setSortOrder,
  clearFilters,
  clearAllFilters,
} = filtersSlice.actions;

export default filtersSlice.reducer;

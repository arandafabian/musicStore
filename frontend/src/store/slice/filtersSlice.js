import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { categoriaService, marcaService } from '../../services';

// Thunks asíncronos para cargar categorías y marcas
export const fetchCategorias = createAsyncThunk(
  'filters/fetchCategorias',
  async () => {
    const response = await categoriaService.getAll();
    return response?.content || response || [];
  }
);

export const fetchMarcas = createAsyncThunk(
  'filters/fetchMarcas',
  async () => {
    const response = await marcaService.getAll();
    return response?.content || response || [];
  }
);

// Estado inicial
const initialState = {
  // Listas de opciones disponibles
  categorias: [],
  marcas: [],
  loading: false,
  error: null,
  
  // Filtros seleccionados
  selectedCategory: '',
  selectedBrand: '',
  searchTerm: '',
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
    setSearchTerm: (state, action) => {
      state.searchTerm = action.payload;
    },
    clearFilters: (state) => {
      state.selectedCategory = '';
      state.selectedBrand = '';
      state.searchTerm = '';
    },
  },
  extraReducers: (builder) => {
    builder
      // Categorías
      .addCase(fetchCategorias.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategorias.fulfilled, (state, action) => {
        state.loading = false;
        state.categorias = action.payload;
      })
      .addCase(fetchCategorias.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Marcas
      .addCase(fetchMarcas.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMarcas.fulfilled, (state, action) => {
        state.loading = false;
        state.marcas = action.payload;
      })
      .addCase(fetchMarcas.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const {
  setCategory,
  setBrand,
  setSearchTerm,
  clearFilters,
} = filtersSlice.actions;

export default filtersSlice.reducer;

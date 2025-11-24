import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { productoService, categoriaService, marcaService } from '../../services';

// Estado inicial
const initialState = {
  products: [],
  categories: [],
  brands: [],
  loading: false,
  error: null,
  lastFetch: null,
};

// Thunks asíncronos
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const filtros = {};
      
      if (filters.categoria) {
        filtros.categoria = parseInt(filters.categoria);
      }
      if (filters.marca) {
        filtros.marca = parseInt(filters.marca);
      }
      if (filters.min) {
        filtros.min = parseFloat(filters.min);
      }
      if (filters.max) {
        filtros.max = parseFloat(filters.max);
      }
      if (filters.nombre) {
        filtros.nombre = filters.nombre;
      }
      
      const productosData = await productoService.getAll(filtros);
      return productosData?.content || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'products/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const data = await categoriaService.getAll();
      return categoriasData?.content || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchBrands = createAsyncThunk(
  'products/fetchBrands',
  async (_, { rejectWithValue }) => {
    try {
      const data = await marcaService.getAll();
      return marcasData?.content || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchInitialData = createAsyncThunk(
  'products/fetchInitialData',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const [categoriasData, marcasData, productosData] = await Promise.all([
        categoriaService.getAll(),
        marcaService.getAll(),
        productoService.getAll(),
      ]);
      
      return {
        categories: categoriasData?.content || [],
        brands: marcasData?.content || [],
        products: productosData?.content || [],
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Slice de productos
const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearProducts: (state) => {
      state.products = [];
    },
  },
  extraReducers: (builder) => {
    // Fetch Products
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload;
        state.error = null;
        state.lastFetch = Date.now();
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Fetch Categories
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
        state.error = null;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Fetch Brands
    builder
      .addCase(fetchBrands.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBrands.fulfilled, (state, action) => {
        state.loading = false;
        state.brands = action.payload;
        state.error = null;
      })
      .addCase(fetchBrands.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Fetch Initial Data
    builder
      .addCase(fetchInitialData.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchInitialData.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload.categories;
        state.brands = action.payload.brands;
        state.products = action.payload.products;
        state.error = null;
        state.lastFetch = Date.now();
      })
      .addCase(fetchInitialData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearProducts } = productsSlice.actions;
export default productsSlice.reducer;

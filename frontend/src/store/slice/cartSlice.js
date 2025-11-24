import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { carritoService } from '../../services';

// Estado inicial
const initialState = {
  items: [],
  itemCount: 0,
  total: 0,
  loading: false,
  error: null,
  isOpen: false,
};

// Thunks asíncronos
export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      const carritoData = await carritoService.get();
      const items = Array.isArray(carritoData) 
        ? carritoData 
        : (carritoData?.items || []);
      
      const itemCount = items.reduce((sum, item) => sum + (item.cantidad || 0), 0);
      const total = items.reduce((sum, item) => sum + parseFloat(item.subtotal || 0), 0);
      
      return { items, itemCount, total };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, quantity }, { dispatch, rejectWithValue }) => {
    try {
      await carritoService.addItem(productId, quantity);
      await dispatch(fetchCart());
      return { productId, quantity };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateCartItemQuantity = createAsyncThunk(
  'cart/updateQuantity',
  async ({ productId, newQuantity }, { dispatch, rejectWithValue }) => {
    try {
      // Si la cantidad es 0, eliminamos el producto
      if (newQuantity <= 0) {
        await carritoService.removeItem(productId);
      } else {
        // Primero eliminamos y luego agregamos con la nueva cantidad
        await carritoService.removeItem(productId);
        await carritoService.addItem(productId, newQuantity);
      }
      
      await dispatch(fetchCart());
      return { productId, newQuantity };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async (productId, { dispatch, rejectWithValue }) => {
    try {
      await carritoService.removeItem(productId);
      await dispatch(fetchCart());
      return productId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const clearCart = createAsyncThunk(
  'cart/clearCart',
  async (_, { getState, dispatch, rejectWithValue }) => {
    try {
      const { items } = getState().cart;
      
      // Eliminar todos los items
      await Promise.all(
        items.map(item => carritoService.removeItem(item.idProducto))
      );
      
      await dispatch(fetchCart());
      return null;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Slice del carrito
const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    openCart: (state) => {
      state.isOpen = true;
    },
    closeCart: (state) => {
      state.isOpen = false;
    },
    toggleCart: (state) => {
      state.isOpen = !state.isOpen;
    },
    clearError: (state) => {
      state.error = null;
    },
    resetCart: (state) => {
      state.items = [];
      state.itemCount = 0;
      state.total = 0;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch Cart
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.itemCount = action.payload.itemCount;
        state.total = action.payload.total;
        state.error = null;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.items = [];
        state.itemCount = 0;
        state.total = 0;
      });

    // Add to Cart
    builder
      .addCase(addToCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(addToCart.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Update Quantity
    builder
      .addCase(updateCartItemQuantity.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateCartItemQuantity.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(updateCartItemQuantity.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Remove from Cart
    builder
      .addCase(removeFromCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(removeFromCart.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(removeFromCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Clear Cart
    builder
      .addCase(clearCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(clearCart.fulfilled, (state) => {
        state.loading = false;
        state.items = [];
        state.itemCount = 0;
        state.total = 0;
        state.error = null;
      })
      .addCase(clearCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { openCart, closeCart, toggleCart, clearError, resetCart } = cartSlice.actions;
export default cartSlice.reducer;
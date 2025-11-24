import {configureStore} from '@reduxjs/toolkit'
import authReducer from './slice/authSlice';
import cartReducer from './slice/cartSlice';
import productsReducer from './slice/productsSlice';
import filtersReducer from './slice/filtersSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer, 
        cart: cartReducer,
        products: productsReducer,
        filters: filtersReducer,}
})
import {configureStore} from '@reduxjs/toolkit'
import authReducer from './slice/authSlice';
import cartReducer from './slice/cartSlice';
import filtersReducer from './slice/filtersSlice';
import uiReducer from './slice/uiSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer, 
        cart: cartReducer,
        filters: filtersReducer,
        ui: uiReducer,
    }
})
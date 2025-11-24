import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isPreviewMode: false, // Modo vista previa para admins
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    togglePreviewMode: (state) => {
      state.isPreviewMode = !state.isPreviewMode;
    },
    setPreviewMode: (state, action) => {
      state.isPreviewMode = action.payload;
    },
  },
});

export const { togglePreviewMode, setPreviewMode } = uiSlice.actions;
export default uiSlice.reducer;

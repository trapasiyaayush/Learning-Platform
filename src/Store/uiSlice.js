// src/store/uiSlice.js
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  headerTitle: null,
  headerSubtitle: null,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setHeaderTitle(state, action) {
      // payload: { title: string, subtitle?: string }
      state.headerTitle = action.payload?.title ?? null;
      state.headerSubtitle = action.payload?.subtitle ?? null;
    },
    clearHeaderTitle(state) {
      state.headerTitle = null;
      state.headerSubtitle = null;
    },
  },
});

export const { setHeaderTitle, clearHeaderTitle } = uiSlice.actions;
export default uiSlice.reducer;

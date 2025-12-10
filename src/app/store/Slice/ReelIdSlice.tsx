// slices/ReelIdSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface SelectedReelIdState {
  id: string | null;
  share_count: string;
}

const initialState: SelectedReelIdState = {
  id: null,
  share_count: "0",
};

const ReelIdSlice = createSlice({
  name: "ReelId",
  initialState,
  reducers: {
    setReelId: (state, action: PayloadAction<{ id: string; share_count: number }>) => {
      state.id = action.payload.id;
      state.share_count = String(action.payload.share_count);
    },
    clearReelId: (state) => {
      state.id = null;
      state.share_count = "0";
    },
    incrementShareCount: (state) => {
      const currentCount = parseInt(state.share_count || "0", 10);
      state.share_count = String(currentCount + 1);
    },
    setShareCount: (state, action: PayloadAction<number>) => {
      state.share_count = String(action.payload);
    },
  },
});

export const {
  setReelId,
  clearReelId,
  incrementShareCount,
  setShareCount,
} = ReelIdSlice.actions;

export default ReelIdSlice.reducer;

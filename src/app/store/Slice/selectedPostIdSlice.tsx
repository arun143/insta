// slices/ReelIdSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface SelectedPostIdState {
  id: string | null;
}

const initialState: SelectedPostIdState = {
  id: null,
};

const SelectedPostIdSlice = createSlice({
  name: "SelectedPostId",
  initialState,
  reducers: {
    setSelectedPostId: (state, action: PayloadAction<string>) => {
      state.id = action.payload;
    },
    clearSelectedReelId: (state) => {
      state.id = null;
    },
  },
});

export const { setSelectedPostId, clearSelectedReelId } = SelectedPostIdSlice.actions;
export default SelectedPostIdSlice.reducer;

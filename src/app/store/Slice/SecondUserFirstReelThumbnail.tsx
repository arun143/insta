import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ReelState {
  firstReelThumbnail: string | null;
}

const initialState: ReelState = {
  firstReelThumbnail: null, // Store first post image
};

const secondUserReelThumbnailSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    setFirstReelThumbnail: (state, action: PayloadAction<string>) => {
      state.firstReelThumbnail = action.payload;
    },
  },
});

export const { setFirstReelThumbnail } = secondUserReelThumbnailSlice.actions;
export default secondUserReelThumbnailSlice.reducer;

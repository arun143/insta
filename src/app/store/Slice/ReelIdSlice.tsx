// slices/ReelIdSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface SelectedReelIdState {
  id: string | null;
  share_count: string;
  username?: string;
  profile_pic?: string;
  user_id?: string;
  currentMenu: "more" | "share" | null; // ✅ added to manage views
}

const initialState: SelectedReelIdState = {
  id: null,
  share_count: "0",
  username: undefined,
  profile_pic: undefined,
  user_id: undefined,
  currentMenu: null, // ✅ default to no menu
};

const ReelIdSlice = createSlice({
  name: "ReelId",
  initialState,
  reducers: {
    setReelId: (
      state,
      action: PayloadAction<{
        id: string;
        share_count?: number;
        username?: string;
        profile_pic?: string;
        user_id?: string;
      }>
    ) => {
      state.id = action.payload.id;
      state.share_count = String(action.payload.share_count);
      state.username = action.payload.username;
      state.profile_pic = action.payload.profile_pic;
      state.user_id = action.payload.user_id;
    },

    // ✅ New action to switch menus
    setMenuType: (state, action: PayloadAction<"more" | "share" | null>) => {
      state.currentMenu = action.payload;
    },

    clearReelId: (state) => {
      state.id = null;
      state.share_count = "0";
      state.username = undefined;
      state.profile_pic = undefined;
      state.user_id = undefined;
      state.currentMenu = null;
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
  setMenuType,
  clearReelId,
  incrementShareCount,
  setShareCount,
} = ReelIdSlice.actions;

export default ReelIdSlice.reducer;
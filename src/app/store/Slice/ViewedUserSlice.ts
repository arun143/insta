import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ViewedUserState {
  // Using string | number to handle both API types and URL params
  viewedUserId: string | number | null; 
  isOwnProfile: boolean;
}

const initialState: ViewedUserState = {
  viewedUserId: null,
  isOwnProfile: true,
};

const viewedUserSlice = createSlice({
  name: 'viewedUser',
  initialState,
  reducers: {
    /**
     * Sets the user ID currently being viewed.
     * If the payload is null or matches the logged-in user, isOwnProfile becomes true.
     */
    setViewedUserId: (state, action: PayloadAction<string | number | null>) => {
      state.viewedUserId = action.payload;
      // If no ID is provided, we assume we are looking at our own profile
      state.isOwnProfile = action.payload === null;
    },

    /**
     * Explicitly set both values (useful for complex overrides)
     */
    setViewedUser: (state, action: PayloadAction<{ userId: string | number | null; isOwnProfile: boolean }>) => {
      state.viewedUserId = action.payload.userId;
      state.isOwnProfile = action.payload.isOwnProfile;
    },

    /**
     * Resets to the logged-in user's view
     */
    clearViewedUserId: (state) => {
      state.viewedUserId = null;
      state.isOwnProfile = true;
    },
  },
});

export const { setViewedUserId, setViewedUser, clearViewedUserId } = viewedUserSlice.actions;
export default viewedUserSlice.reducer;
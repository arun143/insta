import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface FollowStatsState {
  followingCount: number;
}

const initialState: FollowStatsState = {
  followingCount: 0,
};

const followStatsSlice = createSlice({
  name: "followStats",
  initialState,
  reducers: {
    setFollowingCount: (state, action: PayloadAction<number>) => {
      state.followingCount = action.payload;
    },
    incrementFollowing: (state) => {
      state.followingCount += 1;
    },
    decrementFollowing: (state) => {
      if (state.followingCount > 0) state.followingCount -= 1;
    },
  },
});

export const { setFollowingCount, incrementFollowing } = followStatsSlice.actions;
export default followStatsSlice.reducer;

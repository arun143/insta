// slices/ReelIdSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface selectedUserIdState {
  id: string | null;
}

const initialState: selectedUserIdState = {
  id: null,
};

const UserIdSlice = createSlice({
  name: "UserId",
  initialState,
  reducers: {
    setUserId: (state, action: PayloadAction<{ id: string }>) => {
      state.id = action.payload.id;
    }
  },
});

export const {
  setUserId
} = UserIdSlice.actions;

export default UserIdSlice.reducer;



import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  firstUser: null,
};

const firstUserSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setFirstUser(state, action) {
      state.firstUser = action.payload;
    },
  },
});

export const { setFirstUser } = firstUserSlice.actions;
export default firstUserSlice.reducer

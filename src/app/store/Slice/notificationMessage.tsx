import { createSlice } from "@reduxjs/toolkit";

const notificationSlice = createSlice({
  name: "notification",
  initialState: {
    unreadNotification: 0,
    unreadMessage: 0,
  },
  reducers: {
    setUnreadNotification: (state, action) => {
      state.unreadNotification = action.payload;
    },
    setUnreadMessage: (state, action) => {
      state.unreadMessage = action.payload;
    },
    resetUnreadNotification: (state) => {
      state.unreadNotification = 0;
    },
    resetUnreadMessage: (state) => {
      state.unreadMessage = 0;
    },
  },
});

export const {
  setUnreadNotification,
  setUnreadMessage,
  resetUnreadNotification,
  resetUnreadMessage,
} = notificationSlice.actions;

export default notificationSlice.reducer;

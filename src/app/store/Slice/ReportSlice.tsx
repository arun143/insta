import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isReportModalOpen: false,
  selectedUserId: null,
  selectedUserName: null,
};

const reportSlice = createSlice({
  name: "report",
  initialState,
  reducers: {
    setReportModalOpen: (state, action) => {
      state.isReportModalOpen = action.payload;
    },
    setSelectedUserId: (state, action) => {
      state.selectedUserId = action.payload;
    },
    setSelectedUserName: (state, action) => {
      state.selectedUserName = action.payload;
    },
    openReportModal: (state, action) => {
      state.isReportModalOpen = true;
      state.selectedUserId = action.payload.userId;
      state.selectedUserName = action.payload.userName;
    },
    closeReportModal: (state) => {
      state.isReportModalOpen = false;
      state.selectedUserId = null;
      state.selectedUserName = null;
    },
  },
});

export const {
  setReportModalOpen,
  setSelectedUserId,
  setSelectedUserName,
  openReportModal,
  closeReportModal,
} = reportSlice.actions;

export default reportSlice.reducer;
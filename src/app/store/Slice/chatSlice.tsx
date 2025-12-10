import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { SelectedUser } from '../../types/SelectedUserType'; // adjust path if needed

interface ChatState {
  selectedUser: SelectedUser | null;
}

const initialState: ChatState = {
  selectedUser: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setSelectedUser(state, action: PayloadAction<SelectedUser>) {
      state.selectedUser = action.payload;
    },
    // ✅ This only updates specific fields, not the whole object
    updateSelectedUser(state, action: PayloadAction<Partial<SelectedUser>>) {
      if (state.selectedUser) {
        state.selectedUser = {
          ...state.selectedUser,
          ...action.payload,
        };
      } else {
        state.selectedUser = action.payload as SelectedUser;
      }
    },
    clearSelectedUser(state) {
      state.selectedUser = null;
    },
  },
});


export const { setSelectedUser, clearSelectedUser,updateSelectedUser } = chatSlice.actions;
export default chatSlice.reducer;



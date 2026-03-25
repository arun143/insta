import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface TagUsersState {
  selectedUsers: string[];
}

const initialState: TagUsersState = {
  selectedUsers: [],
};

const tagUsersSlice = createSlice({
  name: "tagUsers",
  initialState,
  reducers: {
    addUser: (state, action: PayloadAction<string>) => {
      if (!state.selectedUsers.includes(action.payload)) {
        state.selectedUsers.push(action.payload);
      }
    },
    removeUser: (state, action: PayloadAction<string>) => {
      state.selectedUsers = state.selectedUsers.filter(
        (id) => id !== action.payload
      );
    },
    setUsers: (state, action: PayloadAction<string[]>) => {
      state.selectedUsers = action.payload;
    },
    clearUsers: (state) => {
      state.selectedUsers = [];
    },
  },
});

export const { addUser, removeUser, setUsers, clearUsers } =
  tagUsersSlice.actions;

export default tagUsersSlice.reducer;
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { LanguageListRes } from "../../types/Language";

const initialState: LanguageListRes = {
  language: "",
  language_alignment: "",
  message: "",
  results: [],
  success: true,
};

// Create a slice of the state
const LanguageTextListSlice = createSlice({
  name: "LanguageTextList",
  initialState,
  reducers: {
    updateLanguageTextList(state, action: PayloadAction<LanguageListRes>) {
      return action.payload;
    },
  },
});

// Export the reducer and actions
export default LanguageTextListSlice.reducer;
export const { updateLanguageTextList } = LanguageTextListSlice.actions;

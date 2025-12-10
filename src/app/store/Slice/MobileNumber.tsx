import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {sendOTP} from '@/app/types/ContinueWithPhone'

const initialState: sendOTP = {
    mobile:"",
    country_code:""
}

const mobileSlice = createSlice({
    name:"mobile",
    initialState,
    reducers:{
        setUserMobile: (
            state,
            action:PayloadAction<sendOTP>
        ) => {
            state.mobile = action.payload.mobile;
            state.country_code = action.payload.country_code;
        }
    }
})

export const { setUserMobile } = mobileSlice.actions;
export default mobileSlice.reducer;

"use client"
import React from "react"
import useApiPost from "../hooks/postData";
import { useAppDispatch,useAppSelector } from '../hooks/hooks'
import toast from "react-hot-toast";
import { showSuccessToast } from "../components/Toast/SuccessToast";
import { showErrorToast } from "../components/Toast/ErrorToast";

function ReelLike() 
{
    const dispatch = useAppDispatch();
    const ReelId = useAppSelector((state) => state.ReelId.id)
    console.log("Reel Id @3456",ReelId)

    const {data,loading,postData} = useApiPost();

    const handleLikeReel = () => {
        try{
            const response = postData("/like_reel",{reel_id:ReelId})
            showSuccessToast("Reel Liked Successfully" , "Your like has been added.");
        } catch(error) {
            showErrorToast("Error", "Something went wrong.");
        }
    }

    return(
        <>
         <div className="place-items-center">
            <button className="bg-[#000000] bg-opacity-[20%] rounded-full p-2 backdrop-blur-sm" onClick={handleLikeReel}>
                <img src="/assets/reel_heart.png" alt="like" width={10} height={10} className="w-6 h-6"/>
            </button>
            <p className="text-[#FFFFFF] text-sm font-gilroy_md font-medium">20k</p>
        </div>
        </>
    )
}

export default ReelLike;
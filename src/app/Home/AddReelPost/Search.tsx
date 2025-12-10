"use client";
import React, { useEffect, useState } from "react";
import Modal from "../../components/AddPost"; // Import modal component
import Cookies from 'js-cookie'
import {useGetUserProfileDetailsQuery} from '@/app/store/api/GetUserProfileDetails'
import RoundedShimmer from "@/app/components/RoundedShimmer";
import { showModal } from "@/app/store/Slice/modalSlice";
import { useAppDispatch } from "@/app/hooks/hooks";
import TextTranslate from "@/app/utils/TextTranslate";

function Search() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const token = Cookies.get("Snapta_auth_token")
  const {data:user_profile,isLoading} = useGetUserProfileDetailsQuery({token : token || ""})
  const user_profile_details = user_profile?.user_data
  const dispatch = useAppDispatch();
  function open() 
  {
    dispatch(showModal("AddPostModal"))
  }
  

  return (
    <div className="rounded-2xl px-2 py-4 mx-2 sm:mx-0 mt-5 sm:mt-0" style={{ boxShadow: "0px 1.22px 14.55px 0px rgba(0, 0, 0, 0.06)" }}>
      {/* Image and search */}
      <div className="flex gap-3 items-center">
      <div className="rounded-full sm:w-20 sm:h-14 w-10 h-10">
        {isLoading ? (<>
         <div className="w-14 h-14 rounded-full">
          <RoundedShimmer />
         </div>
        </>) : (<>
        <img src={user_profile_details?.profile_pic} className="opacity-100 rounded-full w-14 h-10 sm:w-20 sm:h-14 " alt="User Profile" />
        </>)}
      </div>
        <button className="border border-opacity-10 text-start pl-3 border-borderCustom w-[60%] bg-[#FFFFFF] rounded-lg sm:w-full text-[#A4A4A4] text-sm font-gilroy_regular cursor-pointer py-2.5"
        onClick = {open}>
          <TextTranslate text="What's on your mind?"/>
        </button>

        <button
          className="left-2 py-2 px-2 rounded-lg flex items-center justify-center border border-borderCustom bg-gradient-bg"
          onClick={open}>
          <img src="/assets/gallery1.png" alt="Gallery" className="sm:w-8 h-5 " />
        </button>
        <button
          className="left-2 py-2 px-2 rounded-lg flex items-center justify-center border border-borderCustom bg-gradient-bg"
          onClick={open}>
          <img src="/assets/Video.png" alt="Gallery" className="sm:w-8 h-5" />
        </button>
      </div>

      {/* Modal Component */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}

export default Search;

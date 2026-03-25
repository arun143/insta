"use client";

import React from "react";
import Image from "next/image";
import { hideModal } from "../store/Slice/modalSlice";
import { useAppDispatch,useAppSelector } from "../hooks/hooks";

function PreviewComponent({ url }:{url:string}) {

  const dispatch = useAppDispatch();
  const handleCloseModal = () => {
    dispatch(hideModal("OpenImageFromChat"))
  }
  return (
    <>
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-[92%] backdrop-blur-sm   z-50">
        <button
          onClick={handleCloseModal}
          className="absolute top-0 right-1 text-[#FFFFFF] rounded-full p-2 transition"
        >
          ✕
        </button>
        <div className=" rounded-[10px] shadow-xl w-[50%] h-[80%] relative">
          {/* For the Image open */}
          <div className="w-full h-full rounded-[10px]">
            <img
              src={url}
              className="w-full h-full object-contain rounded-[10px]"
              alt="Image"
              width={50}
              height={50}
            />
          </div>
        </div>
      </div>
    </>
  );
}

export default PreviewComponent;

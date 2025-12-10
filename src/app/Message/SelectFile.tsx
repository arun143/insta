
"use client";
import React, { useRef,useEffect } from "react";
import Image from "next/image";
import FileIcon from "../../../public/assets/FileChat.png";
import PhotoIcon from "../../../public/assets/PhotoChat.png";
import VideoIcon from "../../../public/assets/VideoChat.png";
import { useDispatch } from "react-redux";
import { setFile } from "../store/Slice/FileSelectSlice";
import TextTranslate from "../utils/TextTranslate";

const SelectFile = ({ onClose }: { onClose: () => void }) => {
  const dispatch = useDispatch();

  const handleClick = (accept: string) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) dispatch(setFile(file));
      onClose();
    };
    input.click();
  };

    const popupRef = useRef<HTMLDivElement>(null);

  // Close popup on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  return (
    <div ref={popupRef} className="absolute bottom-10 left-0 z-50 bg-white p-4 w-full rounded shadow-md grid grid-cols-3 gap-2">
        <div className="flex flex-col place-items-center">
            <button onClick={() => handleClick(".pdf,.doc,.docx")} className="bg-gradient-bg border-borderCustom rounded-full p-4 place-items-center justify-center">
                <Image src={FileIcon} alt="file" className="w-6 h-6 rounded-full" />
            </button>
            <TextTranslate text="File"/>
        </div>

        <div className="flex flex-col place-items-center">
            <button onClick={() => handleClick("image/*")} className="bg-gradient-bg border-borderCustom rounded-full p-4 place-items-center justify-center">
                <Image src={PhotoIcon} alt="file" className="w-6 h-6 rounded-full" />
            </button>
            <TextTranslate text="Photo"/>
            
        </div>

        <div className="flex flex-col place-items-center">
            <button onClick={() => handleClick("video/*")} className="bg-gradient-bg border-borderCustom rounded-full p-4 place-items-center justify-center">
                <Image src={VideoIcon} alt="file" className="w-6 h-6 rounded-full" />
            </button>
            <TextTranslate text="Video"/>
        </div>
        </div>
  );
};

export default SelectFile;

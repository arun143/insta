"use client";
import React, { useRef, useState } from "react";
import OpenVideoFromChat from "../store/Slice/modalSlice";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import { hideModal } from "../store/Slice/modalSlice";
import Image from "next/image";

function OpenVideoComponent({ url }:{url:string}) {
  const OpenVideoFromChat = useAppSelector(
    (state) => state.modals.OpenVideoFromChat
  );
  const dispatch = useAppDispatch();

  const handleCloseModal = () => {
    dispatch(hideModal("OpenVideoFromChat"));
  };

  const [isPlaying, setIsPlaying] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const videoRef = useRef(null);
  const handleVideoClick = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
        setShowControls(false); // Hide immediately when playing
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
        setShowControls(true); // Show controls when paused
      }
    }
  };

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
          <div className="w-full h-full rounded-[10px] relative">
            <video
              src={url}
              ref={videoRef}
              className="w-full h-full object-cover rounded-[10px] cursor-pointer"
              width={50}
              autoPlay
              loop
              height={50}
              onClick={handleVideoClick}
            />

            {!isPlaying && showControls && (
              <div className="absolute inset-0 flex justify-center items-center">
                <button
                  onClick={handleVideoClick}
                  className="p-4 bg-black bg-opacity-50 backdrop-blur-md rounded-full"
                >
                  <Image
                    src={isPlaying ? "/assets/Pause.png" : "/assets/play.png"}
                    alt="play_pause"
                    height={20}
                    width={20}
                  />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default OpenVideoComponent;

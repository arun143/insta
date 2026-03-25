"use client";
import React, { useState, useRef, useEffect } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Image from "next/image";
import "./StoryCarousel.css";
import { useGetAllStoryQuery } from "../../store/api/GetStoryByUser";
import { useGetUserProfileDetailsQuery } from "@/app/store/api/GetUserProfileDetails";
import Cookies from "js-cookie";
import useApiPost from "@/app/hooks/postData";
import StoryViewer from "./ViewUserStory";
import AddStory from "./AddMyStory";
import ViewMyStory from "./ViewMyStory";
import toast from "react-hot-toast";
import { HiOutlinePlusSm } from "react-icons/hi";
import AddStoryViewStory from "./AddStoryViewStoryPopup";
import { useAppSelector } from "@/app/hooks/hooks";
import { showModal } from "@/app/store/Slice/modalSlice";
import { useAppDispatch } from "@/app/hooks/hooks";
import AllStoriesHeader from "./AllStoriesHeader";
import TextTranslate from "@/app/utils/TextTranslate";

function StoryCarousel() {
  const token = Cookies.get("Snapta_auth_token");
  const { data: AllUsersStory, refetch } = useGetAllStoryQuery({
    token: token || "",
  });
  const storyData = AllUsersStory?.story || [];

  const { data: UserData } = useGetUserProfileDetailsQuery({
    token: token || "",
  });

  const sliderRef = useRef<Slider | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { data, loading, error, postData } = useApiPost();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [slidesToShow, setSlidesToShow] = useState(6);

  const myStoryData = AllUsersStory?.my_post;
  const isStoryOpen = useAppSelector((state) => state.modals.Story);

  const [formData, setFormData] = useState({
    url: null, 
    type: "",
  });

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileType = file.type.startsWith("video") ? "reel" : "image";

    setFormData({
      url: file as any, 
      type: fileType,
    });

    const uploadData = new FormData();
    uploadData.append("file", file); 
    uploadData.append("type", fileType); 

    try {
      const response = await postData("/add_story", uploadData);
      console.log("Story Added Successfully:", response);
      refetch(); 
    } catch (error) {
      console.error("Error adding story:", error);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between mx-2 sm:mx-0 pt-8 sm:pt-4 pb-1 ">
        <h2 className="font-gilroy_semibold text-[var(--text-primary)] text-lg sm:text-[20px] font-bold">
          <TextTranslate text="Stories" />
        </h2>
      </div>

      <div
        className="relative bg-[var(--bg-primary)] rounded-2xl mx-2 sm:mx-0 w-[94vw] sm:w-full overflow-hidden transition-all duration-300 border border-white/5 dark:border-white/10"
        style={{ 
          boxShadow: "0px 4px 20px 0px rgba(0, 0, 0, 0.08), 0px 0px 10px 0px rgba(255, 255, 255, 0.02)" 
        }}
      >
        <section className="relative p-1">
          <div className="w-full">
            <AllStoriesHeader />
          </div>

          {/* Hidden File Input */}
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*,video/*"
            onChange={handleFileChange}
          />
        </section>
      </div>

      {isStoryOpen && <AddStoryViewStory />}
    </>
  );
}

export default StoryCarousel;
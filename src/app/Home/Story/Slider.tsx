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
// import postData from "../../utils/postData"; // Assuming you have a postData function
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

  console.log("My story length !!!!!", storyData);

  const myStoryData = AllUsersStory?.my_post;
  console.log("MyStory @@@", myStoryData);

  const isStoryOpen = useAppSelector((state) => state.modals.Story);



  const [formData, setFormData] = useState({
    url: null, // Store file object
    type: "",
  });

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Determine file type
    const fileType = file.type.startsWith("video") ? "reel" : "image";

    // Update state with the file object
    setFormData({
      url: file, // Store the actual file object
      type: fileType,
    });

    console.log("Updated FormData State:", { file, type: fileType });

    // Prepare FormData for backend
    const uploadData = new FormData();
    uploadData.append("file", file); // Append actual file
    uploadData.append("type", fileType); // Append file type

    try {
      const response = await postData("/add_story", uploadData);
      console.log("Story Added Successfully:", response);
    } catch (error) {
      console.error("Error adding story:", error);
    }
  };
  return (
    <>
      <h2 className="font-gilroy_regular font-semibold text-lg pt-12 sm:pb-3 px-4">
        <TextTranslate text="Stories"/>
        
      </h2>
      <div
        className="relative rounded-2xl mx-2 sm:mx-0 w-[94vw] sm:w-full"
        style={{ boxShadow: "0px 1.22px 14.55px 0px rgba(0, 0, 0, 0.06)" }}
      >
        <section className="relative">
         

              <AllStoriesHeader />
          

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

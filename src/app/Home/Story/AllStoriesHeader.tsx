"use client";
import React, { useRef, useEffect, useState, useMemo } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Image from "next/image";
import "./StoryCarousel.css";
import { useGetAllStoryQuery } from "@/app/store/api/GetStoryByUser";
import Cookies from "js-cookie";
import { HiOutlinePlusSm } from "react-icons/hi";
import { useAppDispatch, useAppSelector } from "@/app/hooks/hooks";
import { showModal } from "@/app/store/Slice/modalSlice";
import { useGetUserProfileDetailsQuery } from "@/app/store/api/GetUserProfileDetails";
import toast from "react-hot-toast";
import useApiPost from "@/app/hooks/postData";
import StoryViewer from "./ViewUserStory";
import RoundedShimmer from "@/app/components/RoundedShimmer";
import TextTranslate from "@/app/utils/TextTranslate";

function AllStoriesHeader() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [maxScroll, setMaxScroll] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    const updateScrollMetrics = () => {
      if (scrollRef.current) {
        setScrollPosition(scrollRef.current.scrollLeft);
        setMaxScroll(scrollRef.current.scrollWidth);
        setContainerWidth(scrollRef.current.clientWidth);
      }
    };

    updateScrollMetrics();
    window.addEventListener("resize", updateScrollMetrics);
    return () => window.removeEventListener("resize", updateScrollMetrics);
  }, []);

  const handleScroll = () => {
    if (scrollRef.current) {
      setScrollPosition(scrollRef.current.scrollLeft);
    }
  };

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -200, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 200, behavior: "smooth" });
    }
  };

  const token = Cookies.get("Snapta_auth_token");
  const {
    data: AllUsersStory,
    refetch,
    isLoading: storiesLoading,
  } = useGetAllStoryQuery({
    token: token || "",
  });
  const storyData = AllUsersStory?.story || [];
  const myStoryData = AllUsersStory?.my_post;
  const isStoryUploaded = AllUsersStory?.my_post?.length;

  const dispatch = useAppDispatch();
  const openAddStoryViewStoryPopup = () => {
    if (isStoryUploaded) dispatch(showModal("Story"));
    else dispatch(showModal("AddStory"));
  };
  console.log("Loading @#12", storiesLoading);

  const { data: UserData, isLoading } = useGetUserProfileDetailsQuery({
    token: token || "",
  });
  const ProfileData = UserData?.user_data;

  const [userIndex, setUserIndex] = useState(0);
  const [storyIndex, setStoryIndex] = useState(0);

  const openStoryViewer = (uIndex: number, sIndex: number) => {
    setUserIndex(uIndex);
    setStoryIndex(sIndex);
  };

  // useEffect(() => {
  //   const handleResize = () => {
  //     const width = window.innerWidth;
  //     if (width < 640) setSlidesToShow(3);
  //     else if (width < 768) setSlidesToShow(4);
  //     else setSlidesToShow(6); // adjust to your design
  //   };
  //   handleResize(); // Call once initially
  //   window.addEventListener("resize", handleResize);
  //   return () => window.removeEventListener("resize", handleResize);
  // }, []);

  const { data, postData } = useApiPost();
  const handleViewStory = async (storyId: number) => {
    try {
      await postData("/view_story", { story_id: storyId });
    } catch (error: any) {
      toast.error(data?.error);
    }
    refetch();
  };

  function openOtherUserStoryModal() {
    dispatch(showModal("ViewOtherUsersStory"));
  }

  const isViewOtherUserStoryModalVisible = useAppSelector(
    (state) => state.modals.ViewOtherUsersStory
  );

  return (
    <>
      <div className="relative w-full overflow-hidden">
        {/* Left Arrow */}
        {scrollPosition > 0 && (
          <button
            onClick={scrollLeft}
            className="absolute left-2 top-1/2 transform -translate-y-1/2 z-10 bg-white rounded-full shadow p-2"
          >
            <Image
              src="/assets/arrow-left.png"
              alt="Previous"
              width={18}
              height={18}
            />
          </button>
        )}

        {/* Scrollable container */}
        <div
          ref={scrollRef}
          className="flex overflow-x-auto scrollbar-hide scroll-smooth space-x-4 py-4 px-2"
          onScroll={handleScroll}
        >
          {/* Your Story */}
          {/* Add Story */}
          <div className="mx-2 w-[90px] cursor-pointer">
            <div className="flex justify-center items-center w-full">
              <div className="relative w-20 h-20 flex justify-center items-center rounded-full">
                {isStoryUploaded &&
                  myStoryData?.[0]?.story_image &&
                  myStoryData?.[0]?.story_image?.length > 0 && (
                    <svg
                      width="80"
                      height="80"
                      viewBox="0 0 80 80"
                      className="absolute inset-0"
                    >
                      <circle
                        cx="40"
                        cy="40"
                        r="38"
                        fill="none"
                        stroke={
                          myStoryData[0].story_image.some(
                            (img) => img.is_seen === 0
                          )
                            ? "#452B7A"
                            : "#D3D3D3"
                        }
                        strokeWidth={2}
                        strokeDasharray={
                          myStoryData[0].story_image.length === 1
                            ? undefined
                            : (() => {
                                const count = myStoryData[0].story_image.length;
                                const c = 2 * Math.PI * 38;
                                const dash = (c / count) * 0.85;
                                const gap = (c / count) * 0.15;
                                return Array(count)
                                  .fill(`${dash} ${gap}`)
                                  .join(" ");
                              })()
                        }
                        transform="rotate(-90 40 40)"
                      />
                    </svg>
                  )}

                {isLoading ? (
                  <div className="h-[68px] w-[68px] rounded-full">
                    <RoundedShimmer />
                  </div>
                ) : (
                  <img
                    src={ProfileData?.profile_pic}
                    alt="User"
                    className="absolute inset-0 m-auto rounded-full h-[68px] w-[68px] cursor-pointer"
                    onClick={openAddStoryViewStoryPopup}
                  />
                )}

                <button
                  className="absolute left-14 top-12 bg-custom rounded-full p-1"
                  onClick={openAddStoryViewStoryPopup}
                >
                  <HiOutlinePlusSm className="text-white text-sm" />
                </button>
              </div>
            </div>
            <p className="text-center text-[#969696] text-sm pt-2">
              <TextTranslate text="Your Story"/>
              
            </p>
          </div>

          {/* User Stories */}
          {storyData.map((story, uIndex) => {
            const hasUnseen = story.story_image.some(
              (img) => img.is_seen === 0
            );
            const count = story.story_image.length;

            return (
              <div
                key={uIndex}
                className="mx-2 w-[90px] cursor-pointer"
                onClick={() => {
                  story.story_image.forEach((img) =>
                    handleViewStory(img.story_id)
                  );
                  openStoryViewer(uIndex, 0);
                  openOtherUserStoryModal();
                }}
              >
                <div className="flex justify-center items-center w-full">
                  <div className="relative w-20 h-20 flex items-center justify-center rounded-full">
                    {count > 0 && (
                      <svg
                        width="80"
                        height="80"
                        viewBox="0 0 80 80"
                        className="absolute inset-0"
                      >
                        <circle
                          cx="40"
                          cy="40"
                          r="38"
                          fill="none"
                          stroke={hasUnseen ? "#452B7A" : "#D3D3D3"}
                          strokeWidth={2}
                          strokeDasharray={
                            count === 1
                              ? undefined
                              : (() => {
                                  const c = 2 * Math.PI * 38;
                                  const dash = (c / count) * 0.85;
                                  const gap = (c / count) * 0.15;
                                  return Array(count)
                                    .fill(`${dash} ${gap}`)
                                    .join(" ");
                                })()
                          }
                          transform="rotate(-90 40 40)"
                        />
                      </svg>
                    )}
                    {storiesLoading ? (
                      <>
                        <div className="h-[68px] w-[68px] rounded-full">
                          <RoundedShimmer />
                        </div>
                      </>
                    ) : (
                      <>
                        <img
                          src={story?.profile_pic}
                          alt="User"
                          className="rounded-full h-[68px] w-[68px] object-cover"
                        />
                      </>
                    )}
                  </div>
                </div>
                <p className="text-center text-[#969696] text-sm pt-2">
                  {story.username}
                </p>
              </div>
            );
          })}
        </div>

        {/* Right Arrow */}
        {scrollPosition < maxScroll - containerWidth && (
          <button
            onClick={scrollRight}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 z-10 bg-white rounded-full shadow p-2"
          >
            <Image
              src="/assets/arrow-right.png"
              alt="Next"
              width={18}
              height={18}
            />
          </button>
        )}
      </div>
      {isViewOtherUserStoryModalVisible && (
        <StoryViewer
          initialUserIndex={userIndex}
          initialStoryIndex={storyIndex}
        />
      )}
    </>
  );
}

export default AllStoriesHeader;

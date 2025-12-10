"use client";
import React, { useState } from "react";
import Cookies from "js-cookie";
import { useGetUserNotificationQuery } from "../store/api/UserNotificationList";
import groupNotifications from "./groupNotification";
import { ClipLoader } from "react-spinners";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "../hooks/hooks";
import { setUserId } from "../store/Slice/SetUserIdForChatOpen";
import { MdOutlineArrowBackIos } from "react-icons/md";
import PostDetail from "../Explore/Post_Detail";
import ReelComment from "../Explore/Reel_Comment";
import { showModal, hideModal } from "../store/Slice/modalSlice";
import TextTranslate from "../utils/TextTranslate";

function Notification() {
  const token = Cookies.get("Snapta_auth_token");
  const { data, isLoading } = useGetUserNotificationQuery({
    token: token || "",
  });

  const [selectedPost, setSelectedPost] = useState<{
    postId: string;
    images: string[];
  } | null>(null);

  const [selectedVideo, setSelectedVideo] = useState<{
    postId: string;
    url: string;
    index: number;
  } | null>(null);

  const handleImageClick = (postId: string, images: string[]) => {
    setSelectedPost({ postId, images });
  };

  const handleVideoClick = (postId: string, url: string, index: number) => {
    setSelectedVideo({ postId, url, index });
    dispatch(showModal("ReelDetail"));
  };

  const notificationList = data?.detail || [];
  const grouped = groupNotifications(notificationList);

  const router = useRouter(); // ✅ moved here
  const dispatch = useAppDispatch(); // ✅ moved here

  const handleUsernameClick = (userId: string) => {
    dispatch(setUserId(userId));
    router.push("/Profile");
  };

  const renderNotification = (notification: any, index: number) => {
    const time = new Date(notification.created_at).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    console.log("Notification Grouped @#12", grouped.Other);

    return (
      <div
        key={index}
        className="flex justify-between place-items-center items-center py-2"
      >
        <div className="flex gap-3">
          {notification.type === "follow_user" && (
            <img
              src={notification.profile_pic}
              alt="Profile Image"
              className="profileimageborderocolor h-12 w-12 object-cover rounded-full"
            />
          )}

          {(notification.type === "comment_post" ||
            notification.type === "like_post" ||
            notification.type === "like_post_comment" ||
            notification.type === "subcomment_post" ||
            notification.type === "tag_post") && (
            <img
              src={notification.post_image[0].url}
              className="w-11 h-11 cursor-pointer"
              onClick={() =>
                handleImageClick(
                  notification.post_id,
                  notification.post_image.map((img) => img.url),
                  index
                )
              }
            />
          )}

          {(notification.type === "comment_reel" ||
            notification.type === "like_reel" ||
            notification.type === "like_reel_comment" ||
            notification.type === "subcomment_reel") && (
            <img
              src={notification.post_image[0].post_video_thumbnail}
              className="w-11 h-11 cursor-pointer"
              onClick={() =>
                handleVideoClick(
                  notification.post_id,
                  notification.post_image[0].url,
                  index
                )
              }
            />
          )}

          <div className="py-1">
            <button>
              <span className="text-[#5E5E5E] text-sm font-medium">
                <strong
                  className="text-[#000000] text-sm font-gilroy_semibold cursor-pointer"
                  onClick={() => handleUsernameClick(notification?.from_user)}
                >
                  {notification.message?.split(" ")[0]}
                </strong>{" "}
                {notification.message?.split(" ").slice(1).join(" ")}
              </span>
            </button>
            <p className="text-[#767676] text-xs font-gilroy_regular">{time}</p>
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="w-[400px] flex justify-center">
        <ClipLoader color="#452B7A" size={20} />
      </div>
    );
  }

  return (
    <>
      <div className="w-[350px]">
        <div className=" h-screen fixed bg-[#FFFFFF] overflow-y-auto scrollbar-hide px-4 ">
          <div
            className="flex sm:hidden gap-2 pt-2 place-items-center cursor-pointer"
            onClick={() => router.push("/")}
          >
            <MdOutlineArrowBackIos className="lg:hidden" />
            <h2 className="text-[#000000] font-semibold font-gilroy_semibold text-xl sm:py-4 pt-2 pb-2 sm:pb-0">
              <TextTranslate text="Notification" />
            </h2>
          </div>
          <h2 className="text-[#000000] hidden sm:block font-semibold font-gilroy_semibold text-xl sm:py-4 pt-2">
            <TextTranslate text="Notification" />
          </h2>

          {grouped.Today.length === 0 &&
            grouped.Yesterday.length === 0 &&
            Object.keys(grouped.Other).length === 0 && (
              <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <img src="/assets/NoPost.png" className="w-16 h-16" />
                <h2 className="text-base font-semibold text-[#000000]">
                  <TextTranslate text="No Notification" />
                </h2>
              </div>
            )}

          {/* Render Today's notifications */}
          {grouped.Today.length > 0 && (
            <>
              <h2 className="text-[#452B7A] font-gilroy_regular text-base sm:py-4 py-2 font-semibold">
                <TextTranslate text="Today" />
              </h2>
              {grouped.Today.map(renderNotification)}
            </>
          )}

          {/* Render Yesterday's notifications */}
          {grouped.Yesterday.length > 0 && (
            <>
              <h2 className="text-[#452B7A] font-gilroy_regular text-base py-4 font-semibold">
                <TextTranslate text="Yesterday" />
              </h2>
              {grouped.Yesterday.map(renderNotification)}
            </>
          )}

          {/* Render Other date notifications */}
          {Object.entries(grouped.Other).map(([dateLabel, items]) => (
            <div key={dateLabel}>
              <h2 className="text-[#452B7A] font-gilroy_regular py-4 text-base font-semibold">
                {dateLabel}
              </h2>
              {items.map(renderNotification)}
            </div>
          ))}
        </div>
      </div>

      {selectedVideo && (
        <ReelComment
          videoSrc={selectedVideo.url}
          postId={selectedVideo.postId}
          onClose={() => {
            setSelectedVideo(null);
            dispatch(hideModal("ReelDetail"));
          }}
        />
      )}

      {selectedPost && (
        <PostDetail
          imageSrc={selectedPost.images[0]}
          images={selectedPost.images}
          postId={selectedPost.postId}
          onClose={() => setSelectedPost(null)}
        />
      )}
    </>
  );
}

export default Notification;

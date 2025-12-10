"use client";
import React, { useState, useEffect } from "react";
import NoPostGif from "../../../../public/assets/NoPost.png";
import Image from "next/image";
import { useGetMyAllReelsQuery } from "../../store/api/GetMyAllReels";
import Cookies from "js-cookie";
import useApiPost from "../../hooks/postData";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import { setFirstReelThumbnail } from "../../store/Slice/SecondUserFirstReelThumbnail";
import ReelDetail from "../../Explore/Reel_Comment";
import SecondUserAllReels from "./SecondUserReels";
import MyAllReels from "./MyReels";

function Reels() {
  const token = Cookies.get("Snapta_auth_token");
  // const userId = Cookies.get("user_id");
  const userId = useAppSelector((state) => state.userid.userId)
  const {data:MyReels} = useGetMyAllReelsQuery({ token: token || "" });
  const { loading, data, error, postData } = useApiPost();
  const AllReels = MyReels?.reels || []; // Ensure it's an array
  console.log("All Reels", AllReels);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const handleUserReels = async () => {
      try {
        const response = await postData("/second_user_all_reel_pagination", {
          to_user_id: userId,
        }); // Fetch reels data
        console.log("Response of Second user reels", response);
      } catch (error) {
        console.error("Error fetching user reels:", error);
      }
    };
    handleUserReels();
  }, [userId]);

  useEffect(() => {
    const Second_user_reel_count = data?.reels.length;
    Cookies.set("reel_count", data?.reels.length || "0");
  });
  const allReels =
    data?.reels?.flatMap(
      (reel) =>
        reel.video
          ?.filter((vid) => vid.type === "video")
          .map((vid) => ({
            reel_id: reel.reel_id, // Include reel_id
            reel_video: vid.reel_video, // Keep reel_video
          })) || []
    ) || [];

  // Extract video thumbnail
  const firstReelThumbnail =
    data?.reels?.[0]?.video?.find((vid) => vid.type === "video")
      ?.reel_video_thumbnail || null;

  console.log("First Reel Thumbnail:", firstReelThumbnail);

  const SecondUserVideoThumbnail = firstReelThumbnail;

  if (SecondUserVideoThumbnail) {
    dispatch(setFirstReelThumbnail(SecondUserVideoThumbnail));
  }

  const [selectedVideo, setSelectedVideo] = useState<{
    postId: string;
    url: string;
  } | null>(null);
  const handleVideoClick = (postId: string, url: string) => {
    setSelectedVideo({ postId, url });
  };
  const VideoId = data?.reels;
  console.log("Extracted Reels:", allReels); // Logs the extracted reels
  console.log("Video Id @@@@@@@@@", selectedVideo?.postId);

  return (
    <>
      {!userId ? (
        <MyAllReels />
      ) : (
        <SecondUserAllReels />
      )}
    </>
  );
}

export default Reels;

















"use client";
import React, { useEffect, useState, useRef, useCallback } from "react";
import Image from "next/image";
import NoPostGif from "../../../../public/assets/NoPost.png";
import Cookies from "js-cookie";
import useApiPost from "../../hooks/postData";
import { useGetMyAllPostQuery } from "../../store/api/GetMyAllPost";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import { setFirstPostImage } from "../../store/Slice/SecondUserFirstPostImage";
import PostDetail from "../../Explore/Post_Detail";
import { GetAllPost } from "../../types/GetAllPostReels";
import { ClipLoader } from "react-spinners";
import ReelDetail from "../../Explore/Reel_Comment";
import ShimmerPost from "./ShimmerPost";
import MyPost from "./MyPost";
import SecondUserAllPost from "./SecondUserAllPost";

function Post() {
  const userId = useAppSelector((state) => state.userid.userId)
  const dispatch = useAppDispatch();
  const [AllPosts, setAllPosts] = useState<GetAllPost[]>([]);

  const firstPostImage = AllPosts[0]?.url || null;

  // Dispatch to Redux store
  if (firstPostImage) {
    dispatch(setFirstPostImage(firstPostImage));
  }

  console.log("11111 second user first post", firstPostImage);

  const token = Cookies.get("Snapta_auth_token");
  const MyPostData = useGetMyAllPostQuery({ token: token || "" });

  const posts: { url: string }[] = [];
  MyPostData.data?.post?.forEach((post) => {
    if (post.image && Array.isArray(post.image)) {
      posts.push({ url: post.image[0].url });
    }
  });

  console.log("First Image @@@", AllPosts);

  // To open Reel or Post 
  const [selectedPost, setSelectedPost] = useState<{
    postId: string;
    images: string[];
  } | null>(null);
  
  // Extract only the first image from each post
  const myallPosts =
    MyPostData?.data?.post
      ?.map((post) => post.image?.find((img) => img.type === "image"))
      ?.filter(Boolean) ?? []; // Ensure no null/undefined values

  console.log("All my post !!!!", myallPosts);
  console.log("Image @@@@", MyPostData?.data?.post);

  return (
    <>
      {/* MyAllPost  */}
        <>
          {!userId ? (
           <MyPost />
          ) : (
            // Second user all Post
            <SecondUserAllPost />
          )}
        </>
      
    </>
  );
}

export default Post;

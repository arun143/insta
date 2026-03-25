"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useGetBookmarkPostListQuery } from "../store/api/BookmarkPostList";
import Cookies from "js-cookie";
import useApiPost from "../hooks/postData";
import toast from "react-hot-toast";
import { useGetAllPostReelsQuery } from "../store/api/GetAllPostReel";
import NoPostGif from "../../../public/assets/NoPost.png";
import ReelDetail from "../Explore/Reel_Comment";
import PostDetail from "../Explore/Post_Detail";
import NoSavedBookmark from "../../../public/assets/NoSavedBookmark.png";
import NoBookmarkd from "../../../public/assets/NoBookmarkd.png";

import { ClipLoader } from "react-spinners";
import { MdOutlineArrowBackIos } from "react-icons/md";
import TextTranslate from "../utils/TextTranslate";

interface Props {
  onBack: () => void;
}
const SavedBookmark: React.FC<Props> = ({ onBack }) => {
  const token = Cookies.get("Snapta_auth_token");
  const {
    data: BookmarkData,
    refetch,
    isLoading,
  } = useGetBookmarkPostListQuery({ token: token || "" });
  
  const { data, loading, error, postData } = useApiPost();
  
  useEffect(() => {
    refetch();
  }, [refetch]); // Added dependency to suppress warning, logic remains same

  const BookmarkList = BookmarkData?.bookmark_post_list || [];

const handleRemoveBookmark = async (postId: string, postType: string) => {
  // ✅ Optimistically remove from UI
  setLocalBookmarks((prev) =>
    prev.filter((item) => item.post_id !== postId)
  );

  try {
    const response = await postData("/bookmark_post", {
      post_id: postId,
      type: postType,
    });

    toast.success(response?.message);
  } catch (error: any) {
    toast.error("Failed to remove bookmark");

    // ❌ Rollback if API fails
    refetch();
  }
};
  const [selectedVideo, setSelectedVideo] = useState<{
    postId: string;
    url: string;
  } | null>(null);
  const handleVideoClick = (postId: string, url: string) => {
    setSelectedVideo({ postId, url });
  };

  const [selectedPost, setSelectedPost] = useState<{
    postId: string;
    images: string[];
  } | null>(null);
  const handleImageClick = (postId: string, images: string[]) => {
    setSelectedPost({ postId, images });
  };
  const [localBookmarks, setLocalBookmarks] = useState<any[]>([]);
useEffect(() => {
  if (BookmarkData?.bookmark_post_list) {
    setLocalBookmarks(BookmarkData.bookmark_post_list);
  }
}, [BookmarkData]);
  return (
    <>
      {isLoading ? (
        <div className="flex justify-center items-center h-[80vh]">
          <ClipLoader
            loading={isLoading}
            size={25}
            color="var(--text-primary)"
          />
        </div>
      ) : (
        <div
          className="bg-[var(--bg-primary)] rounded-lg h-auto max-h-[95vh]  lg:w-[90%] 2xl:w-[70%] w-[95%] mx-auto overflow-hidden"
          style={{ boxShadow: "0px 1px 11.9px 0px #0000000F" }}
        >
          {/* Header */}
          <div className="flex gap-2 px-2 lg:px-4  items-center mt-3 sm:mt-0 ">
            <div onClick={onBack} className="cursor-pointer flex items-center gap-2">
               <MdOutlineArrowBackIos className="text-[var(--text-primary)] sm:hidden block" />
               <h2 className="font-gilroy_semibold text-lg font-semibold text-[var(--text-primary)]">
                <TextTranslate text="Saved Bookmark"/>
              </h2>
            </div>
          </div>

          {localBookmarks.length > 0 ? (
            <div className="p-2 lg:p-4 h-full overflow-y-auto theme-scrollbar">
              {/* Responsive Grid: 1 col mobile, 2 cols md, 3 cols lg */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1">
                {localBookmarks.map((b) => {
                  const media =
                    b.post_images.length > 0
                      ? b.post_images[0].url
                      : b.post_videos.length > 0
                      ? b.post_videos[0].post_video_thumbnail
                      : null;

                  return (
                    <div
                      key={b.bookmark_post_id}
                      className="relative w-full aspect-[3/4] rounded-[5px] overflow-hidden cursor-pointer group border border-[var(--border-color)]"
                    >
                      {media ? (
                        b.post_videos.length > 0 ? (
                          <div className="w-full h-full relative">
                            <img
                              src={media}
                              alt="thumbnail"
                              className="w-full h-full object-cover"
                              onClick={() => handleVideoClick(b.post_id, b.post_videos[0].url)}
                            />
                            <div className="absolute inset-0 flex justify-center items-center transition">
                              <button
                                className="p-3 bg-black/20 backdrop-blur-md rounded-full "
                                onClick={() => handleVideoClick(b.post_id, b.post_videos[0].url)}
                              >
                                <Image
                                  src={"/assets/play.png"}
                                  alt="play"
                                  height={18}
                                  width={18}
                                />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <img
                            src={media}
                            alt="post"
                            className="w-full h-full object-cover  "
                            onClick={() => handleImageClick(b.post_id, b.post_images.map((i) => i.url))}
                          />
                        )
                      ) : (
                        <div className="w-full h-full bg-gray-100 flex items-center justify-center text-[var(--text-secondary)]">
                          <span>No Media</span>
                        </div>
                      )}

                      {/* Bookmark Icon */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveBookmark(b.post_id, b.type);
                        }}
                        className="absolute top-3 right-3 p-1.5  transition"
                      >
                        <img
                          src="/assets/filled_save.png"
                          alt="remove"
                          className="w-5 h-5 invert img-theme"
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-col justify-center items-center h-full ">
  {/* Light Mode Image - Hidden when 'dark' class is present */}
  <Image
    src={NoSavedBookmark}
    alt="No bookmarks"
    className="w-56 h-56  block dark:hidden"
  />

  {/* Dark Mode Image - Shown ONLY when 'dark' class is present */}
  <Image
    src={NoBookmarkd}
    alt="No bookmarks"
    className="w-56 h-56  hidden dark:block"
  />

  {/* <p className="mt-4 text-[var(--text-secondary)] font-gilroy_md">No saved items found</p> */}
</div>
          )}

          {/* Overlays */}
          {selectedVideo && (
            <ReelDetail
              videoSrc={selectedVideo.url}
              postId={selectedVideo.postId}
              onClose={() => setSelectedVideo(null)}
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
        </div>
      )}
    </>
  );
}

export default SavedBookmark;
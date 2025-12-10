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
  // const {data:PostData}
  const { data, loading, error, postData } = useApiPost();
  useEffect(() => {
    refetch();
  });
  const BookmarkList = BookmarkData?.bookmark_post_list || [];

  const handleRemoveBookmark = async (postId: string, postType: string) => {
    try {
      const response = await postData("/bookmark_post", {
        post_id: postId,
        type: postType,
      });
      toast.success(response?.message);
    } catch (error: any) {
      toast.error(data?.error);
    }
    refetch();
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

  return (
    <>
      {isLoading ? (
        <>
          <div className="flex justify-center place-items-center py-80">
            <ClipLoader
              loading={isLoading}
              size={20}
              data-testid="loader"
              aria-label="Loading Spinner"
              color="#452B7A"
            />
          </div>
        </>
      ) : (
        <>
          <div
            className="bg-[#ffffff] rounded-lg h-full w-full sm:w-[720px]"
            style={{ boxShadow: "0px 1px 11.9px 0px #0000000F" }}
          >
            <div className="flex gap-2 lg:px-6 px-2 lg:pt-4 pt-8 items-center cursor-pointer" onClick={onBack}>
              <MdOutlineArrowBackIos className="lg:hidden" />
              <h2 className="font-gilroy_semibold text-lg font-semibold text-left ">
                <TextTranslate text="Saved Bookmark"/>
              </h2>
            </div>

            {BookmarkData?.bookmark_post_list?.length > 0 ? (
              <>
                <div className="grid xl:grid-cols-3 grid-cols-1 md:grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 gap-2 py-4 lg:px-6 px-2">
                  {BookmarkList.map((b) => {
                    // Check if there are post images or videos
                    const media =
                      b.post_images.length > 0
                        ? b.post_images[0].url
                        : b.post_videos.length > 0
                        ? b.post_videos[0].post_video_thumbnail
                        : null;

                    return (
                      <div
                        key={b.bookmark_post_id}
                        className="sm:w-[250px] md:w-[220px] sm:h-[350px] h-[300px] lg:h-[300px] relative cursor-pointer"
                      >
                        {media ? (
                          b.post_videos.length > 0 ? (
                            <div className="relative">
                              <img
                                src={media}
                                className="sm:w-[250px]  md:w-[220px] sm:h-[350px] h-[300px] w-full lg:h-[300px] object-cover"
                                onClick={() =>
                                  handleVideoClick(
                                    b.post_id,
                                    b.post_videos[0].url
                                  )
                                }
                              />
                              {/* <button className="bg-[#000000] bg-opacity-20 flex items-center "></button> */}

                              <div className="absolute inset-0 flex justify-center items-center">
                                <button
                                  className="p-4 bg-black bg-opacity-50 backdrop-blur-md rounded-full"
                                  onClick={() =>
                                    handleVideoClick(
                                      b.post_id,
                                      b.post_videos[0].url
                                    )
                                  }
                                >
                                  <Image
                                    src={"/assets/play.png"}
                                    alt="play_pause"
                                    height={20}
                                    width={20}
                                  />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <img
                              src={media}
                              alt="post"
                              className="sm:w-[250px] lg:w-[250px] md:w-[230px] w-full sm:h-[350px] h-[300px] lg:h-[300px] object-cover"
                              onClick={() =>
                                handleImageClick(
                                  b.post_id,
                                  b.post_images.map((i) => i.url)
                                )
                              }
                            />
                          )
                        ) : (
                          <div className="w-[200px] h-[300px] bg-gray-200 flex items-center justify-center">
                            <span>No Media</span>
                          </div>
                        )}
                        <button
                          onClick={() =>
                            handleRemoveBookmark(b.post_id, b.type)
                          }
                        >
                          <img
                            src="/assets/filled_save.png"
                            alt="reel_icon"
                            height={10}
                            width={10}
                            className="absolute top-4 right-4 w-[21px] h-[21px]"
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="flex flex-col justify-center items-center py-80 px-80 place-items-center">
                <Image
                  src={NoSavedBookmark}
                  alt="No posts available"
                  className="w-40 h-40"
                />
              </div>
            )}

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
        </>
      )}
    </>
  );
}

export default SavedBookmark;

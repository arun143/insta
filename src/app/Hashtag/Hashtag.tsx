"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import useApiPost from "../hooks/postData";
import ShimmerPost from "../Profile/Post/ShimmerPost";
import NoPostGif from "../../../public/assets/NoPost.png";
import PostDetail from "../Explore/Post_Detail";
import ReelComment from "../Explore/Reel_Comment";

function Hashtag() {
  const [selectedVideo, setSelectedVideo] = useState<{
    postId: string;
    url: string;
  } | null>(null);

  const [selectedPost, setSelectedPost] = useState<{
    postId: string;
    images: string[];
  } | null>(null);

  const handleImageClick = (postId: string, images: string[]) => {
    setSelectedPost({ postId, images });
  };

  const handleVideoClick = (postId: string, url: string) => {
    setSelectedVideo({ postId, url });
  };
  const selectedHashtagId = useAppSelector(
    (state) => state.HashtagId.hashtagId
  );
  const selectedHashtagName = useAppSelector(
    (state) => state.HashtagId.hashtagName
  );

  console.log("Hashtag Id @313", selectedHashtagName);
  const { postData, data, loading } = useApiPost();
  const getHashtagPost = async () => {
    try {
      const response = await postData("/get_hashtag_by_post", {
        hashtag: selectedHashtagName,
      });
    } catch (error) {}
  };
  useEffect(() => {
    getHashtagPost();
  }, [selectedHashtagId]);

  const HashtagPost = data?.recent_content;
  const hideOptionNames = useAppSelector(
    (state) => state.hideOption.hideOptionNames
  );

  console.log("Post Hashtag Data #$", HashtagPost);

  return (
    <>
      <div className="pt-12 md:pt-0">
        {loading ? (
          <>
            <ShimmerPost />
          </>
        ) : (
          <>
            <h2 className="sticky top-0 z-10 px-4 pt-4 py-2 text-xl text-custom font-poppins font-semibold bg-[#F6F9FB]">
              #{selectedHashtagName}
            </h2>
            {data?.recent_content.length > 0 ? (
              <>
                <div className="grid sm:grid-cols-3 md:grid-cols-2 md:w-[665px] 2xl:w-[1050px] 2xl:grid-cols-3 sm:w-[1050px] gap-[4px] px-4 sm:pt-8 xl:pt-0 2xl:pt-8">
                  {HashtagPost?.map((hashtag, index) => (
                    <div
                      key={index}
                      className="sm:w-[315px] sm:h-[350px] h-[200px] w-full relative overflow-hidden"
                    >
                      <button className="w-full h-full relative">
                        {hashtag.post_type === "image" ? (
                          <img
                            alt="post"
                            className="sm:w-[315px] sm:h-[400px] h-[200px] w-full object-cover"
                            src={hashtag.post_image?.[0]?.url}
                            onClick={() =>
                              handleImageClick(
                                hashtag.post_id,
                                hashtag.post_image.map((img) => img.url)
                              )
                            }
                          />
                        ) : (
                          <div className="relative">
                            <img
                              src={
                                hashtag.post_image?.[0]?.post_video_thumbnail
                              }
                              className="sm:w-[315px] sm:h-[400px] h-[200px] w-full object-cover"
                              onClick={() =>
                                handleVideoClick(
                                  hashtag.post_id,
                                  hashtag.post_image[0]?.url
                                )
                              }
                            />
                            {/* <button className="bg-[#000000] bg-opacity-20 flex items-center "></button> */}

                            <div className="absolute inset-0 flex justify-center items-center">
                              <button
                                className="p-4 bg-black bg-opacity-50 backdrop-blur-md rounded-full"
                                onClick={() =>
                                  handleVideoClick(
                                    hashtag.post_id,
                                    hashtag.post_image[0]?.url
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
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-col justify-center min-h-screen items-center place-items-center">
                  <Image
                    src={NoPostGif}
                    className="w-[80px] h-[80px]"
                    alt="no post"
                    width={400}
                    height={400}
                  />
                  <p className="font-gilroy_regular text-center">
                    No Hashtag Post
                  </p>
                </div>
              </>
            )}
          </>
        )}
      </div>

      {selectedPost && (
        <PostDetail
          imageSrc={selectedPost.images[0]}
          images={selectedPost.images}
          postId={selectedPost.postId}
          onClose={() => setSelectedPost(null)}
        />
      )}

      {selectedVideo && (
        <ReelComment
          videoSrc={selectedVideo.url}
          postId={selectedVideo.postId}
          onClose={() => setSelectedVideo(null)}
        />
      )}
    </>
  );
}
export default Hashtag;

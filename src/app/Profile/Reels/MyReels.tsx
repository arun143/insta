import React, { useRef, useState, useCallback, useEffect } from "react";
import Image from "next/image";
import useApiPost from "@/app/hooks/postData";
import { Reels } from "@/app/types/AllReel";
import Cookies from "js-cookie";
import NoPostGif from "../../../../public/assets/NoPost.png";
import ShimmerPost from "../Post/ShimmerPost";
import ReelDetail from "@/app/Explore/Reel_Comment";

function MyAllReels() {
  const { postData } = useApiPost();
  const [pageNo, setPageNo] = useState(1);
  const [AllPosts, setAllPosts] = useState<Reels[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const hasFetchedPageOneRef = useRef(false);
  const userId = Cookies.get("user_id");

  useEffect(() => {
    const fetchPosts = async () => {
      if (!hasMore || isLoadingMore) return;

      // ✅ Prevent duplicate page 1 fetch
      if (pageNo === 1) {
        if (hasFetchedPageOneRef.current) return;
        hasFetchedPageOneRef.current = true; // mark early to block race condition
      }

      try {
        setIsLoadingMore(true);

        const response = await postData("/all_my_reel_pagination", {
          page_no: pageNo,
        });
        console.log("Reel response @#$%122!!!!!!!!!", response);

        const newPosts: Reels[] = response?.reels || [];

        setAllPosts((prevPosts) => [...prevPosts, ...newPosts]);
        setHasMore(newPosts.length > 0);
      } catch (error) {
        console.error("Error fetching paginated posts:", error);
      } finally {
        setIsLoadingMore(false);
        if (pageNo === 1) setIsInitialLoading(false);
      }
    };

    fetchPosts();
  }, [pageNo]);

  const observer = useRef<IntersectionObserver | null>(null);
  const lastPostRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (isLoadingMore) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPageNo((prevPageNo) => prevPageNo + 1);
        }
      });

      if (node) observer.current.observe(node);
    },
    [isLoadingMore, hasMore]
  );

  const [selectedPost, setSelectedPost] = useState<{
    postId: string;
    images: string[];
  } | null>(null);
  const handleImageClick = (postId: string, images: { url: string }[]) => {
    const imageUrls = images.map((img) => img.url);
    setSelectedPost({ postId, images: imageUrls });
  };

  const [selectedVideo, setSelectedVideo] = useState<{
    postId: string;
    url: string;
  } | null>(null);
  const handleVideoClick = (postId: string, url: string) => {
    setSelectedVideo({ postId, url });
  };

  const video = AllPosts.map((post) => post.video[0]);
  console.log("All Reels @#$12", video);

  return (
    <>
      {isInitialLoading ? (
        <>
          <ShimmerPost />
        </>
      ) : (
        <>
          <div className="flex sm:items-center sm:justify-center sm:w-[990px]">
            {AllPosts.length > 0 ? (
              <div className="grid grid-cols-3 sm:w-[990px] gap-[4px]">
                {AllPosts.map((reel, index) => (
                  <div
                    key={index}
                    className="sm:w-[330px] sm:h-[400px] h-[280px] w-full relative overflow-hidden"
                  >
                    <button
                      className="w-full h-full relative"
                      onClick={() =>
                        handleVideoClick(
                          reel.reel_id,
                          reel.video[0]?.reel_video
                        )
                      }
                    >
                      <video
                        autoPlay
                        loop
                        muted
                        className="sm:w-[330px] sm:h-[400px] h-[280px] w-full object-cover"
                        src={reel.video[0]?.reel_video}
                      />

                      {/* Reel Icon Overlay */}
                      <Image
                        src="/assets/reel_icon.png"
                        alt="reel_icon"
                        height={24}
                        width={24}
                        className="absolute top-2 right-2 w-5 h-5 z-10"
                      />

                      {/* Eye icon */}
                      <div className="flex gap-1 absolute bottom-2 left-2 place-items-center">
                        <Image
                          src="/assets/reel_eye.png"
                          alt="reel eye"
                          height={24}
                          width={24}
                          className=" bottom-2 left-2 w-4 h-4 z-10"
                        />
                        <p className="text-xs text-[#FFFFFF] font-gilroy_regular font-medium text-opacity-70">
                          {reel.total_view}
                        </p>
                      </div>
                    </button>
                  </div>
                ))}
              </div>
            ) : !isInitialLoading ? (
              <div className="flex flex-col justify-center place-items-center sm:min-h-[300px] min-h-[150px] mx-auto">
                <Image
                  src={NoPostGif}
                  alt="No posts available"
                  className="w-20 h-20"
                />
                <span className="text-[#000000] opacity-50 font-gilroy_md">
                  No Reels available
                </span>
              </div>
            ) : (
              <ShimmerPost />
            )}
          </div>
        </>
      )}

      {isLoadingMore && pageNo > 1 && <ShimmerPost />}
      {selectedVideo && (
        <ReelDetail
          videoSrc={selectedVideo.url}
          postId={selectedVideo.postId}
          onClose={() => setSelectedVideo(null)}
        />
      )}
    </>
  );
}

export default MyAllReels;

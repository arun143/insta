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
      if (!hasMore || (isLoadingMore && pageNo !== 1)) return;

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

  const [selectedVideo, setSelectedVideo] = useState<{
    postId: string;
    url: string;
  } | null>(null);
  const handleVideoClick = (postId: string, url: string) => {
    setSelectedVideo({ postId, url });
  };

  return (
    <>
      <div className="w-full sm:w-[1050px] mx-auto min-h-screen">
        <div className="flex flex-col items-center w-full">
          {isInitialLoading ? (
            <div className="w-full transition-opacity duration-300">
              <ShimmerPost />
            </div>
          ) : AllPosts.length > 0 ? (
            <div className="w-full animate-in fade-in duration-500">
              <div className="grid grid-cols-3 gap-[1px] sm:gap-1 w-full">
                {AllPosts.map((reel, index) => {
                  const isLastPost = index === AllPosts.length - 1;

                  return (
                    <div
                      key={`${reel.reel_id}-${index}`}
                      className="w-full aspect-[3/4] relative overflow-hidden bg-[var(--bg-secondary)]"
                      ref={isLastPost ? lastPostRef : null}
                    >
                      <button
                        className="w-full h-full block relative"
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
                          className="w-full h-full object-cover"
                          src={reel.video[0]?.reel_video}
                        />

                        {/* Reel Icon Overlay */}
                        <Image
                          src="/assets/reel_icon.png"
                          alt="reel_icon"
                          height={24}
                          width={24}
                          className="absolute top-2 right-2 w-5 h-5 z-20"
                        />

                        {/* Eye icon */}
                        <div className="flex gap-1 absolute bottom-2 left-2 items-center z-20">
                          <Image
                            src="/assets/reel_eye.png"
                            alt="reel eye"
                            height={24}
                            width={24}
                            className="w-4 h-4"
                          />
                          <p className="text-xs text-white font-gilroy_regular font-medium">
                            {reel.total_view}
                          </p>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Load more shimmer */}
              {isLoadingMore && (
                <div className="w-full mt-2">
                  <ShimmerPost />
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col justify-center items-center sm:min-h-[300px] min-h-[150px] mx-auto">
              <Image
                src={NoPostGif}
                alt="No posts available"
                className="w-20 h-20"
              />
              <span className="text-[var(--text-primary)] opacity-50 font-gilroy_md mt-2 ml-[25px]">
                No Reels available
              </span>
            </div>
          )}
        </div>
      </div>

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
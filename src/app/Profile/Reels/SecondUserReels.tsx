import React, { useRef, useState, useCallback, useEffect } from "react";
import Image from "next/image";
import useApiPost from "@/app/hooks/postData";
import { Reels } from "@/app/types/AllReel";
import Cookies from "js-cookie";
import NoPostGif from "../../../../public/assets/NoPost.png";
import ShimmerPost from "../Post/ShimmerPost";
import ReelDetail from "@/app/Explore/Reel_Comment";
import { useAppSelector } from "@/app/hooks/hooks";

function SecondUserAllReels() {
  const { postData } = useApiPost();
  const [pageNo, setPageNo] = useState(1);
  const [AllPosts, setAllPosts] = useState<Reels[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const hasFetchedPageOneRef = useRef(false);
  const userId = useAppSelector((state) => state.userid.userId)

  useEffect(() => {
    const fetchPosts = async () => {
      if (!userId || !hasMore || isLoadingMore) return;

      // ✅ Prevent duplicate page 1 fetch
      if (pageNo === 1) {
        if (hasFetchedPageOneRef.current) return;
        hasFetchedPageOneRef.current = true; // mark early to block race condition
      }

      try {
        setIsLoadingMore(true);

        const response = await postData("/second_user_all_reel_pagination", {
          to_user_id: userId,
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
  }, [pageNo, userId]);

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
    <div className="grid grid-cols-3 gap-[4px] sm:w-[990px]">
      {AllPosts.map((reel, index) => {
        const isLastPost = index === AllPosts.length - 1;
        return (
          <div
            key={reel.reel_id}
            ref={isLastPost ? lastPostRef : null}
            className="relative w-full aspect-[3/4] overflow-hidden"
          >
            <button
              className="w-full h-full relative"
              onClick={() =>
                handleVideoClick(reel.reel_id, reel.video[0]?.reel_video)
              }
            >
              <video
                autoPlay
                loop
                muted
                className="w-full h-full object-cover"
                src={reel.video[0]?.reel_video}
              />

              {/* Reel Icon */}
              <Image
                src="/assets/reel_icon.png"
                alt="reel_icon"
                height={24}
                width={24}
                className="absolute top-2 right-2 w-5 h-5 z-10"
              />

              {/* Eye icon and views */}
              <div className="flex gap-1 items-center absolute bottom-2 left-2">
                <Image
                  src="/assets/reel_eye.png"
                  alt="reel eye"
                  height={24}
                  width={24}
                  className="w-4 h-4"
                />
                <p className="text-xs text-white font-gilroy_regular opacity-70">
                  {reel.total_view}
                </p>
              </div>
            </button>
          </div>
        );
      })}
    </div>
  ) : (
    <div className="w-full flex justify-center items-center mt-10">
      <Image src={NoPostGif} alt="No posts" width={200} height={200} />
    </div>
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

export default SecondUserAllReels;




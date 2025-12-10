"use client";
import React, { useCallback, useEffect, useState, useRef } from "react";
import useApiPost from "../hooks/postData";
import useIntersection from "../hooks/useIntersection";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import ReelComment from "../Explore/Reel_Comment";
import ShareReel from "./ShareReel";
import ReportReel from "./ReportReel";
import Shimmer from "./Shimmer";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import { setReelId } from "../store/Slice/ReelIdSlice";
import Image from "next/image";
import { showModal } from "../store/Slice/modalSlice";
import ShareReelUsersList from "./ShareReelUsersList";
import { clearSelectedReelId } from "../store/Slice/selectedReelIdSlice";
import formatTimeAgo from "../components/FormatDateTime";
import formatTimeSimple from "../components/formatUTCTime";
import formatDateTime from "../components/formatDateMonthTime";
import { setUserId } from "../store/Slice/SetUserIdForChatOpen";
import TextTranslate from "../utils/TextTranslate";

type ReelType = {
  post_id: string;
  post_videos: { url: string }[];
  username: string;
  profile_pic: string;
  created_at: string;
  text: string;
  is_follow: "0" | "1";
  is_likes: "0" | "1";
  bookmark: "0" | "1";
  user_id: string;
  post_type: string;
  total_likes: string;
  total_comments: number;
  total_share: number;
};

export default function Reels() {
  const { postData } = useApiPost();
  const [reels, setReels] = useState<ReelType[]>([]);
  const [pageNo, setPageNo] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [Muted, setMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [initialReelLoaded, setInitialReelLoaded] = useState(false);
  const observerRef = useRef(null);

  const [selectedVideo, setSelectedVideo] = useState<{
    postId: string;
    url: string;
  } | null>(null);
  const [expandedCaptions, setExpandedCaptions] = useState<{
    [key: string]: boolean;
  }>({});

  // const videoRefs = useIntersection((index) => {
  //   setCurrentIndex(index);
  //   dispatch(
  //     setReelId({
  //       id: reels[index]?.post_id,
  //       share_count: reels[index]?.total_share,
  //     })
  //   );
  //   const reelId = reels[index]?.post_id
  //   if(reelId) {
  //   postData("/view_reel",{reel_id:reelId})

  //   }
  // });

  const viewedReels = useRef(new Set());

  const videoRefs = useIntersection((index) => {
    const reelId = reels[index]?.post_id;

    setCurrentIndex(index);

    if (reelId) {
      dispatch(
        setReelId({
          id: reelId,
          share_count: reels[index]?.total_share,
        })
      );

      // ✅ Call view_reel only if not already viewed
      if (!viewedReels.current.has(reelId)) {
        viewedReels.current.add(reelId);
        postData("/view_reel", { reel_id: reelId }).catch((err) =>
          console.error("view_reel error:", err)
        );
      }
    }
  });

  const incrementShareCount = (postId: string) => {
    setReels((prevReels) =>
      prevReels.map((reel) =>
        reel.post_id === postId
          ? {
              ...reel,
              total_share: Number(reel.total_share) + 1,
            }
          : reel
      )
    );
  };

  const incrementCommentCount = (reelId: string) => {
    setReels((prevReels) =>
      prevReels.map((reel) =>
        reel.post_id === reelId
          ? {
              ...reel,
              total_comments: Number(reel.total_comments) + 1,
            }
          : reel
      )
    );
  };

  const dispatch = useAppDispatch();
  const router = useRouter();
  const MyId = Cookies.get("USERID");
  const reelShare = useAppSelector((state) => state.ReelId.share_count);
  console.log("Share count @#1", reelShare);
  const selectedReelId = useAppSelector((state) => state.SelectedReelId.id);

  const [isVolumeOn, setIsVolumeOn] = useState(false);

  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (!video) return;

      if (index === currentIndex) {
        video.muted = !isVolumeOn;
        video.volume = isVolumeOn ? 1.0 : 0.0;
        video.play().catch((e) => console.warn("Autoplay failed", e));
      } else {
        video.pause();
        video.currentTime = 0;
      }
    });
  }, [currentIndex, isVolumeOn]);

  // fetch initial Reel when open from message
  useEffect(() => {
    const fetchInitialReel = async () => {
      if (selectedReelId) {
        try {
          setLoading(true);
          const response = await postData("/get_user_post_details", {
            post_id: selectedReelId,
          });
          const reel = response?.post_details;
          if (reel) {
            setReels([reel]);
          }
        } catch (error) {
          toast.error("Failed to load the selected reel");
        } finally {
          setLoading(false);
        }
      }
      setInitialReelLoaded(true);
    };

    fetchInitialReel();
  }, [selectedReelId]);

  // 2. Fetch paginated reels
  const fetchReels = useCallback(async () => {
    if (!hasMore || loading || !initialReelLoaded) return;

    try {
      setLoading(true);
      const response = await postData("/get_all_latest_reel_by_pagination", {
        per_page: 10,
        page_no: pageNo,
      });

      let newReels = response?.rescent_post || [];

      // Remove duplicate of selected reel
      if (selectedReelId) {
        newReels = newReels.filter((r) => r.post_id !== selectedReelId);
      }

      if (newReels.length === 0) {
        setHasMore(false);
      } else {
        setReels((prev) => [...prev, ...newReels]);
        setPageNo((prev) => prev + 1);
      }
    } catch (error) {
      // toast.error("Error fetching reels");
    } finally {
      setLoading(false);
    }
  }, [pageNo, hasMore, loading, initialReelLoaded, selectedReelId]);

  // Trigger paginated fetch only after initial reel is loaded
  useEffect(() => {
    if (initialReelLoaded) {
      fetchReels();
    }
  }, [initialReelLoaded]);

  useEffect(() => {
    if (!observerRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchReels();
        }
      },
      { threshold: 1 }
    );

    observer.observe(observerRef.current);

    return () => {
      if (observerRef.current) observer.unobserve(observerRef.current);
    };
  }, [fetchReels]);

  const handleLikeReel = async (reelId: string) => {
    setReels((prev) =>
      prev.map((r) =>
        r.post_id === reelId
          ? {
              ...r,
              is_likes: r.is_likes === "1" ? "0" : "1",
              total_likes:
                r.is_likes === "1"
                  ? String(Number(r.total_likes) - 1)
                  : String(Number(r.total_likes) + 1),
            }
          : r
      )
    );
    toast.success("Reel like updated");
    await postData("/like_reel", { reel_id: reelId });
  };

  const handleSaveReel = async (reelId: string, type: string) => {
    setReels((prev) =>
      prev.map((r) =>
        r.post_id === reelId
          ? {
              ...r,
              bookmark: r.bookmark === "1" ? "0" : "1",
            }
          : r
      )
    );
    await postData("/bookmark_post", { post_id: reelId, type });
    toast.success("Bookmark updated");
  };

  const handleFollow = async (userId: string) => {
    setReels((prev) =>
      prev.map((r) =>
        r.user_id === userId
          ? { ...r, is_follow: r.is_follow === "1" ? "0" : "1" }
          : r
      )
    );
    await postData("/follow", { to_user: userId });
    toast.success("Follow updated");
  };

  const toggleCaption = (id: string) => {
    setExpandedCaptions((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // To open reel from chat
  const handleUsernameClick = (userId: string) => {
    // Cookies.set("user_id", userId);
    dispatch(setUserId(userId));

    router.push("/Profile");
  };
  const currentReelId = useAppSelector((state) => state.ReelId.id);

  console.log("Current Reel Index @#1", currentIndex);

  const openShareReelModal = () => {
    dispatch(showModal("ShareReel"));
  };
  const isShareReelModalVisible = useAppSelector(
    (state) => state.modals.ShareReel
  );

  console.log("Selected Reel Id @#12", reels);
  console.log("selectedFile @45145");

  // ✅ This full-screen wrapper handles the scroll

  return (
    <>
    {loading ? (<><div className="h-screen flex items-center justify-center">
    <Shimmer />
  </div></>) : reels.length > 0 ? (<><div className="h-screen w-full overflow-y-scroll scrollbar-hide snap-y snap-mandatory bg-[#F6F9FB]">
            <style jsx global>{`
              .scrollbar-hide::-webkit-scrollbar {
                display: none;
              }
              .scrollbar-hide {
                -ms-overflow-style: none;
                scrollbar-width: none;
              }
            `}</style>
            <div className="max-w-xl mx-auto space-y-4 px-4">
              {reels.map((reel, index) => (
                <div
                  key={reel.post_id}
                  className="relative h-[80vh] snap-center flex justify-center items-center px-4"
                >
                  {/* Reel Video */}
                  <div
                    className={`relative h-full max-w-[500px] w-full rounded-xl overflow-hidden bg-black`}
                  >
                    <video
                      ref={(el) => (videoRefs.current[index] = el)}
                      data-index={index}
                      src={reel.post_videos[0]?.url}
                      className="w-full h-full object-cover"
                      loop
                      muted={Muted}
                      playsInline
                      autoPlay
                      onClick={() => {
                        const video = videoRefs.current[index];
                        if (video?.paused) {
                          video.play();
                          setIsPlaying(true);
                        } else {
                          video.pause();
                          setIsPlaying(false);
                        }
                      }}
                    />

                    {!isPlaying && (
                      <div
                        className="absolute inset-0 flex items-center justify-center cursor-pointer"
                        onClick={() => {
                          const video = videoRefs.current[index];
                          if (video?.paused) {
                            video.play();
                            setIsPlaying(true);
                          } else {
                            video.pause();
                            setIsPlaying(false);
                          }
                        }}
                      >
                        <Image
                          src="/assets/play.png"
                          alt="play"
                          width={60}
                          height={60}
                          className="bg-[#000000] bg-opacity-[30%] rounded-full p-4"
                        />
                      </div>
                    )}

                    {/* Bottom-left content */}
                    {reel.post_id === currentReelId && (
                      <div className="absolute bottom-0 left-0 px-4 pb-6 text-white w-[90%]">
                        {/* Profile and caption */}
                        <div className="flex items-center gap-2 mb-2">
                          <img
                            src={reel.profile_pic}
                            alt="Profile"
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <span
                            onClick={() => handleUsernameClick(reel.user_id)}
                            className="font-bold cursor-pointer"
                          >
                            {reel.username}
                          </span>
                          {reel.user_id !== MyId && (
                            <button
                              className={`ml-2 text-xs border px-4 py-1 rounded-lg ${
                                reel.is_follow === "0"
                                  ? "bg-[#452B7A] border-[#452B7A]"
                                  : "bg-transparent"
                              }`}
                              onClick={() => handleFollow(reel.user_id)}
                            >
                              {reel.is_follow === "0" ? "Follow" : "Following"}
                            </button>
                          )}
                        </div>

                        {/* Caption */}
                        <div className="text-xs text-white pointer-events-auto">
                          <p
                            className={`leading-tight ${
                              expandedCaptions[currentReelId]
                                ? ""
                                : "line-clamp-1"
                            } transition-all duration-200`}
                            style={{
                              display: "-webkit-box",
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                            }}
                          >
                            {reel.text}
                          </p>
                          {reel.text?.length > 100 && (
                            <button
                              className="text-[#ABABAB] font-medium mt-1"
                              onClick={() => toggleCaption(currentReelId)}
                            >
                              {expandedCaptions[currentReelId]
                                ? "less"
                                : "more"}
                            </button>
                          )}
                        </div>

                        {/* Date and Time */}
                        <p className="text-[10px] font-gilroy_regular pt-1">
                          {formatDateTime(reel.created_at)}
                        </p>

                        {/* Mute Button =============== */}
                        <button
                          className="absolute bottom-2 sm:-right-10 -right-7 bg-[#000000] bg-opacity-[22%] backdrop-blur-md rounded-full p-2"
                          onClick={() => setIsVolumeOn((prev) => !prev)}
                        >
                          <img
                            src={
                              isVolumeOn
                                ? "/assets/unmuted.png"
                                : "/assets/muted.png"
                            }
                            alt="mute_unmute"
                            width={15}
                            height={15}
                          />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Buttons Outside the Reel (Right Side) */}
                  {reel.post_id === currentReelId && (
                    <div className="absolute sm:right-0 right-5 md:right-6 lg:-right-3 sm:bottom-1 bottom-10 flex flex-col items-center gap-4 ">
                      <button onClick={() => handleLikeReel(reel.post_id)}>
                        <img
                          src={
                            reel.is_likes === "1"
                              ? "/assets/filled_heart.png"
                              : "/assets/reel_heart.png"
                          }
                          alt="like"
                          className="w-7 h-7 sm:bg-transparent bg-[#000000] p-1 sm:p-0 bg-opacity-[20%] rounded-full sm:rounded-none"
                        />
                        <p className="text-xs text-black">{reel.total_likes}</p>
                      </button>

                      <button
                        onClick={() =>
                          setSelectedVideo({
                            postId: reel.post_id,
                            url: reel.post_videos[0]?.url,
                          })
                        }
                      >
                        <img
                          src="/assets/reel_comment.png"
                          alt="comment"
                          className="w-7 h-7 p-1 sm:p-0 bg-[#000000] bg-opacity-[20%] sm:bg-opacity-0 rounded-full sm:rounded-none sm:bg-transparent"
                        />
                        <p className="text-xs text-black">
                          {reel.total_comments}
                        </p>
                      </button>

                      <div className="flex flex-col items-center">
                        <button
                          className="rounded-full "
                          onClick={openShareReelModal}
                        >
                          <img
                            src="/assets/reel_share.png"
                            alt="like"
                            width={10}
                            height={10}
                            className="w-7 h-7 sm:bg-transparent bg-[#000000] p-1 sm:p-0 bg-opacity-[20%] rounded-full sm:rounded-none"
                          />
                        </button>
                        <p className="text-xs text-black">{reel.total_share}</p>
                      </div>

                      <button
                        onClick={() =>
                          handleSaveReel(reel.post_id, reel.post_type)
                        }
                      >
                        <img
                          src={
                            reel.bookmark === "1"
                              ? "/assets/reel_filled_bookmark.png"
                              : "/assets/reel_bookmark.png"
                          }
                          alt="bookmark"
                          className="w-7 h-7 sm:bg-transparent bg-[#000000] p-1 sm:p-0 bg-opacity-[20%] rounded-full sm:rounded-none"
                        />
                      </button>
                      <ReportReel />
                    </div>
                  )}
                </div>
              ))}
            </div>
            {loading && <Shimmer />}
            <div ref={observerRef} style={{ height: 1 }} />
          

            {loading && <Shimmer />}
          </div></>) : (<><div className="flex flex-col items-center justify-center min-h-screen">
            <img src="/assets/NoPost.png" className="w-14 h-14" />
            <h2 className="text-base font-gilroy_semibold text-[#000000] font-semibold mt-2">
              "<TextTranslate text="No Reels"/>"
            </h2>
            <p className="text-sm font-gilroy_regular mt-1 text-center">
              <TextTranslate text="No Reels to show. Start following other users."/>
            </p>
          </div></>)}
    


      {selectedVideo && (
        <ReelComment
          videoSrc={selectedVideo.url}
          postId={selectedVideo.postId}
          onClose={() => setSelectedVideo(null)}
          onCommentSuccess={() => incrementCommentCount(currentReelId)}
        />
      )}

      {isShareReelModalVisible && (
        <ShareReelUsersList
          onShareSuccess={() => incrementShareCount(currentReelId)}
        />
      )}
    </>
  );
}

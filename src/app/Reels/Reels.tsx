"use client";
import React, { useCallback, useEffect, useState, useRef } from "react";
import useApiPost from "../hooks/postData";
import useIntersection from "../hooks/useIntersection";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import { usePathname, useRouter } from "next/navigation";
import ReelComment from "../Explore/Reel_CommentR";
import ShareReel from "./ShareReel";
import ReportReel from "./ReportReel";
import Shimmer from "./Shimmer";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import { setMenuType, setReelId } from "../store/Slice/ReelIdSlice";
import Image from "next/image";
import { showModal } from "../store/Slice/modalSlice";
import ShareReelUsersList from "./ShareReelUsersList";
import { clearSelectedReelId } from "../store/Slice/selectedReelIdSlice";
import formatTimeAgo from "../components/FormatDateTime";
import formatTimeSimple from "../components/formatUTCTime";
import formatDateTime from "../components/formatDateMonthTime";
import { setUserId } from "../store/Slice/SetUserIdForChatOpen";
import TextTranslate from "../utils/TextTranslate";
import ReelMessageOverlay from "./ReelMessageOverlay";
import {
  FiHeart,
  FiMessageCircle,
  FiBookmark,
  FiMoreHorizontal,
} from "react-icons/fi";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import { LuSend } from "react-icons/lu";
import MoreMenu from "./MoreMenu";
import ReportSuccessModal from "./ReportSuccessModal";
import BlockModal from "./BlockModal";
import { useParams } from "next/navigation";
import { store } from "../store/store";
import { showSuccessToast } from "../components/Toast/SuccessToast";
import { showErrorToast } from "../components/Toast/ErrorToast";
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
  // Inside Reels function
  const [showMessageOverlay, setShowMessageOverlay] = useState(true); // Set true to test
  const [isOverlayExpanded, setIsOverlayExpanded] = useState(false);
  const pathname = usePathname();
  const menuRef = useRef<HTMLDivElement>(null);

  const params = useParams(); // Add this
  const urlReelId = params?.id as string; // Add this - this gets the ID from URL

  const handleExpandChat = () => {
    // Redirect to the specific chat/message route
    router.push("/Messages");
  };
  const [selectedVideo, setSelectedVideo] = useState<{
    postId: string;
    url: string;
  } | null>(null);
  const [expandedCaptions, setExpandedCaptions] = useState<{
    [key: string]: boolean;
  }>({});

  const viewedReels = useRef(new Set());
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const commentMenuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Close more menu if clicking outside
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setMoreMenuOpenIndex(null);
      }

      // Close comment menu if clicking outside
      if (commentMenuRef.current && !commentMenuRef.current.contains(event.target as Node)) {
        setCommentMenuOpenIndex(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []); // Empty dependency array

  const videoRefs = useIntersection((index) => {
    const reelId = reels[index]?.post_id;

    // Only update if index actually changed
    if (index !== currentIndex) {
      setCurrentIndex(index);
      sessionStorage.setItem("reelIndex", index.toString());
    }

    if (reelId) {
      // Update URL without reloading and without adding to history
      const currentPath = window.location.pathname;
      if (!currentPath.includes(reelId)) {
        window.history.replaceState({}, '', `/Reels/${reelId}`);
      }
      sessionStorage.setItem("lastReelId", reelId);
    }

    if (reelId) {
      dispatch(
        setReelId({
          id: reelId,
          share_count: reels[index]?.total_share,
          username: reels[index]?.username,
          profile_pic: reels[index]?.profile_pic,
          user_id: reels[index]?.user_id,
        })
      );

      // Call view_reel only if not already viewed
      if (!viewedReels.current.has(reelId)) {
        viewedReels.current.add(reelId);
        postData("/view_reel", { reel_id: reelId }).catch((err) =>
          console.error("view_reel error:", err)
        );
      }
    }
  });

  // Scroll to the correct reel when reels are loaded
  useEffect(() => {
    if (reels.length > 0 && urlReelId) {
      // Find the index of the reel that matches the URL
      const index = reels.findIndex(reel => reel.post_id === urlReelId);
      if (index !== -1 && index !== currentIndex) {
        setCurrentIndex(index);

        // Scroll to that reel after a brief delay to ensure DOM is ready
        setTimeout(() => {
          const reelElements = document.querySelectorAll("[data-reel]");
          if (reelElements[index]) {
            reelElements[index].scrollIntoView({ behavior: "auto" });
          }
        }, 100);
      }
    }
  }, [reels, urlReelId]);

  useEffect(() => {
    const savedIndex = sessionStorage.getItem("reelIndex");

    if (savedIndex) {
      setCurrentIndex(Number(savedIndex));
    }
  }, []);
  useEffect(() => {
    const savedIndex = sessionStorage.getItem("reelIndex");

    if (savedIndex && reels.length > Number(savedIndex)) {
      const reelElements = document.querySelectorAll("[data-reel]");
      const target = reelElements[Number(savedIndex)];

      if (target) {
        target.scrollIntoView({ behavior: "auto" });
      }
    }
  }, [reels]);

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

  // Update shadow color when current reel changes
  useEffect(() => {
    const video = videoRefs.current[currentIndex];
    if (video) {
      detectVideoColor(video);
    }
  }, [currentIndex]);

  const dispatch = useAppDispatch();
  const router = useRouter();
  const MyId = Cookies.get("USERID");
  const reelShare = useAppSelector((state) => state.ReelId.share_count);
  console.log("Share count @#1", reelShare);
  const selectedReelId = useAppSelector((state) => state.SelectedReelId.id);
  const [shadowColor, setShadowColor] = useState("rgba(255,255,255,0.35)");
  const [isVolumeOn, setIsVolumeOn] = useState(false);

  const [isDarkTheme, setIsDarkTheme] = useState(false);

  useEffect(() => {
    const checkTheme = () => {
      setIsDarkTheme(document.documentElement.classList.contains("dark"));
    };

    checkTheme();

    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  // Replace the detectVideoColor function with this smoother version
  const detectVideoColor = (video: HTMLVideoElement) => {
    try {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      canvas.width = 50;
      canvas.height = 50;

      ctx?.drawImage(video, 0, 0, 50, 50);

      const data = ctx?.getImageData(0, 0, 50, 50).data;

      let r = 0,
        g = 0,
        b = 0;

      for (let i = 0; i < data!.length; i += 4) {
        r += data![i];
        g += data![i + 1];
        b += data![i + 2];
      }

      r = r / (data!.length / 4);
      g = g / (data!.length / 4);
      b = b / (data!.length / 4);

      if (isDarkTheme) {
        setShadowColor(
          `rgba(${Math.min(r + 40, 255)},${Math.min(g + 40, 255)},${Math.min(b + 40, 255)},0.5)`
        );
      } else {
        setShadowColor(
          `rgba(${r},${g},${b},0.45)`
        );
      }
    } catch (e) {
      console.warn(
        "Cannot detect video color due to cross-origin restrictions",
        e
      );

      // ✅ Use a default color that doesn't cause flicker
      setShadowColor(
        isDarkTheme
          ? "rgba(255,255,255,0.2)"
          : "rgba(0,0,0,0.2)"
      );
    }
  };



  const [videoLoaded, setVideoLoaded] = useState<{ [key: string]: boolean }>({});

  // Add this function to handle video load
  const handleVideoLoaded = (postId: string) => {
    setVideoLoaded(prev => ({ ...prev, [postId]: true }));
  };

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
  useEffect(() => {
    const fetchInitialReel = async () => {
      const idToFetch = urlReelId || selectedReelId;

      if (idToFetch) {
        try {
          setLoading(true);
          const response = await postData("/get_user_post_details", {
            post_id: idToFetch,
          });
          const reel = response?.post_details;
          if (reel) {
            setReels([reel]);

            // ✅ Make sure username is included
            dispatch(
              setReelId({
                id: reel.post_id,
                share_count: reel.total_share,
                username: reel.username,     // ✅ This is important
                profile_pic: reel.profile_pic,
                user_id: reel.user_id,       // ✅ This is important
              })
            );

            setCurrentIndex(0);
          }
        } catch (error) {
          showErrorToast("Failed to load the selected reel");
        } finally {
          setLoading(false);
          setInitialReelLoaded(true);
        }
      } else {
        setInitialReelLoaded(true);
      }
    };

    fetchInitialReel();
  }, [urlReelId, selectedReelId]);
  const reduxReelId = useAppSelector((state) => state.ReelId.id);
  // Use URL param first, fallback to Redux
  const effectiveReelId = urlReelId || reduxReelId;
  // Replace the scrollToReel function with a smoother version
  const scrollToReel = (direction: "up" | "down") => {
    const nextIndex = direction === "down" ? currentIndex + 1 : currentIndex - 1;
    const reel = document.querySelectorAll("[data-reel]");

    if (reel[nextIndex]) {
      // Use requestAnimationFrame for smoother scrolling
      requestAnimationFrame(() => {
        reel[nextIndex].scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });

      const nextReelId = reels[nextIndex]?.post_id;
      if (nextReelId) {
        window.history.replaceState({}, '', `/Reels/${nextReelId}`);
      }
    }
  };
  // Sync URL with current reel when component mounts or reels change

  useEffect(() => {
    if (reels[currentIndex]) {
      const reel = reels[currentIndex];
      window.history.replaceState({}, '', `/Reels/${reel.post_id}`);

      dispatch(setReelId({
        id: reel.post_id,
        share_count: Number(reel.total_share),
        username: reel.username,
        profile_pic: reel.profile_pic,
        user_id: reel.user_id,
      }));
    }
  }, [currentIndex, dispatch]);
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
      // Remove reels that are already in state
      const prevIds = new Set(reels.map(r => r.post_id));
      newReels = newReels.filter((r: { post_id: any }) => !prevIds.has(r.post_id));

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
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          fetchReels();
        }
      },
      {
        threshold: 0.5,
      }
    );

    const current = observerRef.current;

    if (current) observer.observe(current);

    return () => {
      if (current) observer.unobserve(current);
    };
  }, [fetchReels, hasMore, loading]);

  const handleLikeReel = async (reelId: string) => {
    const target = reels.find((r) => r.post_id === reelId);
    if (!target) return;

    const isCurrentlyLiked = target.is_likes === "1";
    const successMessage = isCurrentlyLiked ? "Reel Unliked" : "Reel Liked";

    // Dynamic subline
    const successSubline = isCurrentlyLiked
      ? "Like removed from this reel."
      : "You liked this reel.";

    // 1. Optimistic UI Update
    setReels((prev) =>
      prev.map((r) =>
        r.post_id === reelId
          ? {
            ...r,
            is_likes: r.is_likes === "1" ? "0" : "1",
            total_likes:
              r.is_likes === "1"
                ? String(Math.max(0, Number(r.total_likes) - 1))
                : String(Number(r.total_likes) + 1),
          }
          : r
      )
    );

    try {
      // 2. API Call
      await postData("/like_reel", { reel_id: reelId });
      showSuccessToast(successMessage, successSubline);
    } catch (error) {
      // 3. Rollback on failure
      setReels((prev) =>
        prev.map((r) => (r.post_id === reelId ? target : r))
      );
      showErrorToast("Failed to update like", "Something went wrong.");
    }
  };

  const handleSaveReel = async (reelId: string, type: string) => {
    const target = reels.find((r) => r.post_id === reelId);
    if (!target) return;

    const isCurrentlySaved = target.bookmark === "1";
    const successMessage = isCurrentlySaved ? "Reel Unsaved" : "Reel Saved";

    // Dynamic subline
    const successSubline = isCurrentlySaved
      ? "Removed from your bookmarks."
      : "Added to your bookmarks.";

    // 1. Optimistic UI Update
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

    try {
      // 2. API Call
      await postData("/bookmark_post", { post_id: reelId, type });
      showSuccessToast(successMessage, successSubline);
    } catch (error) {
      // 3. Rollback on failure
      setReels((prev) =>
        prev.map((r) => (r.post_id === reelId ? target : r))
      );
      showErrorToast("Failed to save reel", "Something went wrong.");
    }
  };

  const handleFollow = async (userId: string) => {
    const target = reels.find((r) => r.user_id === userId);
    if (!target) return;

    const isCurrentlyFollowing = target.is_follow === "1";
    const successMessage = isCurrentlyFollowing ? "Unfollowed" : "Following";

    // Dynamic subline
    const successSubline = isCurrentlyFollowing
      ? "You have unfollowed this user."
      : "You are now following this user.";

    // 1. Optimistic UI Update
    setReels((prev) =>
      prev.map((r) =>
        r.user_id === userId
          ? { ...r, is_follow: r.is_follow === "1" ? "0" : "1" }
          : r
      )
    );

    try {
      // 2. API Call
      await postData("/follow", { to_user: userId });
      showSuccessToast(successMessage, successSubline);
    } catch (error) {
      // 3. Rollback on failure
      setReels((prev) =>
        prev.map((r) => (r.user_id === userId ? { ...r, is_follow: isCurrentlyFollowing ? "1" : "0" } : r))
      );
      showErrorToast("Failed to update follow", "Something went wrong.");
    }
  };

  const toggleCaption = (id: string) => {
    setExpandedCaptions((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // To open reel from chat
  const handleUsernameClick = (user: any) => {
    if (!user?.username) {
      console.error("Username missing:", user);
      return;
    }
    router.push(`/Profile/${user.username}`);
  };
  const currentReelId = useAppSelector((state) => state.ReelId.id);
  console.log("ffffffffffffffffff", currentReelId);


  console.log("Current Reel Index @#1", currentIndex);

  const openShareReelModal = (reel: ReelType) => {
    setShareReelId(reel.post_id);
    dispatch(showModal("ShareReel"));
  };
  console.log("Selected Reel Id @#12", reels);
  console.log("selectedFile @45145");

  // ✅ This full-screen wrapper handles the scroll
  const [moreMenuOpenIndex, setMoreMenuOpenIndex] = useState<number | null>(null);
  const [commentMenuOpenIndex, setCommentMenuOpenIndex] = useState<number | null>(null);
  const [shareReelId, setShareReelId] = useState<string | null>(null);
  const modals = useAppSelector((state) => state.modals);

  // Preload adjacent videos for smoother scrolling
  useEffect(() => {
    if (reels.length === 0) return;

    const preloadVideo = (index: number) => {
      if (index >= 0 && index < reels.length) {
        const video = videoRefs.current[index];
        if (video && !videoLoaded[reels[index]?.post_id]) {
          video.load();
        }
      }
    };

    // Preload next and previous videos
    preloadVideo(currentIndex - 1);
    preloadVideo(currentIndex + 1);
  }, [currentIndex, reels, videoLoaded]);

  // Handle hashtag click
  const handleHashtagClick = (hashtagName: string) => {
    const cleanTagName = hashtagName.replace(/^#/, '');
    const encodedTagName = encodeURIComponent(cleanTagName);
    router.push(`/Hashtag/${encodedTagName}`);
  };

  return (
    <>
      {loading && reels.length === 0 ? (
        <>
          <div className="h-screen flex items-center justify-center">
            <Shimmer />
          </div>
        </>
      ) : reels.length > 0 ? (<>
        <div className="h-[100dvh] w-full overflow-y-scroll overflow-x-visible scrollbar-hide snap-y snap-mandatory  bg-[var(--bg-primary)] flex justify-center relative"><style jsx global>{`
              .scrollbar-hide::-webkit-scrollbar {
                display: none;
              }
              .scrollbar-hide {
                -ms-overflow-style: none;
                scrollbar-width: none;
              }
            `}</style>
          <div className="w-full max-w-6xl mx-auto flex flex-col items-center gap-0 md:gap-20 md:py-20 overflow-visible relative">
            {reels.map((reel, index) => (
              <div
                key={`${reel.post_id}-${index}`}
                data-reel
                ref={index === reels.length - 1 ? observerRef : null}
                className="relative h-[100dvh] w-full snap-center flex justify-center xl:justify-center md:justify-start items-center md:pl-8 lg:pl-20 md:w-[850px] lg:w-[980px]"  >  {/* Reel Video Container */}
                <div
                  className="relative h-[100dvh] md:h-[97vh] w-full max-w-[500px] lg:max-w-[520px] rounded-none md:rounded-xl overflow-hidden md:overflow-visible z-10"

                >
                  {/* Glow background for desktop */}
                  {/* Glow background for desktop with smooth transition */}

                  {/* Glow background - only on desktop, positioned behind the video */}
                  <div
                    className="hidden md:block absolute -inset-10 rounded-3xl blur-3xl opacity-60 dark:opacity-30 -z-10 transition-all duration-500"
                    style={{ background: shadowColor }}
                  />
                  <video
                    onLoadedData={(e) => {
                      detectVideoColor(e.currentTarget);
                      handleVideoLoaded(reel.post_id);
                    }}
                    ref={(el) => { videoRefs.current[index] = el }}
                    data-index={index}
                    src={reel.post_videos[0]?.url}
                    className="w-full h-full object-cover rounded-[5px] relative z-10 transition-opacity duration-300"
                    style={{
                      opacity: videoLoaded[reel.post_id] ? 1 : 0,
                    }}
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

                  {!videoLoaded[reel.post_id] && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[var(--bg-primary)] z-10">
                      <div className="w-10 h-10 border-4 border-[var(--text-primary)] border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}
                  {!isPlaying && (
                    <div
                      className="absolute inset-0 flex flex-col items-center justify-center gap-3 cursor-pointer z-20"
                      onClick={() => {
                        const video = videoRefs.current[index];
                        if (video) {
                          video.play();
                          setIsPlaying(true);
                        }
                      }}
                    >
                      {/* Mute button above play */}
                      <button
                        className="bg-black/40 backdrop-blur-md rounded-full p-2 md:hidden"
                        onClick={(e) => {
                          e.stopPropagation();

                          const video = videoRefs.current[index];

                          if (video) {
                            video.muted = !isVolumeOn;

                            // keep video paused
                            video.pause();
                            setIsPlaying(true); // hide pause overlay
                          }

                          setIsVolumeOn((prev) => !prev);
                        }}
                      >
                        <img
                          src={isVolumeOn ? "/assets/unmuted.png" : "/assets/muted.png"}
                          alt="mute"
                          width={16}
                          height={16}
                          className="invert img-theme "
                        />
                      </button>

                      {/* Play button */}
                      <Image
                        src="/assets/play.png"
                        alt="play"
                        width={60}
                        height={60}
                        className="bg-black/40 bg-opacity-[30%] rounded-full p-4"
                      />

                    </div>
                  )}

                  {/* Mute Button */}
                  <button
                    className="absolute right-4 bottom-24 md:bottom-6 bg-black/40 backdrop-blur-md rounded-full p-2 z-20 hidden md:block"
                    onClick={() => setIsVolumeOn((prev) => !prev)}
                  >
                    <img
                      src={isVolumeOn ? "/assets/unmuted.png" : "/assets/muted.png"}
                      alt="mute_unmute"
                      width={15}
                      height={15}
                      className="invert img-theme"
                    />
                  </button>

                  {/* LEFT SIDE CONTENT - Inside video for mobile, outside for desktop */}
                  {index === currentIndex && (
                    <>
                      {/* Helper to highlight hashtags */}
                      {(() => {
                        const renderCaption = (text: string, hashtagColor: string) => {
                          if (!text) return null;
                          return text.split(/(\s+)/).map((part, i) => {
                            if (part.startsWith("#")) {
                              return (
                                <span
                                  key={i}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleHashtagClick(part);
                                  }}
                                  style={{ color: hashtagColor, cursor: "pointer" }}
                                  className="hover:underline"
                                >
                                  {part}
                                </span>
                              );
                            }
                            return part;
                          });
                        };

                        return (
                          <>
                            {/* Mobile: Inside video at bottom */}
                            {/* Mobile: Inside video right side */}
                            {/*   <div className="absolute bottom-20 left-3 right-20 text-white block xl:hidden z-20"> */}
                            <div className="absolute right-20 left-3  bottom-20   md:hidden z-20 bg-transparent">
                              {/* Buttons content remains the same */}

                              <div className="flex items-center gap-2 mb-2">
                                <img
                                  src={reel.profile_pic}
                                  alt="Profile"
                                  className="w-9 h-9 rounded-full object-cover border border-white/20"
                                />
                                <span
                                  onClick={() => handleUsernameClick(reel)}
                                  className="font-bold text-xs cursor-pointer text-white sm:text-[var(--text-primary)] "
                                >
                                  {reel.username}
                                </span>
                                <span className="text-[#6B7280] text-xs">•</span>
                                {reel.user_id !== MyId && (
                                  <button
                                    className="text-[#0095F6] text-xs font-bold hover:text-white transition"
                                    onClick={() => handleFollow(reel.user_id)}
                                  >
                                    {reel.is_follow === "0" ? "Follow" : "Following"}
                                  </button>
                                )}
                              </div>

                              <div className="text-white sm:text-[#6B7280] text-xs pointer-events-auto leading-snug pr-2">
                                <div
                                  className={`${expandedCaptions[reel.post_id] ? "" : "line-clamp-2"} cursor-pointer`}
                                  onClick={() => reel.text?.length > 60 && toggleCaption(reel.post_id)}
                                >
                                  {/* We pass 'currentColor' so that renderCaption uses the color 
                                    defined by the Tailwind classes on the parent div 
                                  */}
                                  <p>{renderCaption(reel.text, "currentColor")}</p>
                                </div>

                                {reel.text?.length > 60 && (
                                  <button
                                    className="text-white sm:text-[var(--text-secondary)] font-semibold mt-1 text-xs"
                                    onClick={() => toggleCaption(reel.post_id)}
                                  >
                                    {expandedCaptions[reel.post_id] ? "less" : "more"}
                                  </button>
                                )}
                              </div>

                              <p className="text-[8px] text-white font-medium mt-1 uppercase tracking-wider">
                                {formatDateTime(reel.created_at)}
                              </p>
                            </div>

                            {/* Desktop: Outside video bottom-left */}
                            <div className="absolute left-[-260px] bottom-0 px-4 pb-2 text-[var(--text-primary)] w-[260px] hidden xl:flex flex-col items-start animate-fade-in z-20">
                              <div className="flex items-center gap-2 mb-2">
                                <img
                                  src={reel.profile_pic}
                                  alt="Profile"
                                  className="w-9 h-9 rounded-full object-cover border border-[var(--border-color)]"
                                />
                                <span
                                  onClick={() => handleUsernameClick(reel)}
                                  className="font-bold text-sm cursor-pointer "
                                >
                                  {reel.username}
                                </span>
                                <span className="text-[var(--text-secondary)]">•</span>
                                {reel.user_id !== MyId && (
                                  <button
                                    className="text-blue-600 text-sm font-medium hover:text-[var(--text-primary)] transition"
                                    onClick={() => handleFollow(reel.user_id)}
                                  >
                                    {reel.is_follow === "0" ? "Follow" : "Following"}
                                  </button>
                                )}
                              </div>

                              <div className="text-[14px] text-[var(--text-primary)] pointer-events-auto leading-snug">
                                <div
                                  className={`${expandedCaptions[reel.post_id] ? "" : "line-clamp-2"} cursor-pointer`}
                                  onClick={() => reel.text?.length > 80 && toggleCaption(reel.post_id)}
                                >
                                  <p>{renderCaption(reel.text, "var(--text-secondary)")}</p>
                                </div>
                                {reel.text?.length > 80 && (
                                  <button
                                    className="text-[var(--text-secondary)] font-semibold mt-1"
                                    onClick={() => toggleCaption(reel.post_id)}
                                  >
                                    {expandedCaptions[reel.post_id] ? "less" : "more"}
                                  </button>
                                )}
                              </div>

                              <p className="text-[10px] text-[var(--text-secondary)] font-medium mt-2 uppercase tracking-wider">
                                {formatDateTime(reel.created_at)}
                              </p>
                            </div>
                          </>
                        );
                      })()}
                    </>
                  )}

                  {/* ACTION BUTTONS - Inside video for mobile, outside for desktop */}
                  {index === currentIndex && (
                    <>
                      {/* Mobile: Inside video right side - Hardcoded white for visibility on video */}
                      <div className="absolute right-3 bottom-20 flex flex-col items-center gap-2 md:hidden z-20">
                        {/* Like Button */}
                        <div className="group relative flex flex-col items-center">
                          <button
                            onClick={() => handleLikeReel(reel.post_id)}
                            className="p-1 text-white hover:opacity-70 transition-transform active:scale-125"
                          >
                            {reel.is_likes === "1"
                              ? <FiHeart size={24} fill="#FF3040" color="#FF3040" />
                              : <FiHeart size={24} />}
                          </button>
                          <p className="text-[10px] font-semibold text-white -mt-1">{reel.total_likes}</p>
                        </div>

                        {/* Comment Button */}
                        <div className="group relative flex flex-col items-center">
                          <button
                            onClick={() => {
                              setCommentMenuOpenIndex(commentMenuOpenIndex === index ? null : index);
                            }}
                            className="p-1 text-white hover:opacity-70 transition"
                          >
                            <FiMessageCircle size={24} />
                          </button>

                          <p className="text-[10px] font-semibold text-white -mt-1">
                            {reel.total_comments}
                          </p>

                          {commentMenuOpenIndex === index && (
                            <div ref={commentMenuRef} className="absolute left-full ml-3 top-0 z-[9999] lg:right-full lg:left-auto lg:mr-3">
                              <ReelComment
                                videoSrc={reel.post_videos[0]?.url}
                                postId={reel.post_id}
                                onClose={() => setCommentMenuOpenIndex(null)}
                                onCommentSuccess={() =>
                                  currentReelId && incrementCommentCount(currentReelId)
                                }
                                isMuted={false}
                                onMuteToggle={() => { }}
                              />
                            </div>
                          )}
                        </div>

                        {/* Share Button */}
                        <div className="group relative flex flex-col items-center">
                          <button
                            onClick={() => openShareReelModal(reel)}
                            className="p-1 text-white hover:opacity-70 transition"
                          >
                            <LuSend size={24} />
                          </button>
                          <p className="text-[10px] font-semibold text-white -mt-1">{reel.total_share}</p>
                        </div>

                        {/* Save Button */}
                        <div className="group relative flex flex-col items-center">
                          <button
                            onClick={() => handleSaveReel(reel.post_id, reel.post_type)}
                            className="p-1 text-white hover:opacity-70 transition"
                          >
                            {reel.bookmark === "1" ? <FiBookmark size={24} fill="white" /> : <FiBookmark size={24} />}
                          </button>
                        </div>

                        {/* More Button */}
                        {/* More Button */}
                        <div className="group relative flex flex-col items-center mb-2">
                          <button
                            className="p-2 text-white hover:opacity-70 transition"
                            onClick={() => {
                              // ✅ Set the username and user_id in Redux before opening the modal
                              console.log("Setting username in Redux:", reel.username); // Debug log
                              dispatch(setReelId({
                                id: reel.user_id,
                                username: reel.username,      // ✅ This is important
                                share_count: reel.total_share,
                                profile_pic: reel.profile_pic,
                                user_id: reel.user_id,
                              }));
                              dispatch(setMenuType("more"));
                              setMoreMenuOpenIndex(moreMenuOpenIndex === index ? null : index);
                            }}
                          >
                            <FiMoreHorizontal size={26} />
                          </button>

                          {moreMenuOpenIndex === index && (
                            <div ref={moreMenuRef} className="absolute right-full -top-2 -translate-y-1/2 z-[9999]">
                              <MoreMenu onClose={() => setMoreMenuOpenIndex(null)} />
                            </div>
                          )}
                        </div>

                        {/* User Profile Thumbnail */}
                        <div className="rounded-[3px] overflow-hidden w-7 h-7 border border-white/20 mt-4 hover:scale-110 transition cursor-pointer">
                          <img
                            src={reel.profile_pic}
                            className="w-full h-full object-cover cursor-pointer"
                            alt="user"
                            onClick={() => handleUsernameClick(reel)}
                          />
                        </div>
                      </div>

                      {/* Desktop: Outside video bottom-right - Using themed variables */}
                      <div className="absolute right-[-70px] bottom-0 hidden md:flex flex-col items-center gap-2 z-20">
                        {/* Like Button */}
                        <div className="group relative flex flex-col items-center">
                          <button
                            onClick={() => handleLikeReel(reel.post_id)}
                            className="pt-2 text-[var(--text-primary)]  transition-transform active:scale-125"
                          >
                            {reel.is_likes === "1"
                              ? <img
                                src="/assets/filled_heart.png"
                                alt="Snapta"
                                className=" w-6 h-6"
                              />
                              : <img
                                src="/assets/reelheart.png"
                                alt="Snapta"
                                className="img-theme w-6 h-6"
                              />}
                          </button>

                          <div className="absolute left-[35px] top-[40px] -translate-y-1/2 hidden group-hover:block bg-[var(--bg-secondary)] text-[var(--text-primary)] text-[12px] font-normal py-0.5 px-2 border border-[var(--border-color)]/80 rounded-[2px] shadow-xl whitespace-nowrap z-50 pointer-events-none">
                            Like
                          </div>

                          <p className="text-xs font-semibold text-[var(--text-primary)]">{reel.total_likes}</p>
                        </div>

                        {/* Comment Button */}
                        <div className="group relative flex flex-col items-center">
                          <button
                            onClick={() => {
                              setCommentMenuOpenIndex(commentMenuOpenIndex === index ? null : index);
                            }}
                            className="pt-2 text-[var(--text-primary)]  transition"
                          >
                            <img
                              src="/assets/reelcomment.png"
                              alt="Snapta"
                              className="img-theme w-6 h-6"
                            />
                          </button>
                          <div
                            className={`absolute left-[35px] top-[40px] -translate-y-1/2 
            ${commentMenuOpenIndex === index ? "hidden" : "hidden group-hover:block"} 
            bg-[var(--bg-secondary)] text-[var(--text-primary)] text-[12px] font-normal py-0.5 px-2 border border-[var(--border-color)]/80 
            rounded-[2px] shadow-xl whitespace-nowrap z-50 pointer-events-none`}
                          > Comment
                          </div>
                          <p className="text-xs font-semibold text-[var(--text-primary)]">{reel.total_comments}</p>
                          {commentMenuOpenIndex === index && (
                            <div ref={commentMenuRef} className="absolute left-full ml-3 top-0 z-[9999] lg:right-full lg:left-auto lg:mr-3">
                              <ReelComment
                                videoSrc={reel.post_videos[0]?.url}
                                postId={reel.post_id}
                                onClose={() => setCommentMenuOpenIndex(null)}
                                onCommentSuccess={() => currentReelId && incrementCommentCount(currentReelId)}
                                isMuted={false}
                                onMuteToggle={() => { }}
                              />
                            </div>
                          )}
                        </div>

                        {/* Share Button */}
                        <div className="group relative flex flex-col items-center">
                          <button
                            onClick={() => openShareReelModal(reel)}
                            className="pt-2 text-[var(--text-primary)]  transition"
                          >
                            <img
                              src="/assets/reelsend.png"
                              alt="Snapta"
                              className="img-theme w-6 h-6"
                            />
                          </button>
                          <div className="absolute left-[35px] top-[40px] -translate-y-1/2 hidden group-hover:block bg-[var(--bg-secondary)] text-[var(--text-primary)] text-[12px] font-normal py-0.5 px-2 border border-[var(--border-color)]/80 rounded-[2px] shadow-xl whitespace-nowrap z-50 pointer-events-none">
                            Share
                          </div>
                          <p className="text-xs font-semibold text-[var(--text-primary)]">{reel.total_share}</p>
                        </div>

                        {/* Save Button */}
                        <div className="group relative flex flex-col items-center">
                          <button
                            onClick={() => handleSaveReel(reel.post_id, reel.post_type)}
                            className="p-2 text-[var(--text-primary)] transition"
                          >
                            {reel.bookmark === "1" ? <img
                              src="/assets/filled_save.png"
                              alt="Snapta"
                              className="img-theme w-6 h-6"
                            /> : <img
                              src="/assets/reelsave.png"
                              alt="Snapta"
                              className="img-theme w-6 h-6"
                            />}
                          </button>
                          <div className="absolute left-[35px] top-[40px] -translate-y-1/2 hidden group-hover:block bg-[var(--bg-secondary)] text-[var(--text-primary)] text-[12px] font-normal py-0.5 px-2 border border-[var(--border-color)]/80 rounded-[2px] shadow-xl whitespace-nowrap z-50 pointer-events-none">
                            Save
                          </div>
                        </div>

                        {/* More Button */}
                        {/* More Button - Desktop */}
                        <div className="group relative flex flex-col items-center">
                          <button
                            className="p-2 text-[var(--text-primary)] transition"
                            onClick={() => {
                              // ✅ Set the username and user_id in Redux before opening the modal
                              console.log("Setting username in Redux:", reel.username); // Debug log
                              dispatch(setReelId({
                                id: reel.user_id,
                                username: reel.username,      // ✅ This is important
                                share_count: reel.total_share,
                                profile_pic: reel.profile_pic,
                                user_id: reel.user_id,
                              }));
                              dispatch(setMenuType("more"));
                              setMoreMenuOpenIndex(moreMenuOpenIndex === index ? null : index);
                            }}
                          >
                            <FiMoreHorizontal size={26} />
                          </button>

                          {moreMenuOpenIndex === index && (
                            <div ref={moreMenuRef} className="absolute bottom-full left-0 md:left-auto md:right-0 lg:left-0 z-[9999]">
                              <MoreMenu onClose={() => setMoreMenuOpenIndex(null)} />
                            </div>
                          )}

                          <div className="absolute -right-[35px] top-[40px] -translate-y-1/2 hidden group-hover:block bg-[var(--bg-secondary)] text-[var(--text-primary)] text-[12px] font-normal py-0.5 px-2 border border-[var(--border-color)]/80 rounded-[2px] shadow-xl whitespace-nowrap z-50 pointer-events-none">
                            More
                          </div>
                        </div>

                        {/* User Profile Thumbnail */}
                        <div className="mt-6 rounded-[3px] overflow-hidden w-8 h-8 border border-[var(--border-color)] hover:scale-105 transition cursor-pointer">
                          <img
                            src={reel.profile_pic}
                            className="w-full h-full object-cover cursor-pointer"
                            alt="user"
                            onClick={() => handleUsernameClick(reel)}
                          />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Scroll Buttons */}
          <div className="hidden md:flex fixed right-8 top-1/2 -translate-y-1/2 flex-col gap-4 z-0">
            <button
              onClick={() => scrollToReel("up")}
              className="bg-[var(--bg-secondary)]/70 backdrop-blur-md text-[var(--text-primary)] w-14 h-14 rounded-full shadow-[0_0_15px_rgba(0,0,0,0.1)] flex items-center justify-center border border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_90%)] transition-all active:scale-90"
            >
              <IoIosArrowUp className="w-7 h-7 font-light" />
            </button>

            <button
              onClick={() => scrollToReel("down")}
              className="bg-[var(--bg-secondary)]/70 backdrop-blur-md text-[var(--text-primary)] w-14 h-14 rounded-full shadow-[0_0_15px_rgba(0,0,0,0.1)] flex items-center justify-center border border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_90%)] transition-all active:scale-90"
            >
              <IoIosArrowDown className="w-7 h-7 font-light" />
            </button>
          </div>

          {loading && <Shimmer />}
          {/* <div ref={observerRef} style={{ height: 1 }} /> */}
        </div>

        {/* Place overlay OUTSIDE the main scroll container at the very end of the fragment */}
        {reels[currentIndex] && (
          <div className="fixed bottom-24 right-2 sm:right-4 md:right-6 z-[9999] max-w-[95vw]">
            <ReelMessageOverlay />
          </div>
        )}
      </>) : (<><div className="flex flex-col items-center justify-center min-h-screen">
        <img src="/assets/NoPost.png" className="w-14 h-14" />
        <h2 className="text-base font-gilroy_semibold text-[#000000] font-semibold mt-2">
          "<TextTranslate text="No Reels" />"
        </h2>
        <p className="text-sm font-gilroy_regular mt-1 text-center">
          <TextTranslate text="No Reels to show. Start following other users." />
        </p>
      </div></>)}


      {modals.ShareReel && shareReelId && (
        <ShareReelUsersList
          reelId={shareReelId}
          onShareSuccess={() => incrementShareCount(shareReelId)}
        />
      )}
      {modals.ReelReportText && <ReportReel />}
      <ReportSuccessModal />
      <BlockModal />
    </>
  );
}
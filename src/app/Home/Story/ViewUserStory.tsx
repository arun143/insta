import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import EmojiPicker, { Emoji } from "emoji-picker-react";
import Cookies from "js-cookie";
import { useGetAllStoryQuery } from "../../store/api/GetStoryByUser";
import useApiPost from "@/app/hooks/postData";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import formatStoryTimeAgo from "@/app/components/StoryFormatTime";
import { useAppDispatch, useAppSelector } from "@/app/hooks/hooks";
import { hideModal, showModal } from "@/app/store/Slice/modalSlice";
import { setCurrentStory } from "../../store/Slice/currentStorySlice";
import Image from "next/image";
import { setUserId } from "@/app/store/Slice/SetUserIdForChatOpen";
import { useTranslateText } from "@/app/hooks/useTranslate";
// import useApiPost from "@/app/hooks/postData";

function StoryViewer({
  initialUserIndex,
  initialStoryIndex,
}: {
  initialUserIndex: number;
  initialStoryIndex: number;
}) {
  const token = Cookies.get("Snapta_auth_token");
  const { data: UsersStoryData, refetch,isFetching } = useGetAllStoryQuery({
    token: token || "",
  });
  const { data, loading, postData } = useApiPost();
  const storyData = UsersStoryData?.story || [];
  const router = useRouter();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [isMediaLoaded,setIsMediaLoaded] = useState(false);
  const translate = useTranslateText();

  const [currentUserIndex, setCurrentUserIndex] = useState(
    initialUserIndex || 0
  );
  const [currentStoryIndex, setCurrentStoryIndex] = useState(
    initialStoryIndex || 0
  );
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef(null);
  const progressRef = useRef(0);
  const [volume, setVolume] = useState(false);
  const videoRef = useRef(null);

  const currentUser = storyData[currentUserIndex];
  const currentStories = currentUser?.story_image || [];
  const currentStory = currentStories[currentStoryIndex];

  // To open Share Story Modal
  const dispatch = useAppDispatch();
  const openShareStoryModal = () => {
    dispatch(showModal("ShareStory"));
  };
  const isShareStoryOpen = useAppSelector((state) => state.modals.ShareStory);

  function onClose() {
    dispatch(hideModal("ViewOtherUsersStory"));
  }

  console.log("setCurrentStory 3#2", isShareStoryOpen);

  useEffect(() => {
    dispatch(setCurrentStory(currentStory));
  });

  const nextStory = () => {
    if (currentStoryIndex < currentStories.length - 1) {
      setCurrentStoryIndex((prev) => prev + 1);
    } else if (currentUserIndex < storyData.length - 1) {
      setCurrentUserIndex((prev) => prev + 1);
      setCurrentStoryIndex(0);
    } else {
      onClose();
    }
  };

  const prevStory = () => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex((prev) => prev - 1);
    } else if (currentUserIndex > 0) {
      setCurrentUserIndex((prev) => prev - 1);
      const previousUserStories =
        storyData[currentUserIndex - 1]?.story_image || [];
      setCurrentStoryIndex(previousUserStories.length - 1);
    }
  };
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = !volume;
    }
  }, [volume, currentStoryIndex, currentUserIndex]);

  // Like Story
  const [isLike, setIsLike] = useState(0);

  const [isLiked, setIsLiked] = useState(currentStory?.is_like === "1");

  const handleLikeStory = async (storyId: number) => {
    const prevLiked = isLiked;
    setIsLiked(!prevLiked); // Optimistically toggle

    try {
      const response = await postData("/like_story", { story_id: storyId });
      refetch(); // Refresh data if needed
    } catch (error: any) {
      setIsLiked(prevLiked); // Revert if failed
      toast.error("Failed to update like.");
    }
  };

  const [isHovered, setIsHovered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  // Handle story progression with hover pause
  useEffect(() => {
    if (!currentStory && isShareStoryOpen) return;

    // Reset progress only when story changes
    clearInterval(intervalRef.current);
    setProgress(0);
    progressRef.current = 0;

    const storyDuration = currentStory?.type === "video" ? 5000 : 3000;
    const step = 100 / (storyDuration / 100); // 100ms steps

    const startProgress = () => {
      intervalRef.current = setInterval(() => {
        if (!isHovered && isPlaying && !isShareStoryOpen && isMediaLoaded) {
          progressRef.current += step;
          if (progressRef.current >= 100) {
            progressRef.current = 100;
            setProgress(100);
            clearInterval(intervalRef.current);
            nextStory();
          } else {
            setProgress(progressRef.current);
          }
        }
      }, 100);
    };

    startProgress();

    // Cleanup
    return () => clearInterval(intervalRef.current);
  }, [
    currentStoryIndex,
    currentUserIndex,
    isPlaying,
    currentStory,
    isShareStoryOpen,
    isMediaLoaded
  ]);

  useEffect(() => {
    if (!currentStory && isShareStoryOpen) return;

    // Reset progress only when story changes
    clearInterval(intervalRef.current);

    const storyDuration = currentStory?.type === "video" ? 5000 : 3000;
    const step = 100 / (storyDuration / 100); // Progress step per interval

    // Progress function
    const startProgress = () => {
      intervalRef.current = setInterval(() => {
        if (!isHovered && isPlaying && !isShareStoryOpen && isMediaLoaded) {
          progressRef.current += step;
          setProgress(progressRef.current);
          if (progressRef.current >= 100) {
            clearInterval(intervalRef.current);
            nextStory();
          }
        }
      }, 100);
    };

    // Start progress only if not hovered
    if (!isHovered && !isFetching) {
      startProgress();
    }

    // Cleanup interval on unmount or when story changes
    return () => clearInterval(intervalRef.current);
  }, [
    currentStoryIndex,
    currentUserIndex,
    isHovered,
    isFetching,
    isPlaying,
    currentStory,
    isShareStoryOpen,
    isMediaLoaded
  ]);

  // To play volume initially
  useEffect(() => {
    setVolume(true);
  }, [currentStory?.url]);

  // To pause the video when hovered
  useEffect(() => {
    if (!videoRef.current) return;

    if (isHovered) {
      videoRef.current.pause();
    } else {
      if (isPlaying) {
        videoRef.current.play().catch((err) => {
          // Handle play error if needed (e.g., autoplay restrictions)
          console.warn("Video play failed:", err);
        });
      }
    }
  }, [isHovered, isPlaying]);

  // Example usage in your component
  const handleUsernameClick = (userId: string) => {
    setSelectedUserId(userId);
    // Cookies.set("user_id",userId)
    dispatch(setUserId(userId));

    router.push("/Profile");
  };

  useEffect(() => {
    if (currentStory) {
      handleViewStory(currentStory.story_id);
    }
  }, [currentStoryIndex, currentUserIndex]);

  const handleViewStory = async (storyId: number) => {
    if (currentStoryIndex?.is_seen === 0) {
      try {
        const response = await postData("/view_story", { story_id: storyId });
        console.log("Story viewed:", response);
      } catch (error: any) {
        toast.error(data?.error || "Failed to mark story as viewed");
      }
    }
  };

  // For Story Reply
  const handleStoryReply = () => {
    try {
      const response = postData("/new_chat_api", {
        to_user: currentUser?.user_id,
        message: text,
        event_name: "message",
        type: "story_reply",
        story_id: currentStory.story_id,
      });
      toast.success("Story reply sent successfully!");
    } catch (error) {
      console.log("Error Replying Story");
    } finally {
      setText("");
    }
  };

  // For Emoji Picker
  const [text, setText] = useState("");

  console.log("User @@@123", currentUser);
  console.log("Story @@@", currentStoryIndex);
  console.log("Progress @@@", currentStories[currentUserIndex]);
  console.log("Volume @123", volume);
  useEffect(() => {
    setIsLiked(currentStory?.is_like === "1");
  }, [currentStory]);

  return (
    <>
      <div className="fixed inset-0 flex items-center justify-center bg-[#1A1A1A] z-50">
        {/* Close Button */}
        <button
          className="absolute sm:top-5 sm:right-5 text-gray-400 text-3xl bg-[#FFFFFF] bg-opacity-[8%] rounded-full"
          onClick={onClose}
        >
          <img src="/assets/Story_Cross.png" alt="close" className="w-8 h-8" />
        </button>

        {/* Story Container */}
        <div className="flex items-center gap-4">
          {/* Previous Button */}
          {(currentUserIndex > 0 || currentStoryIndex > 0) && (
            <button
              className="text-white text-4xl p-3 absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 bg-[#FFFFFF] bg-opacity-[8%] rounded-full z-50"
              onClick={prevStory}
            >
              <img src="/assets/story_arrow_left.png" className="w-4 h-4" />
            </button>
          )}

          {/* Story Viewer */}
          <div className="flex gap-20 sm:justify-center sm:items-center min-w-full">
            {/* Left Slot (Previous Story) */}
            <div className="w-[400px] h-[520px] flex items-center justify-center">
              {currentUserIndex > 0 && (
                <motion.div
                  key={`prev-${currentUserIndex}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="relative h-[520px] w-[400px] rounded-xl overflow-hidden shadow-xl bg-black flex items-center justify-center my-32"
                >
                  {/* Blurred Background */}
                  <div
                    className="absolute inset-0 bg-cover bg-center blur-lg"
                    style={{
                      backgroundImage: `url(${
                        storyData[currentUserIndex - 1]?.story_image.at(-1)?.url
                      })`,
                    }}
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-40"></div>

                  {/* User Info */}
                  <div className="absolute top-2 left-4 text-[#FFFFFF] text-sm font-medium flex gap-4 items-center z-40">
                    <img
                      // src={storyData[currentUserIndex - 1]?.profile_pic}
                      src={storyData[currentUserIndex - 1]?.profile_pic}
                      className=" rounded-full w-10 h-10"
                      alt="Profile"
                    />
                    <div>
                      {/* <p className=" font-poppins">{storyData[currentUserIndex - 1]?.username}</p> */}
                      {/* <p>{formatStoryTimeAgo(storyData[currentUserIndex - 1]?.story_image(-1)?.created_at)}</p> */}
                      <p className="font-poppins">
                        {storyData[currentUserIndex - 1]?.username}
                      </p>
                      <p>
                        {formatStoryTimeAgo(
                          storyData[currentUserIndex - 1]?.story_image.at(-1)
                            ?.created_at
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Centered Image */}
                  <div className="relative justify-center z-20 items-center flex-1 py-4 px-4">
                    {storyData[currentUserIndex - 1]?.story_image.at(-1)
                      ?.type === "video" ? (
                      <>
                        <video
                          ref={videoRef}
                          muted
                          src={
                            storyData[currentUserIndex - 1]?.story_image.at(-1)
                              ?.url
                          }
                          className="w-[400px] h-[400px] object-cover rounded-lg"
                        />
                        <Image
                          src="/assets/reel_icon.png"
                          alt="reel_icon"
                          height={10}
                          width={10}
                          className="absolute top-6 right-6 w-6 h-6"
                        />
                      </>
                    ) : (
                      <img
                        src={
                          storyData[currentUserIndex - 1]?.story_image.at(-1)
                            ?.url
                        }
                        alt="Story"
                        className="w-[400px] h-[400px] object-cover rounded-lg"
                      />
                    )}
                  </div>
                </motion.div>
              )}
            </div>

            {/* Center Slot (Active Story) */}
            <div className="sm:w-[450px] w-[400px] h-[750px] flex items-center justify-center">
              <motion.div
                key={`active-${currentUserIndex}-${currentStoryIndex}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="relative w-full h-full rounded-xl flex overflow-hidden shadow-xl bg-black"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              >
                {/* Blurred Background */}
                <div
                  className="absolute inset-0 bg-cover bg-center blur-lg"
                  style={{ backgroundImage: `url(${currentStory?.url})` }}
                />

                <div className="absolute inset-0 bg-black bg-opacity-40"></div>
                {/* User Info */}

                <div className="absolute top-8 left-4 text-[#FFFFFF] text-sm font-medium flex gap-2 items-center z-30">
                  <img
                    src={currentUser?.profile_pic}
                    className="rounded-full w-10 h-10"
                  />
                  <div>
                    <button
                      className="font-poppins cursor-pointer"
                      onClick={() => handleUsernameClick(currentUser?.user_id)}
                    >
                      {currentUser?.username}
                    </button>
                    <p>{formatStoryTimeAgo(currentStory?.created_at)}</p>
                  </div>
                </div>

                {/* Volume button */}
                {currentStory?.type === "video" && (
                  <div className="flex gap-2 absolute top-8 right-16 z-40">
                    <button className="" onClick={() => setVolume(!volume)}>
                      <img
                        src={
                          volume
                            ? "/assets/story_volume.png"
                            : "/assets/story_mute.png"
                        }
                        className="w-5 h-5 cursor-pointer"
                        alt="Toggle volume"
                      />
                    </button>
                  </div>
                )}

                {/* Close button */}
                <button
                  className="absolute top-5 right-6 sm:hidden z-50 text-white hover:bg-opacity-60 transition-colors p-2 sm:p-2"
                  onClick={onClose}
                >
                  ✕
                </button>

                {/* Progress Bars */}
                <div className="absolute top-5 left-4 right-4 flex gap-1 z-10">
                  {currentStories.map((_, index) => (
                    <div
                      key={index}
                      className="flex-1 h-0.5 bg-gray-600 rounded-full overflow-hidden"
                    >
                      <motion.div
                        className="bg-[#FFFFFF] h-0.5 rounded-full"
                        animate={{
                          width:
                            index === currentStoryIndex
                              ? `${progress}%`
                              : index < currentStoryIndex
                              ? "100%"
                              : "0%",
                        }}
                        initial={{
                          width: index < currentStoryIndex ? "100%" : "0%",
                        }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  ))}
                </div>

                {/* Story Image with Hover */}
                <div
                  className="flex-1 flex items-center justify-center relative z-20 px-6 py-4"
                  onMouseEnter={() => setIsHovered(true)}
                  onMouseLeave={() => setIsHovered(false)}
                >
                  {currentStory?.type === "video" ? (
                    <>
                      <video
                        ref={videoRef}
                        muted={!volume}
                        autoPlay
                        src={currentStory?.url}
                        onLoadedData={() => setIsMediaLoaded(true)}
                        className="w-full h-[600px] object-cover rounded-lg"
                      />
                      <Image
                        src="/assets/reel_icon.png"
                        alt="reel_icon"
                        height={10}
                        width={10}
                        className="absolute top-24 right-10 w-6 h-6"
                      />
                    </>
                  ) : (
                    <img
                      src={currentStory?.url}
                      className="w-full h-[600px] rounded-lg object-cover"
                    onLoad={() => setIsMediaLoaded(true)}

                    />
                  )}
                </div>

                {/* Like Button - Outside the Hover Zone */}
                <div className="absolute bottom-4 left-8 right-6 flex gap-2 items-center z-30">
                  <div className="flex w-[90%] px-2 border border-[#FFFFFF] border-opacity-[32%] rounded-2xl">

                    <input
                      type="text"
                      placeholder={translate("Send message...")}
                      className="flex-1 px-3 py-2 w-full text-sm rounded-2xl text-[#FFFFFF] text-opacity-[32%] placeholder:text-opacity-[32%] bg-transparent placeholder:text-[#FFFFFF] focus:outline-none"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      onMouseEnter={() => setIsHovered(true)}
                      onMouseLeave={() => setIsHovered(true)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleStoryReply();
                        }
                      }}
                    />
                  </div>

                  <button
                    onClick={() => handleLikeStory(currentStory?.story_id)}
                  >
                    <img
                      src={
                        isLiked
                          ? "/assets/filled_heart.png"
                          : "/assets/story_heart.png"
                      }
                      className="w-7 h-7"
                    />
                  </button>

                  <button onClick={openShareStoryModal}>
                    <img src="/assets/story_send.png" className="w-7 h-7" />
                  </button>
                </div>
              </motion.div>
            </div>

            {/* Right Slot (Next Story) */}
            <div className="w-[400px] h-[520px] flex items-center justify-center">
              {currentUserIndex < storyData.length - 1 && (
                <motion.div
                  key={`next-${currentUserIndex}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="relative h-[520px] w-[400px] flex justify-center items-center rounded-xl overflow-hidden shadow-xl bg-black my-32"
                >
                  {/* Blurred Background */}
                  <div
                    className="absolute inset-0 bg-cover bg-center blur-lg"
                    style={{
                      backgroundImage: `url(${
                        storyData[currentUserIndex + 1]?.story_image[0]?.url
                      })`,
                    }}
                  />
                  <div className="absolute inset-0 bg-blur bg-black bg-opacity-40"></div>
                  {/* User Info */}
                  <div className="absolute top-2 left-4 text-[#FFFFFF] text-sm font-medium flex items-center gap-2 z-10">
                    <img
                      src={storyData[currentUserIndex + 1]?.profile_pic}
                      alt="profile"
                      className=" rounded-full w-10 h-10"
                    />
                    <div>
                      <p className=" font-poppins text-sm text-[#FFFFFF]">
                        {storyData[currentUserIndex + 1]?.username}
                      </p>
                      <p className="">
                        {formatStoryTimeAgo(
                          storyData[currentUserIndex + 1]?.story_image[0]
                            ?.created_at
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="relative justify-center z-20 items-center flex flex-1 py-4 px-4">
                    {storyData[currentUserIndex + 1]?.story_image[0]?.type ===
                    "video" ? (
                      <>
                        <video
                          ref={videoRef}
                          muted
                          src={
                            storyData[currentUserIndex + 1]?.story_image[0]?.url
                          }
                          className="w-[400px] h-[400px] object-cover rounded-lg"
                        />
                        <Image
                          src="/assets/reel_icon.png"
                          alt="reel_icon"
                          height={10}
                          width={10}
                          className="absolute top-14 right-8 w-6 h-6"
                        />
                      </>
                    ) : (
                      <img
                        src={
                          storyData[currentUserIndex + 1]?.story_image[0]?.url
                        }
                        alt="Story"
                        className="w-[400px] h-[400px] object-cover rounded-lg"
                      />
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Next Button */}
          {(currentUserIndex < storyData.length - 1 ||
            currentStoryIndex < currentStories.length - 1) && (
            <button
              className="text-white text-4xl p-3 absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 bg-[#FFFFFF] bg-opacity-[8%] rounded-full z-50"
              onClick={nextStory}
            >
              <img src="/assets/story_arrow_right.png" className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </>
  );
}

export default StoryViewer;

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import EmojiPicker from "emoji-picker-react";
import Cookies from "js-cookie";
import { useGetAllStoryQuery } from "../../store/api/GetStoryByUser";
import useApiPost from "@/app/hooks/postData";
import toast from "react-hot-toast";
import ViewersList from "./StorySeenUsersList";
import formatStoryTimeAgo from "@/app/components/StoryFormatTime";
import { ClipLoader } from "react-spinners";
import { hideModal } from "@/app/store/Slice/modalSlice";
import { useAppDispatch, useAppSelector } from "@/app/hooks/hooks";
import { setCurrentStory } from "@/app/store/Slice/currentStorySlice";
import { showModal } from "@/app/store/Slice/modalSlice";
import TextTranslate from "@/app/utils/TextTranslate";
import { showErrorToast } from "@/app/components/Toast/ErrorToast";
import { AiOutlineEye } from "react-icons/ai";

function ViewMyStory() {
  const token = Cookies.get("Snapta_auth_token");
  const {
    data: UsersStoryData,
    refetch,
    isLoading,
  } = useGetAllStoryQuery({ token: token || "" });
  const { data, loading, postData } = useApiPost();
  const storyData = UsersStoryData?.my_post || [];
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [currentUserIndex, setCurrentUserIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef(null);

  const [isViewersList, setViewersList] = useState(false);

  const currentUser = storyData[currentUserIndex];
  const currentStories = currentUser?.story_image || [];
  const currentStory = currentStories[currentStoryIndex];
  const isDeleteMyStoryModalVisible = useAppSelector(
    (state) => state.modals.DeleteMyStory
  );
  const iseDeleteMyStoryConfirmation = useAppSelector(
    (state) => state.modals.DeleteMyStoryConfirmation
  );
  const isShareStoryModalVisible = useAppSelector(
    (state) => state.modals.ShareStory
  );
  const isDialogOpen =
    isDeleteMyStoryModalVisible ||
    iseDeleteMyStoryConfirmation ||
    isShareStoryModalVisible ||
    isViewersList;
  const [volume, setVolume] = useState(false);

  const progressRef = useRef(0);

  const videoRef = useRef(null);

  const dispatch = useAppDispatch();
  function onClose() {
    dispatch(hideModal("ViewStory"));
  }
  const isViewStoryModalVisible = useAppSelector(
    (state) => state.modals.ViewStory
  );

  if (!isViewStoryModalVisible) return null;

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = !volume;
    }
  }, [volume, currentStoryIndex, currentUserIndex]);

  useEffect(() => {
    dispatch(setCurrentStory(currentStory));
  });

  useEffect(() => {
    if (currentStory) {
      handleViewStory(currentStory.story_id);
    }
  }, [currentStoryIndex, currentUserIndex]);

  const handleViewStory = async (storyId: number) => {
    if (storyId) {
      try {
        const response = await postData("/view_story", { story_id: storyId });
      } catch (error) {
        showErrorToast(data?.error);
      }
      refetch();
    }
  };

  const openShareStoryModal = () => {
    dispatch(showModal("ShareStory"));
  };

  const nextStory = () => {
    const nextIndex = currentStoryIndex + 1;

    if (nextIndex < currentStories.length) {
      // Move to next story in the same user
      setCurrentStoryIndex(nextIndex);
    } else if (currentUserIndex < storyData.length - 1) {
      // Move to the next user's stories
      setCurrentUserIndex(currentUserIndex + 1);
      setCurrentStoryIndex(0);
    } else {
      // No more stories, close viewer
      onClose();
    }
  };

  const prevStory = () => {
    const prevIndex = currentStoryIndex - 1;

    if (prevIndex >= 0) {
      // Move to previous story in the same user
      setCurrentStoryIndex(prevIndex);
    } else if (currentUserIndex > 0) {
      // Move to the last story of the previous user
      const prevUserStories =
        storyData[currentUserIndex - 1]?.story_image.length - 1;
      setCurrentUserIndex(currentUserIndex - 1);
      setCurrentStoryIndex(prevUserStories);
    }
  };

  // To get the viewers count
  useEffect(() => {
    if (currentStory?.story_id) {
      try {
        postData("/story_seen_list", { story_id: currentStory?.story_id });
      } catch (error: any) {
        console.error("Error fetching story seen list:", error);
      }
    }
  }, [currentStory?.story_id]); // Only runs when storyid changes
  const StorySeenList = data?.story_seen;
  console.log("Story seen #@$12", StorySeenList);

  function openDeleteStory() {
    dispatch(showModal("DeleteMyStory"));
    Cookies.set("StoryId", currentStory?.story_id);
  }
  console.log("StoryData @@@@@", currentStory);

  const [isHovered, setIsHovered] = useState(false);

  // =======================================================================================

  const [isPlaying, setIsPlaying] = useState(true);

  // =============================================================
 // Progress timer management
useEffect(() => {
  if (!currentStory || isDialogOpen) return;

  // Clear existing interval
  clearInterval(intervalRef.current);

  const storyDuration = currentStory?.type === "video" ? 5000 : 3000;
  const step = 100 / (storyDuration / 100); // 100ms steps

  // Only start/resume progress if not hovered and playing
  if (!isHovered && isPlaying) {
    intervalRef.current = setInterval(() => {
      if (!isHovered && isPlaying && !isDialogOpen) {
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
  }

  // Cleanup interval on unmount or when dependencies change
  return () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };
}, [
  currentStoryIndex,
  currentUserIndex,
  isHovered,
  isPlaying,
  currentStory,
  isDialogOpen,
]);


  // ================================================================

  // when hovered stop progress
  useEffect(() => {
    if (!videoRef.current) return;

    if (isHovered || isDialogOpen) {
      videoRef.current.pause();
    } else {
      if (isPlaying) {
        videoRef.current.play().catch((err) => {
          // Handle play error if needed (e.g., autoplay restrictions)
          console.warn("Video play failed:", err);
        });
      }
    }
  }, [isHovered, isPlaying, isDialogOpen]);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm z-[100]">
      {/* Close Button */}
      <button
        className="absolute top-5 right-5 text-white p-1 bg-black/30 hover:bg-black/40 dark:bg-white/30 dark:hover:bg-white/40 rounded-full z-[110]"
        onClick={onClose}
      >
        <img src="/assets/Story_Cross.png " alt="cross" className="w-8 h-8 img-theme" />
      </button>

      <div className="relative flex items-center justify-center w-full h-full max-w-full">
        {/* Navigation Buttons - Positioned at end like ref code */}
        {/* Left Arrow */}
        {(currentUserIndex > 0 || currentStoryIndex > 0) && (
          <button
            className="absolute left-6 top-1/2 -translate-y-1/2 z-[110] bg-black/30 hover:bg-black/40 dark:bg-white/30 dark:hover:bg-white/40 text-white p-4 rounded-full "
            onClick={prevStory}
          >
            <img src="/assets/story_arrow_left.png" className="w-6 h-6 img-theme" />
          </button>
        )}

        {/* Story Container */}
        <motion.div
          key={`${currentUserIndex}-${currentStoryIndex}`}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="relative sm:h-[750px] sm:w-[450px] w-full h-full sm:rounded-xl overflow-hidden shadow-2xl flex items-center justify-center bg-[var(--bg-secondary)]"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >

          {/* Content */}
          <div className="relative z-10 w-full h-full flex flex-col items-center justify-center">
            {/* User Info */}
            <div className="absolute top-8 left-4 flex items-center gap-3 font-poppins font-medium text-sm text-white z-20">
              <img
                src={currentUser?.profile_pic}
                className="rounded-full w-10 h-10  border border-[#452B7A]"
              />
              <div>
                <p className="font-poppins text-base text-white">
                  {currentUser?.username}
                </p>
                <p className="text-xs text-gray-300">
                  {formatStoryTimeAgo(currentStory?.created_at)}
                </p>
              </div>
            </div>

            {/* Icons Section */}
            <div className="absolute top-10 right-4 flex gap-3 z-30">
              {currentStory?.type === "video" && (
                <button
                  className="hover:scale-110 relative z-30"
                  onClick={(e) => {
                    e.stopPropagation();
                    setVolume(!volume);
                  }}
                >
                  <img
                    src={
                      volume
                        ? "/assets/story_volume.png"
                        : "/assets/story_mute.png"
                    }
                    className="w-5 h-5 cursor-pointer  invert brightness-200"
                    alt="Toggle volume"
                  />
                </button>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation(); // Stops the hover state from fighting the click
                  openDeleteStory();
                }}
                className="hover:scale-110 relative z-40 p-1"
              >
                <img src="/assets/story_dots.png" className="w-5 h-5 invert img-theme brightness-200" />
              </button>
            </div>

            {/* Progress Bars */}
            <div className="absolute top-5 left-4 right-4 flex gap-1 z-20">
              {isLoading ? (
                <ClipLoader loading={isLoading} size={15} color="#FFFFFF" />
              ) : (
                currentStories.map((_, index) => (
                  <div
                    key={index}
                    className="flex-1 h-0.5 bg-gray-600/50 rounded-full overflow-hidden"
                  >
                    <motion.div
                      className="bg-white h-full rounded-full"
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
                      transition={{ duration: 0.1, ease: "linear" }}
                    />
                  </div>
                ))
              )}
            </div>

            {/* Centered Story Content */}
           {/* Centered Story Content */}
<div className="w-full h-full flex items-center justify-center relative">
  {/* Blurred Background Layer - For both image and video */}
  {currentStory?.type === "video" ? (
    <>
      {/* Blurred video background */}
      <video
        src={currentStory?.url}
        muted={true}
        autoPlay
        playsInline
        className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-60"
      />
      {/* Main video content */}
      <video
        src={currentStory?.url}
        muted={!volume}
        ref={videoRef}
        autoPlay
        playsInline
        className="relative w-full h-full object-contain z-10"
      />
    </>
  ) : (
    <>
      {/* Blurred image background */}
      <img
        src={currentStory?.url}
        alt="Story background"
        className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-60"
      />
      {/* Main image content */}
      <img
        src={currentStory?.url}
        alt="Story"
        className="relative w-full h-full object-contain z-10"
      />
    </>
  )}
</div>
            {/* Story Footer */}
            <div className="flex justify-between items-center w-full px-2 absolute bottom-0 z-20 bg-[var(--bg-primary)] py-3">
              <button
                className="gap-1.5 flex items-center p-2 rounded-full px-4  "
                onClick={() => setViewersList(true)}
              >
                <AiOutlineEye className="text-[var(--text-primary)] w-5 h-5" />
                <p className="text-[var(--text-primary)] text-[13px] font-gilroy_regular">
                  Seen by {StorySeenList?.length} users
                </p>
              </button>

              <button
                onClick={openShareStoryModal}
                className="p-2  "
              >
                <img src="/assets/send1.png" className="w-6 h-6 img-theme  " />
              </button>
            </div>

            {isViewersList && (
              <ViewersList
                onClose={() => setViewersList(false)}
                storyid={currentStory?.story_id}
              />
            )}
          </div>
        </motion.div>

        {/* Right Arrow */}
        {(currentUserIndex < storyData.length - 1 ||
          currentStoryIndex < currentStories.length - 1) && (
            <button
              className="absolute right-6 top-1/2 -translate-y-1/2 z-[110] bg-black/30 hover:bg-black/40 dark:bg-white/30 dark:hover:bg-white/40 text-white p-4 rounded-full "
              onClick={nextStory}
            >
              <img src="/assets/story_arrow_right.png" className="w-6 h-6 img-theme" />
            </button>
          )}
      </div>
    </div>
  );
}

export default ViewMyStory;
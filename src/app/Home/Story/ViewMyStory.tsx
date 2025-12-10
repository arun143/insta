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
        toast.error(data?.error);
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

  // useEffect(() => {
  //   let timer;
  //   if (!isHovered && !isDialogOpen) {
  //     timer = setInterval(() => {
  //       setProgress((prev) => (prev < 100 ? prev + 1 : 100));
  //     }, 50);
  //   }

  //   return () => clearInterval(timer);
  // }, [isHovered,isDialogOpen]);

  // =======================================================================================

  const [isPlaying, setIsPlaying] = useState(true);

  // =============================================================
  useEffect(() => {
    if (!currentStory && isDialogOpen) return;

    // Reset progress only when story changes
    clearInterval(intervalRef.current);
    setProgress(0);
    progressRef.current = 0;

    const storyDuration = currentStory?.type === "video" ? 5000 : 3000;
    const step = 100 / (storyDuration / 100); // 100ms steps

    const startProgress = () => {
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
    };

    startProgress();

    // Cleanup
    return () => clearInterval(intervalRef.current);
  }, [
    currentStoryIndex,
    currentUserIndex,
    isPlaying,
    currentStory,
    isDialogOpen,
  ]);

  useEffect(() => {
    if (!currentStory && isDialogOpen) return;

    // Reset progress only when story changes
    clearInterval(intervalRef.current);

    const storyDuration = currentStory?.type === "video" ? 5000 : 3000;
    const step = 100 / (storyDuration / 100); // Progress step per interval

    // Progress function
    const startProgress = () => {
      intervalRef.current = setInterval(() => {
        if (!isHovered && isPlaying && !isDialogOpen) {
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
    if (!isHovered) {
      startProgress();
    }

    // Cleanup interval on unmount or when story changes
    return () => clearInterval(intervalRef.current);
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

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#1A1A1A] z-50">
      {/* Close Button */}
      <button
        className="absolute top-5 right-5 text-gray-400 text-3xl bg-[#FFFFFF] bg-opacity-[8%] rounded-full"
        onClick={onClose}
      >
        <img src="/assets/Story_Cross.png" alt="cross" className="w-8 h-8" />
      </button>

      {/* Story Container */}
      <motion.div
        key={`${currentUserIndex}-${currentStoryIndex}`}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="relative sm:h-[750px] sm:w-[450px] w-[80vw] h-[500px] rounded-xl overflow-hidden shadow-xl flex items-center justify-center"
      >
        {/* Content */}
        <div className="relative z-10 w-full h-full flex flex-col items-center justify-center">
          {/* User Info */}
          <div className="absolute top-6 left-4 flex items-center gap-2 font-poppins font-medium text-sm text-[#FFFFFF]">
            <img
              src={currentUser?.profile_pic}
              className="rounded-full w-8 h-8"
            />
            <div>
              <p className="font-poppins text-base text-[#FFFFFF]">
                {currentUser?.username}
              </p>
              <p className="text-sm">
                {formatStoryTimeAgo(currentStory?.created_at)}
              </p>
            </div>
          </div>

          {/* Play button and dots */}
          <div className="absolute top-8 right-4 flex gap-2">
            {currentStory?.type === "video" && (
              <button className="" onClick={() => setVolume(!volume)}>
                <img
                  src={
                    volume
                      ? "/assets/story_mute.png"
                      : "/assets/story_volume.png"
                  }
                  className="w-5 h-5 cursor-pointer"
                  alt="Toggle volume"
                />
              </button>
            )}
            <button onClick={openDeleteStory}>
              <img src="/assets/story_dots.png" className="w-5 h-5" />
            </button>
          </div>

          {/* Progress Bars */}
          {isLoading ? (
            <ClipLoader
              loading={isLoading}
              size={10}
              data-testid="loader"
              aria-label="Loading Spinner"
              color="#FFFFFF"
            />
          ) : (
            <div className="absolute top-4 left-4 right-4 flex gap-1">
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
          )}

          {/* Centered Story Content */}
          {currentStory?.type === "video" ? (
            <div
              className="w-full h-full"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              <video
                src={currentStory?.url}
                muted={!volume}
                ref={videoRef}
                autoPlay
                className="w-full h-full object-contain bg-[#000000]"
              ></video>
            </div>
          ) : (
            <div
              className="w-full h-full"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              <img
                src={currentStory?.url}
                alt="Story"
                className="w-full full object-contain rounded-2xl"
              />
            </div>
          )}

          {/* Story Seen List Icon */}
          <div className="flex justify-between w-[360px] absolute left-12 bottom-4">
            <button
              className="gap-2 flex place-items-center"
              onClick={() => setViewersList(true)}
            >
              <img
                src="/assets/story_seen.png"
                alt="view"
                className="w-6 h-6"
              />
              <p className="text-[#FFFFFF] text-xs font-gilroy_regular">
                
                Seen by {StorySeenList?.length} users
              </p>
            </button>

            <button
              onClick={openShareStoryModal}
              className="border border-[#FFFFFF] border-opacity-[32%] p-2 rounded-xl"
            >
              <img src="/assets/story_send.png" className="w-6 h-6" />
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

      {/* Navigation Buttons */}
      {/* Left Arrow */}
      {(currentUserIndex > 0 || currentStoryIndex > 0) && (
        <button
          className="absolute left-2 sm:left-[600px] text-white text-4xl p-3 bg-white bg-opacity-[8%] rounded-full"
          onClick={prevStory}
        >
          <img src="/assets/story_arrow_left.png" className="w-4 h-4" />
        </button>
      )}

      {/* Right Arrow */}
      {(currentUserIndex < storyData.length - 1 ||
        currentStoryIndex < currentStories.length - 1) && (
        <button
          className="absolute right-2 sm:right-[600px] text-white text-4xl p-3 bg-white bg-opacity-[8%] rounded-full"
          onClick={nextStory}
        >
          <img src="/assets/story_arrow_right.png" className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export default ViewMyStory;

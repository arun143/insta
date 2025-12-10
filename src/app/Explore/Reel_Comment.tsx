"use client";
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Cookies from "js-cookie";
import { useGetAllPostReelsQuery } from "../store/api/GetAllPostReel";
import useApiPost from "../hooks/postData";
import toast from "react-hot-toast";
import EmojiPicker from "emoji-picker-react";
import formatTimeAgo from "../components/FormatDateTime";
import { useGetAllStoryQuery } from "../store/api/GetStoryByUser";
import { ClipLoader } from "react-spinners";
import RoundedShimmer from "../components/RoundedShimmer";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import { showModal } from "../store/Slice/modalSlice";
import ShareReelUsersList from "../Reels/ShareReelUsersList";
import formatDateMonthTime from "../components/formatDateMonthTime";
import formatDateTime from "../components/formatDateMonthTime";
import { getGlobalMuted, setGlobalMuted } from "../utils/globalMute";
import TextTranslate from "../utils/TextTranslate";
import { useTranslateText } from "../hooks/useTranslate";

// ===========================================
interface DialogBoxProps {
  videoSrc: string;
  postId:string;
  isMuted:boolean
  onClose: () => void;
  onMuteToggle: (isMuted: boolean) => void;
  onCommentSuccess:() => void
}

const ReelComment: React.FC<DialogBoxProps> = ({
  videoSrc,
  postId,
  isMuted,
  onMuteToggle,
  onClose,
  onCommentSuccess,
 

}) => {
  const token = Cookies.get("Snapta_auth_token");
  const {
    data: ReelData,
    refetch,
    isLoading,
  } = useGetAllPostReelsQuery({
    token: token || "",
  });
  console.log("Reel Data", ReelData);

  const ReelDetails = ReelData?.recent_content?.find(
    (reel) => Number(reel.post_id) === Number(postId)
  );
  console.log("Reel @@@@", ReelDetails);
  const { data: UsersStoryData, refetch: UsersRefetch } = useGetAllStoryQuery({
    token: token || "",
  });
  const translate = useTranslateText();
  const userStory = UsersStoryData?.story;
  const StoryData = userStory?.map((s) => s.story_image);
  console.log("Storyyyyy @@@@@", StoryData);

  const { data, loading, error, postData } = useApiPost();

  // All the variables to handle the comments
  const [text, setText] = useState("");
  const [pageNo, setPageNo] = useState(1);
  const [replyToUsername, setReplyToUsername] = useState<string | null>(null);
  const [replyToCommentId, setReplyToCommentId] = useState<string | null>(null);
  const [hasMoreComments, setHasMoreComments] = useState(true);
  const [replies, setReplies] = useState<{ [key: string]: any[] }>({});
  const [showReplies, setShowReplies] = useState<{ [key: string]: boolean }>(
    {}
  );
  // const [replyToSubcommentId,setReplyToSubcommentId] = useState<number | null>(null)
  const [replyToSubcommentId, setReplyToSubcommentId] = useState<number | null>(
    null
  );

  const [subCommentReplies, setSubCommentReplies] = useState<{
    [key: string]: any[];
  }>({});
  const [comments, setComments] = useState<any[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const commentsEndRef = useRef(null);

  // To handle Emojipicker
  const [showPicker, setShowPicker] = useState(false);
  // const pickerRef = useRef(null);
  const pickerRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  // const videoRef = useRef(null);

  // Toggle play/pause when video is clicked
  const [showControls, setShowControls] = useState(false);

  const handleVideoClick = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
        setShowControls(false); // Hide immediately when playing
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
        setShowControls(true); // Show controls when paused
      }
    }
  };

  // Optional: Show button when paused or on initial load
  useEffect(() => {
    if (!isPlaying) {
      setShowControls(true);
    }
  }, [isPlaying]);

  // JSX

   const [muted, setMuted] = useState(isMuted);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Apply mute state and play video
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = muted;
      videoRef.current.volume = muted ? 0 : 1;
      videoRef.current.play().catch(() => {});
    }
  }, [muted]);

  const handleMuteToggle = () => {
    const newMuted = !muted;
    setMuted(newMuted);
    onMuteToggle(newMuted);
  };

  const handleClose = () => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    onClose();
    // dispatch(hideModal("ReelDetail"));
  };

  const handleTogglePicker = () => {
    setShowPicker((prev) => !prev);
  };
  const handleEmojiClick = (emojiObject:{emoji:string}) => {
    setText((prev) => prev + emojiObject.emoji);
  };
  useEffect(() => {
    const handleClickOutside = (event:MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setShowPicker(false);
      }
    };

    if (showPicker) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showPicker]);

  const [localReelDetails, setLocalReelDetails] = React.useState(ReelDetails);

  React.useEffect(() => {
    if (ReelDetails) {
      setLocalReelDetails(ReelDetails);
    }
  }, [ReelDetails]);

  const handleBookmarkReel = async (postId: number, postType: string) => {
    if (!localReelDetails) return;

    // Immediately update UI
    setLocalReelDetails({
      ...localReelDetails,
      is_bookmark: localReelDetails.is_bookmark === "1" ? "0" : "1",
    });

    try {
      await postData("/bookmark_post", { post_id: postId, type: postType });
      toast.success("Bookmarked Post");
    } catch (error) {
      toast.error("Failed to bookmark");
      // Optionally revert UI back to previous state
      setLocalReelDetails(ReelDetails);
    }
  };

  const handleLikeReel = async (postId: number) => {
    if (!localReelDetails) return;

    setLocalReelDetails({
      ...localReelDetails,
      is_liked: localReelDetails.is_liked === "1" ? "0" : "1",
      total_like:
        localReelDetails.is_liked === "1"
          ? String(Number(localReelDetails.total_like) - 1)
          : String(Number(localReelDetails.total_like) + 1),
    });

    try {
      const response = await postData("/like_reel", { reel_id: postId });
      toast.success(response?.message);
    } catch (error) {}
  };

  // Add the main comment
  const handleToggleReplies = async (commentId: string) => {
    setShowReplies((prev) => ({
      ...prev,
      [commentId]: !prev[commentId], // Toggle replies visibility
    }));

    if (!replies[commentId]) {
      try {
        const response = await postData("/reel_on_comment", {
          reel_id: postId,
          page_no: "1",
          comment_id: commentId, // Fetch replies for this comment
        });

        if (response?.all_reel_comment) {
          setReplies((prevReplies) => ({
            ...prevReplies,
            [commentId]: response.all_reel_comment,
          }));
        }
      } catch (error: any) {
        toast.error(error?.data?.message || "Failed to fetch replies.");
      }
    }
  };

  // to get the already added comment of the post

  useEffect(() => {
    handleGetComments();
  }, [postId]);

  const handleScroll = () => {
    if (!hasMoreComments || loadingMore || !commentsEndRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = commentsEndRef.current;
    if (scrollTop + clientHeight >= scrollHeight - 10) {
      handleGetComments(true); // Load next page of comments
    }
  };

  const handleGetComments = async (reset = false) => {
    setLoadingMore(true);
    let allComments: any[] = [];
    let page = 1;
    let totalPages = 1;

    try {
      do {
        const payload = {
          reel_id: postId,
          page_no: page.toString(),
          // ...(commentId !=null && { comment_id: commentId })  // Ensure it's only added if not null
        };

        console.log("Payload sent to API:", payload);

        const response = await postData("/reel_on_comment", payload);

        if (
          Array.isArray(response?.all_reel_comment) &&
          response.all_reel_comment.length > 0
        ) {
          allComments = [...allComments, ...response.all_reel_comment];
        }

        totalPages = response?.total_page || 1;
        page++;
      } while (page <= totalPages);

      // Set all comments after fetching all pages
      setComments(allComments);
      setPageNo(totalPages);
      setHasMoreComments(page <= totalPages);
    } catch (error) {
      toast.error("Failed to fetch comments.");
    }
    setLoadingMore(false);
  };

  const handleLikeComment = async (commentId: string) => {
    // Optimistically update local comments state
    setComments((prevComments) =>
      prevComments.map((comment) => {
        if (comment.comment_id === commentId) {
          const isLiked = comment.is_like === true;
          return {
            ...comment,
            is_like: !isLiked,
            total_like_count: isLiked
              ? comment.total_like_count - 1
              : comment.total_like_count + 1,
          };
        }
        return comment;
      })
    );

    // Call backend
    try {
      const response = await postData("/comment_like_reel", {
        reel_id: postId,
        reel_comment_id: commentId,
      });
      toast.success(response?.message);
      // Optionally, you can refresh comments here by handleGetComments();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to like comment.");
    }
  };

  const handleLikeSubComment = async (
    postId: string,
    subCommentId: string,
    commentId: string
  ) => {
    // Optimistically update the specific reply inside replies[commentId]
    setReplies((prevReplies) => ({
      ...prevReplies,
      [commentId]: prevReplies[commentId]?.map((reply) => {
        if (reply.reel_sub_comment_id === subCommentId) {
          const isLiked = reply.is_like === true;
          return {
            ...reply,
            is_like: !isLiked,
            total_like_count: isLiked
              ? reply.total_like_count - 1
              : reply.total_like_count + 1,
          };
        }
        return reply;
      }),
    }));

    try {
      const response = await postData("/sub_comment_like_reel", {
        reel_id: postId,
        reel_sub_comment_id: subCommentId,
      });
      toast.success(response?.message);
    } catch (error) {
      toast.error("Failed to like sub-comment");
      // Optional: rollback the optimistic update or refetch
    }
  };

  // To share reel
  const dispatch = useAppDispatch();
  const openShareReelModal = () => {
    dispatch(showModal("ShareReel"));
  };
  const isShareReelModalVisible = useAppSelector(
    (state) => state.modals.ShareReel
  );
  const incrementShareCount = () => {
    if (!localReelDetails) return;
    setLocalReelDetails({
      ...localReelDetails,
      total_share: String(Number(localReelDetails.total_share || "0") + 1),
    });
  };

  const all_comment_list = data?.all_reel_comment;
  console.log("response of Comments", all_comment_list);

  const handleToggleSubCommentReplies = async (
    subcommentId: number,
    commentId: string,
    page = 1
  ) => {
    setSubCommentReplies((prev) => ({
      ...prev,
      [subcommentId]: prev[subcommentId] ? null : [],
    }));

    if (!subCommentReplies[subcommentId] || page > 1) {
      try {
        const response = await postData("/reel_reply_on_comment", {
          reel_subcomment_id: subcommentId,
          reel_comment_id: commentId,
          page_no: page.toString(),
        });

        if (Array.isArray(response?.all_post_comment)) {
          setSubCommentReplies((prev) => ({
            ...prev,
            [subcommentId]:
              page === 1
                ? response.all_post_comment
                : [...prev[subcommentId], ...response.all_post_comment],
          }));
        }
      } catch (error: any) {
        toast.error(
          error?.data?.message || "Failed to fetch subcomment replies."
        );
      }
    }
  };

  const handleGetReplyComments = async (
    subcommentId: number,
    commentId: string,
    reset = false
  ) => {
    setLoadingMore(true);
    let allReplies: any[] = [];
    let page = 1;
    let totalPages = 1;

    try {
      do {
        const response = await postData("/reel_reply_on_comment", {
          reel_subcomment_id: subcommentId,
          reel_comment_id: commentId,
          page_no: page.toString(),
        });

        if (
          Array.isArray(response?.all_post_comment) &&
          response.all_post_comment.length > 0
        ) {
          allReplies = [...allReplies, ...response.all_post_comment];
        }

        totalPages = response?.total_page || 1;
        page++;
      } while (page <= totalPages);

      // Update subCommentReplies to show real-time updates
      setSubCommentReplies((prev) => ({
        ...prev,
        [subcommentId]: allReplies,
      }));

      setPageNo(totalPages);
      setHasMoreComments(page <= totalPages);
    } catch (error) {
      toast?.error("Failed to fetch replies.");
    }
    setLoadingMore(false);
  };

  const resetReplyState = () => {
    setReplyToCommentId(null);
    setReplyToSubcommentId(null);
    setReplyToUsername(null);
  };

  const [sending, setSending] = useState(false);
  const handleAddComment = async () => {
    try {
      setSending(true);
      // Top-Level Comment
      if (!replyToCommentId && !replyToSubcommentId) {
        await postData("/reel_add_comment", {
          reel_id: postId,
          text,
        });

        // Fetch all comments again after adding
        handleGetComments(true);

        // Subcomment (Reply to Comment)
      } else if (replyToCommentId && !replyToSubcommentId) {
        await postData("/reel_add_subcomment", {
          reel_id: postId,
          reel_comment_id: replyToCommentId,
          text: text.replace(`@${replyToUsername}`, "").trim(),
        });

        // Fetch all replies for the comment after adding
        handleGetComments(true);

        // Subcomment Reply (Nested Reply)
      } else if (replyToCommentId && replyToSubcommentId) {
        await postData("/reel_subcomment_add_reply", {
          reel_comment_id: replyToCommentId,
          reel_subcomment_id: replyToSubcommentId,
          text: text.replace(`@${replyToUsername}`, "").trim(),
        });

        // Fetch all replies again after adding a nested reply
        handleGetReplyComments(replyToSubcommentId, replyToCommentId, true);
      }

      // Reset input and show toast
      toast.success("Comment Added Successfully!");
      onCommentSuccess();
      setText("");
      resetReplyState();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to add comment.");
    } finally {
      setSending(false);
    }
    refetch();
  };


  const handleReply = (commentId: number, username: string) => {
    setReplyToCommentId(String(commentId)); // Store the comment ID of the clicked reply button
    setReplyToUsername(username); // Store the username for mention
    setText(`@${username} `); // Pre-fill input field with mention
  };

  const handleSubcommentReply = (
    subcommentId: number,
    commentId: string,
    username: string
  ) => {
    setReplyToCommentId(commentId);
    setReplyToSubcommentId(subcommentId);
    setReplyToUsername(username);
    setText(`@${username} `);
  };


  console.log("Video source 12@3",videoSrc)


  const handleLikeSubcommentReply = async (
    subCommentId: string, // this is the parent key in subCommentReplies
    replyId: string
  ) => {
    setSubCommentReplies((prevReplies) => ({
      ...prevReplies,
      [subCommentId]: prevReplies[subCommentId]?.map((subReply) => {
        if (subReply.post_reply_id === replyId) {
          const isLiked = subReply.is_like === true;
          return {
            ...subReply,
            is_like: !isLiked,
            total_like_count: isLiked
              ? subReply.total_like_count - 1
              : subReply.total_like_count + 1,
          };
        }
        return subReply;
      }),
    }));

    try {
      const response = await postData("/reply_like_reel", {
        reel_subcomment_id: subCommentId,
        reel_reply_id: replyId,
      });
      toast.success(response?.message);
    } catch (error) {
      toast.error("Failed to like sub-comment reply");
      // Optionally, rollback here if needed
    }
  };
  console.log("Reel Details @#12", getGlobalMuted);

  return (
    <>
      <div className="fixed inset-0 bg-[#000000] bg-opacity-[49%] backdrop-blur-sm flex justify-center items-center z-50">
        {/* <div className="relative bg-[#000000] rounded-lg sm:grid sm:grid-cols-2 w-[100%] sm:w-[60%] h-fit overflow-y-auto sm:overflow-hidden"> */}
        <div className="relative bg-white rounded-lg lg:grid lg:grid-cols-2 lg:w-[60%] sm:w-[70%] w-[90%] h-fit overflow-y-auto sm:overflow-hidden">
          
          <button
            className="absolute top-2 right-2 text-[#000000]  rounded-full px-3 py-1"
            onClick={onClose}
          >
            ✕
          </button>
          {/* Left Section Video */}
          <div className="relative h-[90vh] w-full sm:flex hidden justify-center items-center">
            <video
              ref={videoRef}
              autoPlay
              loop={true}
              muted={muted}
              playsInline
              onClick={handleVideoClick}
              className="w-full relative h-full object-contain rounded-l-lg cursor-pointer"
            >
              <source src={videoSrc} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
            <img
              src="/assets/reel_icon.png"
              alt="reel_icon"
              height={10}
              width={10}
              className="absolute top-6 right-20 w-6 h-6"
            />

            {/* Controls Container */}
            {!isPlaying && showControls && (
              <div className="absolute inset-0 flex justify-center items-center">
                <button
                  onClick={handleVideoClick}
                  className="p-4 bg-black bg-opacity-50 backdrop-blur-md rounded-full"
                >
                  <Image
                    src={isPlaying ? "/assets/Pause.png" : "/assets/play.png"}
                    alt="play_pause"
                    height={20}
                    width={20}
                  />
                </button>
              </div>
            )}

            {/* Mute/Unmute and Play Button */}
            <div className="flex gap-4 absolute bottom-6 right-6">
              <button
                className="bg-[#000000] bg-opacity-[22%] backdrop-blur-md rounded-full p-2"
                onClick={handleMuteToggle}
              >
                <Image
                  src={muted ? "/assets/muted.png" : "/assets/unmuted.png"}
                  alt="mute_unmute"
                  width={20}
                  height={20}
                />
              </button>
            </div>
          </div>

          {/* Right Comment Section */}
          <div className="bg-[#FFFFFF] border border-[#DBDBDB] shadow-[0px_2px_10px_0px_#0000001F] flex flex-col h-[90vh]">
            {/* Profile Header */}
            <div className="flex items-center py-2 px-4">
              <div className="relative w-[60px] h-[60px] flex-shrink-0 flex items-center">
                {userStory &&
                  userStory.length > 0 &&
                  (() => {
                    // Check if all stories for this user are seen
                    const isSeen = userStory.every((s) =>
                      s.story_image.every((story) => story.is_seen === 1)
                    );
                    const borderImage = isSeen
                      ? "/assets/highlight_border.png"
                      : "/assets/Border.png";

                    return (
                      <img
                        key={userStory[0].story_id}
                        src={borderImage}
                        alt="Border"
                      />
                    );
                  })()}

                {/* Profile Pic */}
                {isLoading ? (
                  <>
                    <div className="h-[50px] w-[48px] bg-gray-300">
                      <RoundedShimmer />
                    </div>
                  </>
                ) : (
                  <>
                    <img
                      src={ReelDetails?.profile_pic}
                      alt="User"
                      height={100}
                      width={100}
                      className="absolute inset-0 rounded-full m-auto h-[50px] w-[48px]"
                    />
                  </>
                )}
              </div>

              {isLoading ? (
                <>
                  <div className="px-2">
                    <div className="h-2 w-24 bg-gray-300 rounded-md mb-2 animate-pulse" />{" "}
                    {/* Username shimmer */}
                    <div className="h-2 w-20 bg-gray-300 rounded-md animate-pulse" />{" "}
                    {/* Location shimmer */}
                  </div>
                </>
              ) : (
                <>
                  <div className="px-2">
                    <h2 className="font-gilroy_semibold text-[#000000] font-semibold text-base">
                      {ReelDetails?.username}
                    </h2>
                    <p className="font-gilroy_md text-sm text-[#3A3A3A]">
                      {ReelDetails?.location}
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="px-5">
              {isLoading ? (
                <>
                  <>
                    <div className="h-3 w-full bg-gray-300 rounded-md mb-2 animate-pulse" />{" "}
                    {/* Text line 1 */}
                    <div className="h-3 w-3/4 bg-gray-300 rounded-md mb-2 animate-pulse" />{" "}
                    {/* Text line 2 */}
                    <div className="h-3 w-1/4 bg-gray-300 rounded-md mt-3 animate-pulse" />{" "}
                    {/* Timestamp */}
                  </>
                </>
              ) : (
                <>
                  <p className=" font-gilroy_regular text-sm text-[#000000]">
                    {ReelDetails?.text}
                  </p>
                  <p className="text-[#B0B0B0] font-poppins text-xs pt-3">
                    {formatDateTime(ReelDetails?.created_at ?? "")}
                  </p>
                </>
              )}
            </div>

            <div className="px-4 text-[#f0f0f0] pt-1.5">
              <hr></hr>
            </div>

            {/* Scrollable Comments Section*/}
            <div
              className="flex-1 px-5 py-4 overflow-y-auto"
              ref={commentsEndRef}
              onScroll={handleScroll}
            >
              {comments?.map((comment) => (
                <div className="py-4 border-b">
                  {/* Comment */}
                  <div className="flex">
                    {/* Profile Image */}
                    <div className="w-12 h-12 rounded-full overflow-hidden">
                      <img
                        src={comment.profile_pic}
                        alt="profile"
                        className="w-full h-full object-cover rounded-full"
                      />
                    </div>

                    {/* Username, Comment, and Like Button */}
                    <div className="px-2 flex-1">
                      <div className="flex justify-between items-start">
                        {/* Username & Comment */}
                        <div>
                          <h2 className="font-gilroy_regular font-semibold text-sm text-[#000000]">
                            {comment.username}
                          </h2>
                          <p className="font-gilroy_regular text-xs w-full break-words">
                            {comment.text}
                          </p>
                        </div>

                        {/* Like Button & Count */}
                        <div className="flex flex-col items-center">
                          <button
                            onClick={() =>
                              handleLikeComment(comment.comment_id)
                            }
                          >
                            <img
                              src={
                                comment.is_like === true
                                  ? "/assets/filled_heart.png"
                                  : "/assets/heart1.png"
                              }
                              className="w-[16px] h-[16px]"
                            />
                          </button>
                          <span className="text-xs text-[#000000] opacity-50">
                            {comment.total_like_count}
                          </span>
                        </div>
                      </div>
                      {/* Meta Info & Reply Button */}
                      <div className="text-xs flex justify-between text-[#656565]">
                        <div className="flex gap-2">
                          <span>{formatTimeAgo(comment.created_at)}</span>
                          <button
                            onClick={() =>
                              handleReply(comment.comment_id, comment.username)
                            }
                          >
                            Reply
                          </button>
                        </div>
                      </div>
                      {/* Replies Toggle */}
                      {comment?.total_comment_count > 0 && (
                        <div className="pt-2 px-4 flex items-center">
                          <hr className=" border-gray-300 w-[40]" />
                          <button
                            className="text-xs text-[#656565] px-2"
                            onClick={() =>
                              handleToggleReplies(comment.comment_id)
                            }
                          >
                            {showReplies[comment.comment_id]
                              ? "Hide Replies"
                              : `View Replies (${comment.total_comment_count})`}
                          </button>
                          <hr className=" border-gray-300 w-[40]" />
                        </div>
                      )}
                      {/* Replies Section */}
                      {showReplies[comment.comment_id] && (
                        <div className="mt-2 border-gray-300 pl-5">
                          {replies[comment.comment_id]?.map((reply) => (
                            <div
                              key={reply.comment_id}
                              className="flex gap-3 py-2"
                            >
                              {/* Profile Image */}
                              <div className="w-10 h-10 rounded-full overflow-hidden">
                                <img
                                  src={reply.profile_pic}
                                  alt="profile"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              {/* Comment Content */}
                              <div className="flex-1">
                                {/* Username and Like Button in One Line */}
                                <div className="flex justify-between items-start">
                                  <div>
                                    <h2 className="font-semibold text-sm text-[#000000] font-gilroy_regular">
                                      {reply.username}
                                    </h2>
                                    <p className="text-xs text-[#000000] w-full break-words">
                                      {reply.text}
                                    </p>
                                  </div>
                                  <div className="flex flex-col items-center">
                                    <button
                                      onClick={() =>
                                        handleLikeSubComment(
                                          postId,
                                          reply.reel_sub_comment_id,
                                          reply.comment_id
                                        )
                                      }
                                    >
                                      {/* <img src={reply.is_like === true ? "/assets/filled_heart.png" : "/assets/heart1.png"} className="w-[16px] h-[16px]"/> */}
                                      <img
                                        src={
                                          reply.is_like === true
                                            ? "/assets/filled_heart.png"
                                            : "/assets/heart1.png"
                                        }
                                        className="w-[16px] h-[16px]"
                                      />
                                    </button>
                                    <span className="text-xs text-[#000000] opacity-50">
                                      <span className="text-xs text-[#000000] opacity-50">
                                        {reply.total_like_count}
                                      </span>
                                    </span>
                                  </div>
                                </div>

                                {/* Time and Reply Button */}
                                <div className="text-xs text-[#656565] space-x-2 mt-1">
                                  <span>{formatTimeAgo(reply.created_at)}</span>
                                  <button
                                    onClick={() =>
                                      handleSubcommentReply(
                                        reply.reel_sub_comment_id,
                                        reply.comment_id,
                                        reply.username
                                      )
                                    }
                                  >
                                    Reply
                                  </button>
                                </div>

                                {/* Subcomment show hide button */}
                                {reply.total_reply_count > 0 && (
                                  <div
                                    key={`toggle-${reply.reel_subcomment_id}`}
                                    className="pt-2 px-4 flex items-center"
                                  >
                                    <hr className="border-gray-300 w-[40]" />
                                    <button
                                      className="text-xs text-[#656565] px-2"
                                      onClick={() =>
                                        handleToggleSubCommentReplies(
                                          reply.reel_sub_comment_id,
                                          reply.comment_id
                                        )
                                      }
                                    >
                                      {subCommentReplies[
                                        reply.reel_sub_comment_id
                                      ]
                                        ? "Hide Replies"
                                        : `View Replies (${reply.total_reply_count})`}
                                    </button>
                                    <hr className="border-gray-300 w-[40]" />
                                  </div>
                                )}

                                {/* All subcomment replies */}
                                {subCommentReplies[
                                  reply.reel_sub_comment_id
                                ]?.map((subReply) => (
                                  <div
                                    key={subReply.comment_id}
                                    className="flex gap-3 py-2 pl-8"
                                  >
                                    {/* Profile Image */}
                                    <div className="w-8 h-8 rounded-full overflow-hidden">
                                      <img
                                        src={subReply.profile_pic}
                                        alt="profile"
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    {/* Comment Content */}
                                    <div className="flex-1">
                                      <div className="flex justify-between items-start">
                                        <div>
                                          <h2 className="font-semibold text-sm text-[#000000]">
                                            {subReply.username}
                                          </h2>
                                          <p className="text-xs text-[#000000] w-full break-words">
                                            {subReply.text}
                                          </p>
                                        </div>

                                        {/* Comment like button */}
                                        <div className="flex flex-col items-center">
                                          <button
                                            onClick={() =>
                                              handleLikeSubcommentReply(
                                                subReply.reel_subcomment_id,
                                                subReply.post_reply_id
                                              )
                                            }
                                          >
                                            <img
                                              src={
                                                subReply?.is_like === true
                                                  ? "/assets/filled_heart.png"
                                                  : "/assets/heart1.png"
                                              }
                                              className="w-[16px] h-[16px]"
                                            />
                                          </button>
                                          <span className="text-xs text-[#000000] opacity-50">
                                            {subReply?.total_like_count}
                                          </span>
                                        </div>
                                      </div>
                                      {/* Time and Reply Button */}
                                      <div className="text-xs text-[#656565] space-x-2 mt-1">
                                        <span>
                                          {formatTimeAgo(subReply.created_at)}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}{" "}
                    </div>
                  </div>
                </div>
              ))}
              {loadingMore && <p className="text-center py-2">Loading...</p>}
            </div>

            {/* Bottom Add Comment div */}
            <div className="flex flex-col bg-white shadow-[0px_-4px_13.3px_0px_#0000000A]">
              {/* Like, Comment, Send Buttons */}
              <div className="flex justify-between px-5 py-3">
                <div className="flex gap-4">
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleLikeReel(localReelDetails?.post_id ?? 0)}
                    >
                      <img
                        src={
                          localReelDetails?.is_liked === "1"
                            ? "/assets/filled_heart.png"
                            : "/assets/heart1.png"
                        }
                        // src="/assets/heart1.png"
                        className="w-[24px] h-[24px]"
                      />
                    </button>
                    <p className="font-gilroy_md text-[#3A3333]">
                      {localReelDetails?.total_like}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button>
                      <img
                        src="/assets/comment1.png"
                        className="w-[20px] h-[20px]"
                      />
                    </button>
                    <p className="font-gilroy_md text-[#3A3333]">
                      {ReelDetails?.total_comment}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={openShareReelModal}>
                      <img
                        src="/assets/send1.png"
                        className="w-[20px] h-[20px]"
                      />
                    </button>
                    <p className="font-gilroy_md text-[#3A3333]">
                      {localReelDetails?.total_share}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() =>
                    handleBookmarkReel(
                      localReelDetails?.post_id ?? 0,
                      localReelDetails?.post_type ?? ""
                    )
                  }
                >
                  {/* <img src="/assets/savepost1.png" className="w-5 h-5" /> */}
                  <img
                    src={
                      localReelDetails?.is_bookmark === "1"
                        ? "/assets/filled_save.png"
                        : "/assets/savepost1.png"
                    }
                    className="w-5 h-5"
                  />
                </button>
              </div>

              {/* Write a Comment */}
              <div className="border-t px-5 py-2 flex items-center">
                <button onClick={handleTogglePicker} type="button">
                  {" "}
                  <img
                    src="/assets/smile.png"
                    alt="emoji"
                    className="w-6 h-6"
                  />
                </button>
                {/* Emoji Picker */}
                {showPicker && (
                  <div ref={pickerRef} className="absolute bottom-12 z-50">
                    <EmojiPicker onEmojiClick={handleEmojiClick} />
                  </div>
                )}

                <input
                  type="text"
                  placeholder={translate("Write a comment")}
                  className="flex-1 px-3 py-2 text-sm  rounded-lg focus:outline-none"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !sending && text) {
                      e.preventDefault();
                      handleAddComment();
                    }
                  }}
                />
                <button
                  className="w-[60px] py-2 text-sm text-white rounded-lg bg-gradient-custom"
                  onClick={handleAddComment}
                >
                  {" "}
                  {sending ? (
                    <>
                      <ClipLoader loading={sending} size={10} color="#FFFFFF" />
                    </>
                  ) : (
                    <><TextTranslate text="Send"/></>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isShareReelModalVisible && (
        <ShareReelUsersList
          onShareSuccess={() => incrementShareCount()}
        />
      )}
    </>
  );
};

export default ReelComment;



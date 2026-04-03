"use client";
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Cookies from "js-cookie";
import { useGetAllPostReelsQuery } from "../store/api/GetAllPostReel";
import useApiPost from "../hooks/postData";
import toast from "react-hot-toast";
import EmojiPicker, { Theme } from "emoji-picker-react";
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
import { showSuccessToast } from "../components/Toast/SuccessToast";
import { showErrorToast } from "../components/Toast/ErrorToast";


// ===========================================
interface DialogBoxProps {
  videoSrc: string;
  postId: string;
  isMuted: boolean
  onClose: () => void;
  onMuteToggle: (isMuted: boolean) => void;
  onCommentSuccess: () => void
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
      videoRef.current.play().catch(() => { });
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
  const handleEmojiClick = (emojiObject: { emoji: string }) => {
    setText((prev) => prev + emojiObject.emoji);
  };
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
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

  // const handleBookmarkReel = async (postId: number, postType: string) => {
  //   if (!localReelDetails) return;

  //   // Immediately update UI
  //   setLocalReelDetails({
  //     ...localReelDetails,
  //     is_bookmark: localReelDetails.is_bookmark === "1" ? "0" : "1",
  //   });

  //   try {
  //     await postData("/bookmark_post", { post_id: postId, type: postType });
  //     toast.success("Bookmarked Post");
  //   } catch (error) {
  //     toast.error("Failed to bookmark");
  //     // Optionally revert UI back to previous state
  //     setLocalReelDetails(ReelDetails);
  //   }
  // };

  // const handleLikeReel = async (postId: number) => {
  //   if (!localReelDetails) return;

  //   setLocalReelDetails({
  //     ...localReelDetails,
  //     is_liked: localReelDetails.is_liked === "1" ? "0" : "1",
  //     total_like:
  //       localReelDetails.is_liked === "1"
  //         ? String(Number(localReelDetails.total_like) - 1)
  //         : String(Number(localReelDetails.total_like) + 1),
  //   });

  //   try {
  //     const response = await postData("/like_reel", { reel_id: postId });
  //     showSuccessToast(response?.message);
  //   } catch (error) { }
  // };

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
        showErrorToast(error?.data?.message  || "Failed to fetch replies." , "Something went wrong.");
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
      showErrorToast("Failed to fetch comments." , "Something went wrong.");
    }
    setLoadingMore(false);
  };

 const handleLikeComment = async (commentId: string) => {
    let previousComments: any[] = [];
    let actionType: "liked" | "unliked" = "liked";

    setComments((prevComments) => {
      previousComments = prevComments;
      return prevComments.map((comment) => {
        if (comment.comment_id === commentId) {
          const isCurrentlyLiked =
            comment.is_like === true ||
            comment.is_like === "1" ||
            comment.is_like === 1;

          actionType = isCurrentlyLiked ? "unliked" : "liked";

          return {
            ...comment,
            is_like: !isCurrentlyLiked,
            total_like_count: isCurrentlyLiked
              ? Math.max(0, (comment.total_like_count || 0) - 1)
              : (comment.total_like_count || 0) + 1,
          };
        }
        return comment;
      });
    });

    try {
      await postData("/comment_like_reel", {
        reel_id: postId,
        reel_comment_id: commentId,
      });

      // Added sublines to Success Toast
      showSuccessToast(
        actionType === "liked" ? "Liked comment" : "Unliked comment",
        actionType === "liked" ? "You liked this comment." : "Removed from liked comments."
      );
    } catch (error: any) {
      setComments(previousComments);
      // Added subline to Error Toast
      showErrorToast(error?.data?.message || "Failed to update like", "Something went wrong.");
    }
  };

  const handleLikeSubComment = async (
    postId: string,
    subCommentId: string,
    commentId: string
  ) => {
    let previousRepliesState: any;
    let actionType: "liked" | "unliked" = "liked";

    setReplies((prevReplies) => {
      previousRepliesState = prevReplies;
      const currentReplies = prevReplies[commentId] || [];

      return {
        ...prevReplies,
        [commentId]: currentReplies.map((reply) => {
          if (reply.reel_sub_comment_id === subCommentId) {
            const isCurrentlyLiked =
              reply.is_like === true ||
              reply.is_like === "1" ||
              reply.is_like === 1;

            actionType = isCurrentlyLiked ? "unliked" : "liked";

            return {
              ...reply,
              is_like: !isCurrentlyLiked,
              total_like_count: isCurrentlyLiked
                ? Math.max(0, (reply.total_like_count || 0) - 1)
                : (reply.total_like_count || 0) + 1,
            };
          }
          return reply;
        }),
      };
    });

    try {
      await postData("/sub_comment_like_reel", {
        reel_id: postId,
        reel_sub_comment_id: subCommentId,
      });

      // Added sublines to Success Toast
      showSuccessToast(
        actionType === "liked" ? "Liked reply" : "Unliked reply",
        actionType === "liked" ? "You liked this reply." : "Like removed from reply."
      );
    } catch (error: any) {
      setReplies(previousRepliesState);
      // Added subline to Error Toast
      showErrorToast(error?.data?.message || "Failed to update like", "Something went wrong.");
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
        showErrorToast(
          error?.data?.message || "Failed to fetch subcomment replies." , "Something went wrong."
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
      
      // Determine what kind of comment we are adding for the toast subline
      const isNestedReply = replyToCommentId && replyToSubcommentId;
      const isReply = replyToCommentId && !replyToSubcommentId;
      
      const successSubline = isNestedReply 
        ? "Your reply to the thread has been added." 
        : isReply 
        ? "Your reply has been added." 
        : "Your comment is now live.";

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

      // Reset input and show toast with custom subline
      showSuccessToast("Comment Added Successfully!", successSubline);
      onCommentSuccess();
      setText("");
      resetReplyState();
    } catch (error: any) {
      // Error toast with descriptive subline
      showErrorToast(
        error?.data?.message || "Failed to add comment.", 
        "Something went wrong."
      );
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


  console.log("Video source 12@3", videoSrc)


const handleLikeSubcommentReply = async (
  subCommentId: string, // this is the parent key in subCommentReplies
  replyId: string
) => {
  let previousState: any;
  let actionType: "liked" | "unliked" = "liked";

  setSubCommentReplies((prevReplies) => {
    previousState = prevReplies;
    const currentReplies = prevReplies[subCommentId] || [];
    
    return {
      ...prevReplies,
      [subCommentId]: currentReplies.map((subReply) => {
        if (subReply.post_reply_id === replyId) {
          const isCurrentlyLiked = 
            subReply.is_like === true || 
            subReply.is_like === "1" || 
            subReply.is_like === 1;
          
          actionType = isCurrentlyLiked ? "unliked" : "liked";
          
          return {
            ...subReply,
            is_like: !isCurrentlyLiked,
            total_like_count: isCurrentlyLiked
              ? Math.max(0, (subReply.total_like_count || 0) - 1)
              : (subReply.total_like_count || 0) + 1,
          };
        }
        return subReply;
      }),
    };
  });

  try {
    const response = await postData("/reply_like_reel", {
      reel_subcomment_id: subCommentId,
      reel_reply_id: replyId,
    });
    
    // Updated with sublines
    showSuccessToast(
      actionType === "liked" ? "Liked reply" : "Unliked reply",
      actionType === "liked" ? "You liked this reply." : "Like removed from reply."
    );
  } catch (error) {
    // Revert on failure
    setSubCommentReplies(previousState);
    
    // Updated with subline
    showErrorToast("Failed to update reply like", "Something went wrong.");
  }
};


  console.log("Reel Details @#12", getGlobalMuted);

  return (
    <>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center pointer-events-none p-4 sm:p-6">
        <div className="relative bg-[var(--bg-primary)] rounded-[10px] w-full max-w-[400px] sm:max-w-[380px] 
                  h-full max-h-[80vh] md:max-h-[67vh] 
                  overflow-hidden shadow-sm
                  border border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] pointer-events-auto 
                  flex flex-col
                  xl:ml-auto xl:mr-32
                  md:ml-60 md:mr-auto
                  transition-all duration-300 ease-in-out">

          <button
            className="absolute top-4 right-4 text-[var(--text-secondary)] hover:text-[var(--text-primary)] z-[100]  w-8 h-8 flex items-center justify-center transition-colors "
            onClick={onClose}
          >
            ✕
          </button>
          {/* Right Comment Section */}
          <div className="flex flex-col h-full max-h-[80vh] text-[var(--text-primary)]">
            {/* Profile Header */}
            <div className="flex items-center py-2 px-4 border-b border-[var(--border-colordark)]">
              <div className="relative w-[45px] h-[45px] flex-shrink-0 flex items-center">
                {userStory &&
                  userStory.length > 0 &&
                  (() => {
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
                        className="w-full h-full"
                      />
                    );
                  })()}

                {/* Profile Pic */}
                {isLoading ? (
                  <div className="h-[36px] w-[36px] bg-gray-700 absolute inset-0 m-auto rounded-full animate-pulse" />
                ) : (
                  <img
                    src={ReelDetails?.profile_pic}
                    alt="User"
                    className="absolute inset-0 rounded-full m-auto h-[36px] w-[36px] object-cover"
                  />
                )}
              </div>

              <div className="px-3">
                {isLoading ? (
                  <div className="space-y-2">
                    <div className="h-2 w-24 bg-gray-700 rounded-md animate-pulse" />
                    <div className="h-2 w-16 bg-gray-700 rounded-md animate-pulse" />
                  </div>
                ) : (
                  <>
                    <h2 className="font-gilroy_semibold text-[var(--text-primary)] font-medium text-sm">
                      {ReelDetails?.username}
                    </h2>
                    <p className="font-gilroy_md text-xs text-[var(--text-secondary)]">
                      {ReelDetails?.location}
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="px-5 py-3 ">
              {isLoading ? (
                <div className="space-y-2">
                  <div className="h-3 w-full bg-gray-700 rounded-md animate-pulse" />
                  <div className="h-3 w-3/4 bg-gray-700 rounded-md animate-pulse" />
                </div>
              ) : (
                <>
                  <p className="font-gilroy_regular text-sm text-[var(--text-secondary)]">
                    {ReelDetails?.text}
                  </p>
                  <p className="text-[var(--text-secondary)] font-poppins text-[10px] pt-2 uppercase">
                    {formatDateTime(ReelDetails?.created_at ?? "")}
                  </p>
                </>
              )}
            </div>

            {/* Scrollable Comments Section*/}
            <div
              className="flex-1 px-4 py-1 overflow-y-auto overflow-x-hidden"
              ref={commentsEndRef}
              onScroll={handleScroll}
              style={{
                msOverflowStyle: 'none',  /* IE and Edge */
                scrollbarWidth: 'none',   /* Firefox */
              }}
            >
              {/* Standard CSS to hide scrollbars for Chrome, Safari, and Opera */}
              <style jsx>{`
                div::-webkit-scrollbar {
                  display: none;
                }
              `}</style>
              {comments?.map((comment) => (
                <div key={comment.comment_id} className="py-3">
                  <div className="flex group">
                    <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                      <img
                        src={comment.profile_pic}
                        alt="profile"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="px-3 flex-1">
                      <div className="flex justify-between items-start">
                        <div className="flex-1 min-w-0 pr-2"> {/* Added min-w-0 and padding-right */}
                          <div className="flex flex-wrap items-baseline gap-x-2">
                            <span className="font-gilroy_semibold font-bold text-xs text-[var(--text-primary)] shrink-0">
                              {comment.username}
                            </span>
                            <span className="font-gilory_medium font-semibold text-xs text-[var(--text-secondary)] break-all whitespace-normal">
                              {comment.text}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 mt-1 text-[11px] text-[var(--text-secondary)]">
                            <span>{formatTimeAgo(comment.created_at)}</span>
                            {comment.total_like_count > 0 && (
                              <span className="font-semibold">{comment.total_like_count} likes</span>
                            )}
                            <button
                              className="font-semibold hover:text-[var(--text-primary)]"
                              onClick={() => handleReply(comment.comment_id, comment.username)}
                            >
                              Reply
                            </button>
                          </div>
                        </div>

                        <button
                          className="pt-1"
                          onClick={() => handleLikeComment(comment.comment_id)}
                        >
                        <img
  src={comment.is_like ? "/assets/filled_heart.png" : "/assets/heart1.png"}
  className={`w-[13px] h-[13px] ${
    !comment.is_like ? "opacity-40 img-theme" : ""
  }`}
/>
                        </button>
                      </div>

                      {comment?.total_comment_count > 0 && (
                        <div className="mt-2 flex items-center gap-4">
                          <div className="w-8 border-t border-[var(--border-colordark)]"></div>
                          <button
                            className="text-[11px] font-semibold text-[var(--text-secondary)]"
                            onClick={() => handleToggleReplies(comment.comment_id)}
                          >
                            {showReplies[comment.comment_id]
                              ? "Hide replies"
                              : `View replies (${comment.total_comment_count})`}
                          </button>
                        </div>
                      )}
{showReplies[comment.comment_id] && (
  <div className="mt-3 space-y-3">
    {replies[comment.comment_id]?.map((reply) => (
      <div key={reply.comment_id} className="flex gap-3">
        <div className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0">
          <img
            src={reply.profile_pic}
            alt="profile"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1">
          <div className="flex justify-between">
            <div className="text-xs">
              <span className="font-bold mr-2">{reply.username}</span>
              <span className="text-[var(--text-secondary)]">{reply.text}</span>
            </div>
            <button onClick={() => handleLikeSubComment(postId, reply.reel_sub_comment_id, reply.comment_id)}>
              <img
                src={reply.is_like ? "/assets/filled_heart.png" : "/assets/heart1.png"}
                className={`w-[10px] h-[10px] ${
                  !reply.is_like ? "opacity-60 img-theme" : ""
                }`}
              />
            </button>
          </div>
          <div className="flex gap-3 mt-1 text-[10px] text-[var(--text-secondary)]">
            <span>{formatTimeAgo(reply.created_at)}</span>
            <button onClick={() => handleSubcommentReply(reply.reel_sub_comment_id, reply.comment_id, reply.username)}>
              Reply
            </button>
          </div>

          {/* ADD THIS SECTION: Subcomment show/hide button for 3rd level replies */}
          {reply.total_reply_count > 0 && (
            <div className="mt-2 flex items-center gap-4">
              <div className="w-6 border-t border-[var(--border-colordark)]"></div>
              <button
                className="text-[10px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                onClick={() => handleToggleSubCommentReplies(
                  reply.reel_sub_comment_id,
                  reply.comment_id
                )}
              >
                {subCommentReplies[reply.reel_sub_comment_id]
                  ? "Hide replies"
                  : `View replies (${reply.total_reply_count})`}
              </button>
            </div>
          )}

          {/* ADD THIS SECTION: Display nested replies (3rd level) */}
          {subCommentReplies[reply.reel_sub_comment_id]?.map((subReply) => (
            <div key={subReply.post_reply_id} className="mt-3 ml-6 space-y-3">
              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full overflow-hidden flex-shrink-0">
                  <img
                    src={subReply.profile_pic}
                    alt="profile"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div className="text-xs flex-1">
                      <span className="font-bold mr-2 text-[11px]">{subReply.username}</span>
                      <span className="text-[var(--text-secondary)] text-[11px] break-words">
                        {subReply.text}
                      </span>
                    </div>
                    <button 
                      className="ml-2 flex-shrink-0"
                      onClick={() => handleLikeSubcommentReply(
                        String(subReply.reel_subcomment_id),
                        subReply.post_reply_id
                      )}
                    >
                      <img
                        src={subReply?.is_like === true ? "/assets/filled_heart.png" : "/assets/heart1.png"}
                        className={`w-[9px] h-[9px] ${
                          !subReply?.is_like ? "opacity-60 img-theme" : ""
                        }`}
                      />
                    </button>
                  </div>
                  <div className="flex gap-2 mt-1 text-[9px] text-[var(--text-secondary)]">
                    <span>{formatTimeAgo(subReply.created_at)}</span>
                    {subReply.total_like_count > 0 && (
                      <span>{subReply.total_like_count} likes</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
)}
                    </div>
                  </div>
                </div>
              ))}
              {loadingMore && <p className="text-center text-xs py-2 text-[var(--text-secondary)]">Loading...</p>}
            </div>
            {/* Compact Input Section */}
            <div className="px-4 pb-3 pt-3 border-t border-[var(--border-colordark)] relative">
              <div className="flex items-center border border-[var(--border-colordark)] rounded-xl px-3.5 py-2 bg-[var(--bg-secondary)] focus-within:border-[var(--border-colordark)] transition-all">
                {/* Emoji Button */}
                <button onClick={handleTogglePicker} className=" hover:opacity-100 transition-opacity">
                  <img src="/assets/smile.png" alt="emoji" className="w-4 h-4  img-theme  -mt-[1px]" />
                </button>
                {showPicker && (
                  <div
                    ref={pickerRef}
                    className="absolute bottom-full left-5 mb-2 z-[100] shadow-2xl"
                    style={{ width: "100%", maxWidth: "320px" }}
                  >

                    <EmojiPicker
                      onEmojiClick={handleEmojiClick}
                      theme={Theme.DARK}
                      width="100%"
                      height={350}
                      searchDisabled={false}
                      skinTonesDisabled={true}
                      previewConfig={{ showPreview: false }}
                      categories={[
                        { category: "suggested" as any, name: "Recently Used" },
                        { category: "smileys_people" as any, name: "" },
                        { category: "animals_nature" as any, name: "" },
                        { category: "food_drink" as any, name: "" },
                        { category: "travel_places" as any, name: "" },
                        { category: "activities" as any, name: "" },
                        { category: "objects" as any, name: "" },
                        { category: "symbols" as any, name: "" },
                        { category: "flags" as any, name: "" },
                      ]}
                    />
                  </div>
                )}

                <input
                  type="text"
                  placeholder="Add a comment..."
                  className="flex-1 bg-transparent px-2 text-[13px] text-[var(--text-primary)] font-gilroy_md focus:outline-none placeholder:text-[var(--text-secondary)]"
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
                  className={`text-xs font-gilroy_semibold transition-colors ${!text || sending ? "text-[var(--text-primary)]/20" : "text-[var(--text-primary)]"}
                    }`}
                  onClick={handleAddComment}
                  disabled={!text || sending}
                >
                  {sending ? <ClipLoader size={10} color="!#FFFFFF" /> : "Post"}
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>

      {isShareReelModalVisible && (
        <ShareReelUsersList
          onShareSuccess={() => incrementShareCount()} reelId={""}/>
      )}
    </>
  );
};

export default ReelComment;



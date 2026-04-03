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
import { showErrorToast } from "../components/Toast/ErrorToast";
import { showSuccessToast } from "../components/Toast/SuccessToast";
import { setUserId } from "../store/Slice/SetUserIdForChatOpen";
import { useRouter } from "next/navigation";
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
  const router = useRouter();
  const [previousUrl, setPreviousUrl] = useState<string>('');

  // Update URL when component mounts
 // Update URL when component mounts
useEffect(() => {
  // Store current URL for restoration
  const currentPath = window.location.pathname + window.location.search;
  console.log('DEBUG ReelComment - Current path:', currentPath);
  setPreviousUrl(currentPath);
  
  // Only save to localStorage if we're not already on the Reels/[id] page
  if (!currentPath.includes('/Reels/')) {
    console.log('DEBUG ReelComment - Saving to localStorage:', currentPath);
    localStorage.setItem("modalRedirectUrl", currentPath);
    
    // Use replaceState instead of pushState to avoid adding to history
    console.log('DEBUG ReelComment - Changing URL to:', `/Reels/${postId}`);
    window.history.replaceState({}, '', `/Reels/${postId}`);
  } else {
    console.log('DEBUG ReelComment - Already on Reels page, not saving to localStorage');
  }

  // Handle browser back button - just close modal
  const handlePopState = () => {
    handleUrlClose();
  };
  
  window.addEventListener('popstate', handlePopState);
  
  // Cleanup - don't restore URL here, let handleUrlClose do it
  return () => {
    window.removeEventListener('popstate', handlePopState);
  };
}, [postId]); // Remove previousUrl from dependencies
  // Also restore URL when onClose is called (more reliable)
// Close modal and restore URL without page reload
// Prevent body scroll when modal is open
useEffect(() => {
  document.body.style.overflow = 'hidden';
  
  return () => {
    document.body.style.overflow = 'unset';
  };
}, []);
const handleUrlClose = () => {
  console.log('DEBUG ReelComment - handleUrlClose called');
  
  // Get the saved URL from localStorage
  const savedUrl = localStorage.getItem("modalRedirectUrl");
  console.log('DEBUG ReelComment - Saved URL from localStorage:', savedUrl);
  
  // Only restore URL if we have a saved URL and we're on the modal page
  if (savedUrl && !savedUrl.includes('/Reels/')) {
    // Use replaceState to change URL without causing page reload
    console.log('DEBUG ReelComment - Restoring URL to:', savedUrl);
    window.history.replaceState({}, '', savedUrl);
  } else {
    // If we're on the modal page, go back to previous URL
    const currentPath = window.location.pathname;
    if (currentPath.includes('/Reels/')) {
      console.log('DEBUG ReelComment - Using history.back()');
      window.history.back();
    }
  }
  
  // Clear the saved redirect URL
  localStorage.removeItem("modalRedirectUrl");
  
  // Call the original onClose prop
  onClose();
};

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
  
const handleUsernameClick = (username: string) => {
  // Close the modal first
  handleUrlClose();

  // Small delay to ensure modal animation completes before navigation
  setTimeout(() => {
    router.push(`/Profile/${username}`); // Navigate with username instead of userId
  }, 100);
};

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

  const handleCloseVideo = () => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    handleUrlClose(); // Use our handleUrlClose that restores URL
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

 const handleBookmarkReel = async (postId: number, postType: string) => {
    if (!localReelDetails) return;

    const isCurrentlyBookmarked = localReelDetails.is_bookmark === "1";
    const nextStatus = isCurrentlyBookmarked ? "0" : "1";
    const successMessage = isCurrentlyBookmarked ? "Reel Unsaved" : "Reel Saved";

    // Dynamic subline for reels bookmark
    const successSubline = isCurrentlyBookmarked 
      ? "Removed from your bookmarks." 
      : "Added to your bookmarks.";

    // Optimistic UI Update
    setLocalReelDetails({
      ...localReelDetails,
      is_bookmark: nextStatus,
    });

    try {
      await postData("/bookmark_post", { post_id: postId, type: postType });

      // Custom Snapta Success Toast with subline
      showSuccessToast(successMessage, successSubline);

    } catch (error) {
      // Revert UI on failure
      setLocalReelDetails(localReelDetails);

      // Custom Snapta Error Toast with subline
      showErrorToast("Failed to update bookmark", "Something went wrong.");
    }
  };

  const handleLikeReel = async (postId: number) => {
    if (!localReelDetails) return;

    const isCurrentlyLiked = localReelDetails.is_liked === "1";
    const nextStatus = isCurrentlyLiked ? "0" : "1";
    const successMessage = isCurrentlyLiked ? "Reel Unliked" : "Reel Liked";

    // Dynamic subline for reels like
    const successSubline = isCurrentlyLiked 
      ? "Like removed from this reel." 
      : "You liked this reel.";

    // Calculate new like count
    const currentCount = Number(localReelDetails.total_like) || 0;
    const nextCount = isCurrentlyLiked ? currentCount - 1 : currentCount + 1;

    // Optimistic UI Update
    setLocalReelDetails({
      ...localReelDetails,
      is_liked: nextStatus,
      total_like: String(Math.max(0, nextCount)),
    });

    try {
      await postData("/like_reel", { reel_id: postId });

      // Custom Snapta Success Toast with subline
      showSuccessToast(successMessage, successSubline);

    } catch (error) {
      // Revert UI on failure
      setLocalReelDetails(localReelDetails);

      // Custom Snapta Error Toast with subline
      showErrorToast("Failed to update like", "Something went wrong.");
    }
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
        showErrorToast(error?.data?.message  || "Failed to fetch replies.", "Something went wrong.");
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
      showErrorToast("Failed to fetch comments.");
    }
    setLoadingMore(false);
  };


const handleLikeComment = async (commentId: string) => {
    const targetComment = comments.find(c => c.comment_id === commentId);
    if (!targetComment) return;

    const isCurrentlyLiked = targetComment.is_like === true;
    const successMessage = isCurrentlyLiked ? "Comment Unliked" : "Comment Liked";
    const successSubline = isCurrentlyLiked ? "Removed from your liked comments." : "You liked this comment.";

    // 1. Optimistically update local comments state
    setComments((prevComments) =>
      prevComments.map((comment) => {
        if (comment.comment_id === commentId) {
          return {
            ...comment,
            is_like: !isCurrentlyLiked,
            total_like_count: isCurrentlyLiked
              ? Math.max(0, comment.total_like_count - 1)
              : comment.total_like_count + 1,
          };
        }
        return comment;
      })
    );

    try {
      // 2. Call backend
      await postData("/comment_like_reel", {
        reel_id: postId,
        reel_comment_id: commentId,
      });

      // 3. Custom Snapta Success Toast
      showSuccessToast(successMessage, successSubline);

    } catch (error: any) {
      // 4. Rollback on failure
      setComments((prevComments) =>
        prevComments.map((comment) =>
          comment.comment_id === commentId ? targetComment : comment
        )
      );
      showErrorToast(error?.data?.message || "Failed to update like", "Something went wrong.");
    }
  };

  const handleLikeSubComment = async (
    postId: string,
    subCommentId: string,
    commentId: string
  ) => {
    const targetReply = replies[commentId]?.find(r => r.reel_sub_comment_id === subCommentId);
    if (!targetReply) return;

    const isCurrentlyLiked = targetReply.is_like === true;
    const successMessage = isCurrentlyLiked ? "Reply Unliked" : "Reply Liked";
    const successSubline = isCurrentlyLiked ? "Like removed from reply." : "You liked this reply.";

    // 1. Optimistically update the specific reply
    setReplies((prevReplies) => ({
      ...prevReplies,
      [commentId]: prevReplies[commentId]?.map((reply) => {
        if (reply.reel_sub_comment_id === subCommentId) {
          return {
            ...reply,
            is_like: !isCurrentlyLiked,
            total_like_count: isCurrentlyLiked
              ? Math.max(0, reply.total_like_count - 1)
              : reply.total_like_count + 1,
          };
        }
        return reply;
      }),
    }));

    try {
      // 2. Call backend
      await postData("/sub_comment_like_reel", {
        reel_id: postId,
        reel_sub_comment_id: subCommentId,
      });

      // 3. Custom Snapta Success Toast
      showSuccessToast(successMessage, successSubline);

    } catch (error) {
      // 4. Rollback on failure
      setReplies((prevReplies) => ({
        ...prevReplies,
        [commentId]: prevReplies[commentId]?.map((reply) =>
          reply.reel_sub_comment_id === subCommentId ? targetReply : reply
        ),
      }));
      showErrorToast("Failed to update reply like", "Something went wrong.");
    }
  };

  const handleAddComment = async () => {
    if (!text.trim()) return;

    const currentText = text;
    setText("");

    const isReply = replyToCommentId || replyToSubcommentId;
    const successMessage = isReply ? "Reply Added" : "Comment Added";
    const successSubline = isReply ? "Your reply is now live." : "Your comment is now live.";

    try {
      setSending(true);

      // Top-Level Comment
      if (!replyToCommentId && !replyToSubcommentId) {
        await postData("/reel_add_comment", {
          reel_id: postId,
          text: currentText,
        });
        await handleGetComments(true);
      }
      // Reply to comment (2nd level)
      else if (replyToCommentId && !replyToSubcommentId) {
        await postData("/reel_add_subcomment", {
          reel_id: postId,
          reel_comment_id: replyToCommentId,
          text: currentText.replace(`@${replyToUsername}`, "").trim(),
        });
        await refreshRepliesForComment(replyToCommentId);
      }
      // Nested reply (3rd level - reply to a reply)
      else if (replyToCommentId && replyToSubcommentId) {
        await postData("/reel_subcomment_add_reply", {
          reel_comment_id: replyToCommentId,
          reel_subcomment_id: replyToSubcommentId,
          text: currentText.replace(`@${replyToUsername}`, "").trim(),
        });
        await refreshNestedReplies(replyToSubcommentId, replyToCommentId);
      }

      showSuccessToast(successMessage, successSubline);
      onCommentSuccess();
      resetReplyState();

    } catch (error: any) {
      console.error(error);
      // showErrorToast(error?.data?.message || "Failed to add comment", "Something went wrong.");
      // setText(currentText);
    } finally {
      setSending(false);
    }

    refetch();
  };

  const handleLikeSubcommentReply = async (
    subCommentId: string,
    replyId: string
  ) => {
    const targetReply = subCommentReplies[subCommentId]?.find(r => r.post_reply_id === replyId);
    if (!targetReply) return;

    const isCurrentlyLiked = targetReply.is_like === true;
    const successMessage = isCurrentlyLiked ? "Reply Unliked" : "Reply Liked";
    const successSubline = isCurrentlyLiked ? "Removed from liked replies." : "You liked this reply.";

    // 1. Optimistic UI Update
    setSubCommentReplies((prevReplies) => ({
      ...prevReplies,
      [subCommentId]: prevReplies[subCommentId]?.map((subReply) => {
        if (subReply.post_reply_id === replyId) {
          return {
            ...subReply,
            is_like: !isCurrentlyLiked,
            total_like_count: isCurrentlyLiked
              ? Math.max(0, subReply.total_like_count - 1)
              : subReply.total_like_count + 1,
          };
        }
        return subReply;
      }),
    }));

    try {
      // 2. Call backend
      await postData("/reply_like_reel", {
        reel_subcomment_id: subCommentId,
        reel_reply_id: replyId,
      });

      // 3. Custom Snapta Success Toast
      showSuccessToast(successMessage, successSubline);

    } catch (error) {
      // 4. Rollback on failure
      setSubCommentReplies((prevReplies) => ({
        ...prevReplies,
        [subCommentId]: prevReplies[subCommentId]?.map((subReply) =>
          subReply.post_reply_id === replyId ? targetReply : subReply
        ),
      }));

      // 5. Custom Snapta Error Toast
      showErrorToast("Failed to update reply like", "Something went wrong.");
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
  commentId: string
) => {
  // Toggle visibility
  setSubCommentReplies((prev) => ({
    ...prev,
    [subcommentId]: prev[subcommentId] ? null : [],
  }));

  // If already loaded or currently loading, don't fetch again
  if (subCommentReplies[subcommentId] !== undefined && subCommentReplies[subcommentId] !== null) {
    return;
  }

  try {
    let allReplies: any[] = [];
    let page = 1;
    let totalPages = 1;

    do {
      const response = await postData("/reel_reply_on_comment", {
        reel_subcomment_id: subcommentId,
        reel_comment_id: commentId,
        page_no: page.toString(),
      });

      if (Array.isArray(response?.all_post_comment) && response.all_post_comment.length > 0) {
        allReplies = [...allReplies, ...response.all_post_comment];
      }

      totalPages = response?.total_page || 1;
      page++;
    } while (page <= totalPages);

    // Update subCommentReplies with all fetched replies
    setSubCommentReplies((prev) => ({
      ...prev,
      [subcommentId]: allReplies,
    }));
  } catch (error: any) {
    showErrorToast(
      error?.data?.message || "Failed to fetch subcomment replies.",
      "Something went wrong."
    );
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



// Helper function to refresh replies for a specific comment
const refreshRepliesForComment = async (commentId: string) => {
  try {
    const response = await postData("/reel_on_comment", {
      reel_id: postId,
      page_no: "1",
      comment_id: commentId,
    });

    if (response?.all_reel_comment) {
      setReplies((prevReplies) => ({
        ...prevReplies,
        [commentId]: response.all_reel_comment,
      }));
    }
  } catch (error) {
    console.error("Failed to refresh replies:", error);
  }
};

// Helper function to refresh nested replies
// Helper function to refresh nested replies
const refreshNestedReplies = async (subcommentId: number, commentId: string) => {
  try {
    let allReplies: any[] = [];
    let page = 1;
    let totalPages = 1;

    do {
      const response = await postData("/reel_reply_on_comment", {
        reel_subcomment_id: subcommentId,
        reel_comment_id: commentId,
        page_no: page.toString(),
      });

      if (Array.isArray(response?.all_post_comment) && response.all_post_comment.length > 0) {
        allReplies = [...allReplies, ...response.all_post_comment];
      }

      totalPages = response?.total_page || 1;
      page++;
    } while (page <= totalPages);

    setSubCommentReplies((prev) => ({
      ...prev,
      [subcommentId]: allReplies,
    }));
  } catch (error) {
    console.error("Failed to refresh nested replies:", error);
  }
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



  console.log("Reel Details @#12", getGlobalMuted);

  return (
    <>
      <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 ">
        {/* <div className="relative bg-[var(--modal-color)] rounded-lg sm:grid sm:grid-cols-2 w-[100%] sm:w-[60%] h-fit overflow-y-auto sm:overflow-hidden"> */}
        <div className="relative bg-[var(--modal-color)] border border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] rounded-lg 
flex flex-col md:flex-col lg:grid lg:grid-cols-2 
lg:w-[60%] sm:w-[70%] w-[90%] 
h-[95vh] lg:h-[90vh] 
overflow-hidden">
          <button
            className="absolute top-2 right-2 text-[var(--text-primary)]  rounded-full px-3 py-1"
            onClick={handleUrlClose}
          >
            ✕
          </button>
          {/* Left Section Video */}
          <div className="relative 
hidden md:flex 
h-[40%] md:h-[40%] lg:h-[90vh] 
w-full justify-center items-center">    <video
              ref={videoRef}
              autoPlay
              loop={true}
              muted={muted}
              playsInline
              onClick={handleVideoClick}
              className="w-full relative h-full object-contain rounded-l-lg cursor-pointer "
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
                  className="p-4 bg-black/40 bg-opacity-50 backdrop-blur-md rounded-full"
                >
                  <Image
                    src={isPlaying ? "/assets/Pause.png" : "/assets/play.png"}
                    alt="play_pause"
                    height={20}
                    width={20}
                    className="img-theme"
                  />
                </button>
              </div>
            )}

            {/* Mute/Unmute and Play Button */}
            <div className="flex gap-4 absolute bottom-6 right-6">
              <button
                className="
      /* Light Mode: Using a soft dark tint with low opacity for a modern 'glass' look */
      bg-black/30
      
      /* Dark Mode Override: Using your specific modal variable */
      dark:bg-black/30 
      
      backdrop-blur-md rounded-full p-2 transition-all duration-200 
      hover:scale-105 active:scale-95
    "
                onClick={handleMuteToggle}
              >
                <Image
                  src={muted ? "/assets/muted.png" : "/assets/unmuted.png"}
                  alt="mute_unmute"
                  width={20}
                  height={20}
                  /* In light mode (bg-black/10), we want the icon to stay dark.
                     In dark mode, 'img-theme' usually handles the light/dark flip.
                  */
                  className="img-theme dark:invert-0"
                />
              </button>
            </div>
          </div>

          {/* Right Comment Section */}
          <div className="bg-[var(--modal-color)] border-l border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] shadow-[0px_2px_10px_0px_#0000001F] flex flex-col 
h-[65%] md:h-[60%] lg:h-[90vh] 
overflow-x-hidden">
            {/* Profile Header */}
            <div className="flex items-center py-2 px-4 flex-shrink-0">
              <div className="relative w-[60px] h-[60px] flex-shrink-0 flex items-center">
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
                      />
                    );
                  })()}
                {isLoading ? (
                  <div className="h-[50px] w-[48px] bg-gray-300">
                    <RoundedShimmer />
                  </div>
                ) : (
                  <img
                    src={ReelDetails?.profile_pic}
                    alt="User"
                    height={100}
                    width={100}
                    className="absolute inset-0 rounded-full m-auto h-[50px] w-[48px]"
                  />
                )}
              </div>
              {isLoading ? (
                <div className="px-2">
                  <div className="h-2 w-24 bg-gray-300 rounded-md mb-2 animate-pulse" />
                  <div className="h-2 w-20 bg-gray-300 rounded-md animate-pulse" />
                </div>
              ) : (
                <div className="px-2 min-w-0">
                  <h2 
  className="font-gilroy_semibold text-[var(--text-primary)] font-semibold text-base truncate cursor-pointer hover:underline"
  onClick={() => ReelDetails?.username && handleUsernameClick( ReelDetails.username)}
>
  {ReelDetails?.username}
</h2>
                  <p className="font-gilroy_md text-sm text-[var(--text-secondary)] truncate">
                    {ReelDetails?.location}
                  </p>
                </div>
              )}
            </div>
            <div className="px-5 flex-shrink-0">
              {isLoading ? (
                <>
                  <div className="h-3 w-full bg-gray-300 rounded-md mb-2 animate-pulse" />
                  <div className="h-3 w-3/4 bg-gray-300 rounded-md mb-2 animate-pulse" />
                  <div className="h-3 w-1/4 bg-gray-300 rounded-md mt-3 animate-pulse" />
                </>
              ) : (
                <>
                  <p className="font-gilroy_regular text-sm text-[var(--text-primary)] break-words">
                    {ReelDetails?.text}
                  </p>
                  <p className="text-[var(--text-secondary)] font-poppins text-xs pt-1">
                    {formatDateTime(ReelDetails?.created_at ?? "")}
                  </p>
                </>
              )}
            </div>
            <div className="text-[#f0f0f0] pt-1.5 flex-shrink-0">
              <hr className="border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_05%)]"></hr>
            </div>

            {/* Scrollable Comments Section - Added overflow-x-hidden */}
            <div
              className="flex-1 px-5 py-4 overflow-y-auto overflow-x-hidden theme-scrollbar"
              ref={commentsEndRef}
              onScroll={handleScroll}
            >
              {comments?.map((comment) => (
                <div key={comment.comment_id} className="py-4">
                  <div className="flex gap-2">
                    {/* Profile Image */}
                    <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                      <img
                        src={comment.profile_pic}
                        alt="profile"
                        className="w-full h-full object-cover rounded-full"
                      />
                    </div>
                    {/* Username, Comment, and Like Button - Added min-w-0 to allow text wrap */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2">
                        <div className="min-w-0 flex-1">
                          <h2 
  className="font-gilroy_regular font-semibold text-sm text-[var(--text-primary)] truncate cursor-pointer hover:underline"
  onClick={() => handleUsernameClick(comment.username)}
>
  {comment.username}
</h2>
                          <p className="font-gilroy_regular text-xs text-[var(--text-primary)] break-words whitespace-normal">
                            {comment.text}
                          </p>
                        </div>
                        <div className="flex flex-col items-center flex-shrink-0">
                          <button onClick={() => handleLikeComment(comment.comment_id)}>
                            <img
                              src={
                                comment.is_like
                                  ? "/assets/filled_heart.png"
                                  : "/assets/heart1.png"
                              }
                              className={`w-[16px] h-[16px] ${!comment.is_like ? "img-theme" : ""}`}
                            />
                          </button>
                          <span className="text-xs text-[var(--text-primary)]">
                            {comment.total_like_count}
                          </span>
                        </div>
                      </div>

                      <div className="text-xs flex justify-between text-[var(--text-secondary)] mt-1">
                        <div className="flex gap-2">
                          <span>{formatTimeAgo(comment.created_at)}</span>
                          <button onClick={() => handleReply(comment.comment_id, comment.username)}>
                            Reply
                          </button>
                        </div>
                      </div>

                      {comment?.total_comment_count > 0 && (
                        <div className="pt-2 flex items-center justify-start">
                          {/* Removed flex-1 and added a fixed width (w-8) to the horizontal lines */}
                          <hr className="border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] w-8" />

                          <button
                            className="text-xs font-gilroy_semibold text-[var(--text-secondary)] px-2 whitespace-nowrap hover:underline"
                            onClick={() => handleToggleReplies(comment.comment_id)}
                          >
                            {showReplies[comment.comment_id]
                              ? "Hide Replies"
                              : `View Replies (${comment.total_comment_count})`}
                          </button>

                          <hr className="border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] w-8" />
                        </div>
                      )}

                     {showReplies[comment.comment_id] && (
  <div className="mt-2 pl-3">
    {replies[comment.comment_id]?.map((reply) => (
      <div key={reply.comment_id} className="flex gap-3 py-2">
        <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0">
          <img
            src={reply.profile_pic}
            alt="profile"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start gap-2">
            <div className="min-w-0 flex-1">
              <h2 
  className="font-semibold text-sm text-[var(--text-primary)] font-gilroy_regular truncate cursor-pointer hover:underline"
  onClick={() => handleUsernameClick( reply.username)}
>
  {reply.username}
</h2>
              <p className="text-xs text-[var(--text-primary)] break-words whitespace-normal">
                {reply.text}
              </p>
            </div>
            <div className="flex flex-col items-center flex-shrink-0">
              <button onClick={() => handleLikeSubComment(postId, reply.reel_sub_comment_id, reply.comment_id)}>
                <img
                  src={
                    reply.is_like
                      ? "/assets/filled_heart.png"
                      : "/assets/heart1.png"
                  }
                  className={`w-[16px] h-[16px] ${!reply.is_like ? "img-theme" : ""}`}
                />
              </button>
              <span className="text-xs text-[var(--text-primary)] opacity-50">
                {reply.total_like_count}
              </span>
            </div>
          </div>
          <div className="text-xs text-[var(--text-secondary)] space-x-2 mt-1">
            <span>{formatTimeAgo(reply.created_at)}</span>
            <button onClick={() => handleSubcommentReply(reply.reel_sub_comment_id, reply.comment_id, reply.username)}>
              Reply
            </button>
          </div>

          {/* Subcomment show hide button - This is for 3rd level replies */}
          {reply.total_reply_count > 0 && (
            <div className="pt-2 flex items-center justify-start">
              <hr className="border-[var(--border-color)] w-8" />
              <button
                className="text-xs font-gilroy_semibold text-[var(--text-secondary)] px-2 whitespace-nowrap hover:underline"
                onClick={() => handleToggleSubCommentReplies(
                  reply.reel_sub_comment_id,
                  reply.comment_id
                )}
              >
                {subCommentReplies[reply.reel_sub_comment_id]
                  ? "Hide Replies"
                  : `View Replies (${reply.total_reply_count})`}
              </button>
              <hr className="border-[var(--border-color)] w-8" />
            </div>
          )}

          {/* Display nested replies (3rd level) */}
          {subCommentReplies[reply.reel_sub_comment_id]?.map((subReply) => (
            <div key={subReply.post_reply_id} className="flex gap-3 py-2 pl-8 mt-2">
              <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                <img
                  src={subReply.profile_pic}
                  alt="profile"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <h2 
  className="font-semibold text-sm text-[var(--text-primary)] truncate cursor-pointer hover:underline"
  onClick={() => handleUsernameClick(subReply.username)}
>
  {subReply.username}
</h2>
                    <p className="text-xs text-[var(--text-primary)] break-words whitespace-normal">
                      {subReply.text}
                    </p>
                  </div>
                  <div className="flex flex-col items-center flex-shrink-0">
                    <button onClick={() => handleLikeSubcommentReply(
                      String(subReply.reel_subcomment_id),
                      subReply.post_reply_id
                    )}>
                      <img
                        src={
                          subReply?.is_like === true
                            ? "/assets/filled_heart.png"
                            : "/assets/heart1.png"
                        }
                        className={`w-[16px] h-[16px] ${!subReply?.is_like ? "img-theme" : ""}`}
                      />
                    </button>
                    <span className="text-xs text-[var(--text-primary)]">
                      {subReply?.total_like_count || 0}
                    </span>
                  </div>
                </div>
                <div className="text-xs text-[var(--text-secondary)] space-x-2 mt-1">
                  <span>{formatTimeAgo(subReply.created_at)}</span>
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
              {loadingMore && <p className="text-center py-2 text-xs">Loading...</p>}
            </div>

            {/* Bottom Add Comment div */}
            <div className="flex flex-col bg-[var(--modal-color)] shadow-[0px_-4px_13.3px_0px_#0000000A] flex-shrink-0">
              <div className="flex justify-between px-5 py-3">
                <div className="flex gap-4">
                  <div className="flex gap-1 items-center">
                    <button onClick={() => handleLikeReel(localReelDetails?.post_id ?? 0)}>
                      <img
                        src={
                          localReelDetails?.is_liked === "1"
                            ? "/assets/filled_heart.png"
                            : "/assets/heart1.png"
                        }
                        className={`w-[24px] h-[24px] ${localReelDetails?.is_liked === "1" ? "" : "img-theme"
                          }`}
                      />
                    </button>
                    {/* <p className="font-gilroy_md text-[var(--text-primary)] text-sm">{localReelDetails?.total_like}</p> */}
                  </div>
                  <div className="flex gap-1 items-center">
                    <button>
                      <img src="/assets/comment1.png" className="w-[20px] h-[20px] img-theme" />
                    </button>
                    {/* <p className="font-gilroy_md text-[var(--text-primary)] text-sm">{ReelDetails?.total_comment}</p> */}
                  </div>
                  <div className="flex gap-1 items-center">
                    <button onClick={openShareReelModal}>
                      <img src="/assets/send1.png" className="w-[20px] h-[20px] img-theme" />
                    </button>
                    {/* <p className="font-gilroy_md text-[var(--text-primary)] text-sm">{localReelDetails?.total_share}</p> */}
                  </div>
                </div>
                <button onClick={() => handleBookmarkReel(localReelDetails?.post_id ?? 0, localReelDetails?.post_type ?? "")}>
                  <img
                    src={localReelDetails?.is_bookmark === "1" ? "/assets/filled_save.png" : "/assets/savepost1.png"}
                    className="w-5 h-5 img-theme"
                  />
                </button>
              </div>
              <div className="border-t border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] px-5 pb-2 pt-2.5 flex items-center gap-2">
                <button onClick={handleTogglePicker} type="button" className="flex-shrink-0">
                  <img src="/assets/smile.png" alt="emoji" className="w-6 h-6 img-theme -mt-1" />
                </button>
                {showPicker && (
                  <div ref={pickerRef} className="absolute bottom-14 z-50">
                    <EmojiPicker
                      onEmojiClick={handleEmojiClick}
                      // ✅ Update: Make theme dynamic based on your document class
                      theme={document.documentElement.classList.contains("dark") ? Theme.DARK : Theme.LIGHT}
                      width="100%"
                      height={350}
                      searchDisabled={false}
                      skinTonesDisabled={true}
                      previewConfig={{ showPreview: false }}
                      // ✅ Optimization: Use lazyLoadEmojis for better performance
                      lazyLoadEmojis={true}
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
                  placeholder={translate("Write a comment")}
                  className="flex-1 min-w-0  py-2 text-sm bg-transparent text-[var(--text-primary)] focus:outline-none"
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
                  className="w-[60px] flex-shrink-0 py-1.5 text-sm text-white rounded-[10px] bg-gradient-custom flex justify-center items-center"
                  onClick={handleAddComment}
                  disabled={sending || !text.trim()}
                >
                  {sending ? <ClipLoader loading={sending} size={10} color="#FFFFFF" /> : <TextTranslate text="Send" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isShareReelModalVisible && (
  <ShareReelUsersList
    reelId={String(localReelDetails?.post_id ?? "")}
    onShareSuccess={incrementShareCount}
  />
)}
    </>
  );
};

export default ReelComment;



"use client";
import React, { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Cookies from "js-cookie";
import useApiPost from "../hooks/postData";
import toast from "react-hot-toast";
import { useGetAllPostReelsQuery } from "../store/api/GetAllPostReel";
import { useGetBookmarkPostListQuery } from "../store/api/BookmarkPostList";
import EmojiPicker, { Theme } from "emoji-picker-react";
import formatTimeAgo from "../components/FormatDateTime";
import { useGetAllStoryQuery } from "../store/api/GetStoryByUser";
import CommentReport from "./Add_Comment_Report";
import { ClipLoader } from "react-spinners";
import RoundedShimmer from "../components/RoundedShimmer";
import formatDateTime from "../components/formatDateMonthTime";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import { setPostId } from "../store/Slice/PostIdSlice";
import { showModal } from "../store/Slice/modalSlice";
import SharePostUsersList from "../Home/Post/SharePost";
import { useRouter } from "next/navigation";
import { setUserId } from "../store/Slice/SetUserIdForChatOpen";
import TextTranslate from "../utils/TextTranslate";
import { useTranslateText } from "../hooks/useTranslate";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { showSuccessToast } from "../components/Toast/SuccessToast";
import { showErrorToast } from "../components/Toast/ErrorToast";

interface DialogBoxProps {
  images: string[];
  postId: string;
  onClose: () => void;
}

const DialogBox: React.FC<DialogBoxProps> = ({ images, postId, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const router = useRouter();
  const [previousUrl, setPreviousUrl] = useState<string>('');

  // Update URL when component mounts
 // Update URL when component mounts
useEffect(() => {
  // Store current URL for restoration
  const currentPath = window.location.pathname + window.location.search;
  setPreviousUrl(currentPath);

  // Only save to localStorage if we're not already on the Post/[id] page
  if (!currentPath.includes('/Post/')) {
    localStorage.setItem("modalRedirectUrl", currentPath);
    
    // Use replaceState to change URL without adding to history
    window.history.replaceState({}, '', `/Post/${postId}`);
  }

  // Handle browser back button - just close modal
  const handlePopState = () => {
    handleClose();
  };
  
  window.addEventListener('popstate', handlePopState);
  
  // Cleanup - don't restore URL here, let handleClose do it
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
const handleClose = () => {
  // Get the saved URL from localStorage
  const savedUrl = localStorage.getItem("modalRedirectUrl");
  
  // Only restore URL if we have a saved URL and we're on the modal page
  if (savedUrl && !savedUrl.includes('/Post/')) {
    // Use replaceState to change URL without causing page reload
    window.history.replaceState({}, '', savedUrl);
  } else {
    // If we're on the modal page, go back to previous URL
    const currentPath = window.location.pathname;
    if (currentPath.includes('/Post/')) {
      // Try to get the previous URL from history
      window.history.back();
    }
  }
  
  // Clear the saved redirect URL
  localStorage.removeItem("modalRedirectUrl");
  
  // Call the original onClose prop
  onClose();
};

  const handleNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
  };

  const handlePrev = () => {
    setCurrentIndex(
      (prevIndex) => (prevIndex - 1 + images.length) % images.length
    );
  };
  const [showReplies, setShowReplies] = useState<{ [key: string]: boolean }>(
    {}
  );
  const [replies, setReplies] = useState<{ [key: string]: any[] }>({});
  const [subCommentReplies, setSubCommentReplies] = useState<{
    [key: string]: any[];
  }>({});

  const [repliesPage, setRepliesPage] = useState<{ [key: string]: number }>({});
  const [hasMoreReplies, setHasMoreReplies] = useState<{
    [key: string]: boolean;
  }>({});

  const [replyComments, setReplyComments] = useState<any[]>([]);
  const [comments, setComments] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [pageNo, setPageNo] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const commentsEndRef = useRef(null);
  const [hasMoreComments, setHasMoreComments] = useState(true);

  const token = Cookies.get("Snapta_auth_token");
  const [replyToUsername, setReplyToUsername] = useState<string | null>(null);
  const { loading, data, error, postData } = useApiPost();
  console.log("Post IDDDD", postId);
  const [replyToCommentId, setReplyToCommentId] = useState<string | null>(null);
  const translate = useTranslateText()

  // const [replyToSubCommentId,setReplyToSubCommentId] = useState<number | null>(null)
  const [replyToSubcommentId, setReplyToSubcommentId] = useState<number | null>(
    null
  );

  const { data: storyData, refetch: storyRefetch } = useGetAllStoryQuery({
    token: token || "",
  });
  const userStoryData = storyData?.story;

  const {
    data: allData,
    refetch,
    isLoading,
  } = useGetAllPostReelsQuery({
    token: token || "",
  });

  // State for directly fetched post details (for deep linking)
  const [directPostDetails, setDirectPostDetails] = useState<any>(null);
  const [isFetchingDirect, setIsFetchingDirect] = useState(false);

  // Fetch post directly if not found in allData
  useEffect(() => {
    const fetchPostDirectly = async () => {
      if (!postId) return;

      // If we already have the post in allData, use it
      if (allData?.recent_content) {
        const foundPost = allData.recent_content.find(
          (post) => Number(post.post_id) === Number(postId)
        );
        if (foundPost) {
          setDirectPostDetails(null);
          return;
        }
      }

      // If not found, fetch directly from API
      if (!isFetchingDirect && !directPostDetails) {
        setIsFetchingDirect(true);
        try {
          const response = await postData("/get_user_post_details", {
            post_id: postId,
          });
          if (response?.post_details) {
            setDirectPostDetails(response.post_details);
          }
        } catch (error) {
          console.error("Error fetching post details:", error);
          showErrorToast("Failed to load post", "The post may have been deleted.");
        } finally {
          setIsFetchingDirect(false);
        }
      }
    };

    fetchPostDirectly();
  }, [postId, allData, directPostDetails]);

  // Use either the found post from allData or the directly fetched post
  const postDetails = allData?.recent_content?.find(
    (post) => Number(post.post_id) === Number(postId)
  ) || directPostDetails;
  const [showPicker, setShowPicker] = useState(false);
  const pickerRef = useRef<HTMLDivElement | null>(null);

  const [openReport, setOpenReport] = useState(false);

  const handleTogglePicker = () => {
    setShowPicker((prev) => !prev);
  };
  const handleEmojiClick = (emojiObject: { emoji: string; }) => {
    setText((prev) => prev + emojiObject.emoji);
  };
  // 1. Add the type to your useRef (HTMLElemenet or the specific tag like HTMLDivElement)


  useEffect(() => {
    // 2. Type the event as MouseEvent
    const handleClickOutside = (event: MouseEvent) => {
      // 3. Cast event.target as a Node so .contains() is recognized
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
  useEffect(() => {
    if (postId) {
      refetch();
    }
  }, [postId, refetch]);

  const handleToggleReplies = async (commentId: string, page = 1) => {
    // Toggle visibility
    setShowReplies((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));

    // Fetch replies if not already loaded or need pagination
    if (!replies[commentId] || page > 1) {
      try {
        const response = await postData("/post_on_comment", {
          post_id: postId,
          page_no: page.toString(),
          comment_id: commentId,
        });

        if (response?.all_post_comment) {
          setReplies((prev) => ({
            ...prev,
            [commentId]:
              page === 1
                ? response.all_post_comment
                : [...(prev[commentId] || []), ...response.all_post_comment],
          }));
        }
      } catch (error: any) {
        showErrorToast(error?.data?.message || "Failed to fetch replies.");
      }
    }
  };

  // const handleToggleReplies = async (commentId: string, page = 1) => {
  //   // Show/hide replies without fetching again
  //   setShowReplies((prev) => ({ ...prev, [commentId]: !prev[commentId] }));

  //   // Fetch only if replies aren't already loaded
  //   if (!replies[commentId]) {
  //     try {
  //       const response = await postData("/post_on_comment", {
  //         post_id: postId,
  //         page_no: page.toString(),
  //         comment_id: commentId,
  //       });

  //       if (response?.all_post_comment) {
  //         setReplies((prev) => ({
  //           ...prev,
  //           [commentId]: response.all_post_comment,
  //         }));
  //       }
  //     } catch (error: any) {
  //       showErrorToast(error?.data?.message  || "Failed to fetch replies.");
  //     }
  //   }
  // };

  // Fetch Subcomment Replies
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
        const response = await postData("/post_reply_on_comment", {
          post_subcomment_id: subcommentId,
          post_comment_id: commentId,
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
          error?.data?.message || "Failed to fetch subcomment replies."
        );
      }
    }
  };

  console.log("Subcomment Replies !!!!!", subCommentReplies);

  const all_comment_list = data?.all_post_comment;
  console.log("response of Comments", all_comment_list);

  console.log("All reply comments !!!!", replyComments);

  const handleReply = (commentId: string, username: string) => {
    setReplyToCommentId(commentId); // Store the comment ID of the clicked reply button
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

  const handleLikeComment = async (postId: string, commentId: string) => {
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
      const response = await postData("/comment_like_post", {
        post_id: postId,
        post_comment_id: commentId,
      });
      showSuccessToast(response?.message);
      // Optionally, you can refresh comments here by handleGetComments();
    } catch (error: any) {
      showErrorToast(error?.data?.message || "Failed to like comment.", "Something went wrong.");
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
        if (reply.post_sub_comment_id === subCommentId) {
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
      const response = await postData("/sub_comment_like_post", {
        post_id: postId,
        post_sub_comment_id: subCommentId,
      });
      showSuccessToast(response?.message);
    } catch (error) {
      showErrorToast("Failed to like sub-comment", "Something went wrong.");
      // Optional: rollback the optimistic update or refetch
    }
  };

  const handleLikeSubcommentReply = async (
    subCommentId: string,
    replyId: string
  ) => {
    // Optimistically update the like state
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
      const response = await postData("/reply_like_post", {
        post_subcomment_id: subCommentId,
        post_reply_id: replyId,
      });
      showSuccessToast(response?.message);
    } catch (error) {
      showErrorToast("Failed to like sub-comment reply", "Something went wrong.");
      // Optionally, rollback or re-fetch if needed
    }
  };

  // Handle Like/Unlike with count update

  // const handleBookmarkPost = async (postId: string, postType: string) => {
  //   try {
  //     const response = await postData("/bookmark_post", {
  //       post_id: postId,
  //       type: postType,
  //     });
  //     showSuccessToast(response?.message);
  //   } catch (error: any) {}
  //   refetch();
  // };
  const [localPostDetails, setLocalPostDetails] = React.useState(postDetails);

  React.useEffect(() => {
    if (postDetails) {
      setLocalPostDetails(postDetails);
    }
  }, [postDetails]);

  const handleBookmarkPost = async (postId: string, postType: string) => {
    if (!localPostDetails) return;

    // Determine the next state and the message to show
    const isCurrentlyBookmarked = localPostDetails.is_bookmark === "1";
    const nextStatus = isCurrentlyBookmarked ? "0" : "1";
    const successMessage = isCurrentlyBookmarked ? "Post Unsaved" : "Post Saved";

    // Dynamic subline for bookmarks
    const successSubline = isCurrentlyBookmarked
      ? "Removed from your bookmarks."
      : "Added to your bookmarks.";

    // Immediately update UI (Optimistic Update)
    setLocalPostDetails({
      ...localPostDetails,
      is_bookmark: nextStatus,
    });

    try {
      await postData("/bookmark_post", { post_id: postId, type: postType });

      // Use your custom Snapta Success Toast with subline
      showSuccessToast(successMessage, successSubline);

    } catch (error) {
      // Use your custom Snapta Error Toast with subline
      showErrorToast("Failed to update bookmark", "Something went wrong.");

      // Revert UI back to previous state on failure
      setLocalPostDetails(localPostDetails);
    }
  };

  const handleLikePost = async (postId: string) => {
    if (!localPostDetails) return;

    const isCurrentlyLiked = localPostDetails.is_liked === "1";
    const nextStatus = isCurrentlyLiked ? "0" : "1";
    const successMessage = isCurrentlyLiked ? "Post Unliked" : "Post Liked";

    // Dynamic subline for likes
    const successSubline = isCurrentlyLiked
      ? "Like removed from this post."
      : "You liked this post.";

    // Calculate new like count
    const currentCount = Number(localPostDetails.total_like) || 0;
    const nextCount = isCurrentlyLiked ? currentCount - 1 : currentCount + 1;

    // Immediately update UI (Optimistic Update)
    setLocalPostDetails({
      ...localPostDetails,
      is_liked: nextStatus,
      total_like: String(nextCount >= 0 ? nextCount : 0),
    });

    try {
      await postData("/like_post", { post_id: postId });

      // Use your custom Snapta Success Toast with subline
      showSuccessToast(successMessage, successSubline);

    } catch (error) {
      // Revert UI back to previous state on failure
      setLocalPostDetails(localPostDetails);

      // Show error toast with subline
      showErrorToast("Failed to update like", "Something went wrong.");
    }
  };

  console.log("Comments @@@111", replies);

  const resetReplyState = () => {
    setReplyToCommentId(null);
    setReplyToSubcommentId(null);
    setReplyToUsername(null);
  };

  // route to users profile
  // route to users profile
  const handleUsernameClick = (username: string) => {
    handleClose();

    setTimeout(() => {
      router.push(`/Profile/${username}`); // ✅ correct
    }, 100);
  };
  console.log("Replies @@@@ Comment !!!!", comments);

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
        const response = await postData("/post_reply_on_comment", {
          post_subcomment_id: subcommentId,
          post_comment_id: commentId,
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
    } catch (error: any) {
      toast?.error(error?.data?.message || "Failed to fetch replies.");
    }
    setLoadingMore(false);
  };

  const [sending, setSending] = useState(false);
  const handleAddComment = async () => {
    try {
      setSending(true);

      // Top-Level Comment
      if (!replyToCommentId && !replyToSubcommentId) {
        await postData("/post_add_comment", {
          post_id: postId,
          text,
        });

        // Fetch all comments again after adding
        handleGetComments(true);

        // Subcomment (Reply to Comment)
      } else if (replyToCommentId && !replyToSubcommentId) {
        await postData("/post_add_subcomment", {
          post_id: postId,
          post_comment_id: replyToCommentId,
          text: text.replace(`@${replyToUsername}`, "").trim(),
        });

        // Fetch all replies for the comment after adding
        handleGetComments(true);

        // Subcomment Reply (Nested Reply)
      } else if (replyToCommentId && replyToSubcommentId) {
        await postData("/post_subcomment_add_reply", {
          post_comment_id: replyToCommentId,
          post_subcomment_id: replyToSubcommentId,
          text: text.replace(`@${replyToUsername}`, "").trim(),
        });

        // Fetch all replies again after adding a nested reply
        handleGetReplyComments(replyToSubcommentId, replyToCommentId, true);
      }

      // Reset input and show toast
      showSuccessToast("Comment Added Successfully!", "Your comment is now visible.");
      setText("");
      resetReplyState();
    } catch (err: any) {
      showErrorToast(err?.data?.message || "Failed to add comment.", "Something went wrong.");
    } finally {
      setSending(false);
    }
    refetch();
  };

  // For Share ==============
  const dispatch = useAppDispatch();
  const handleShare = (postId: any, shareCount: any, postType: any) => {
    dispatch(setPostId({ id: postId, share_count: shareCount, post_type: postType }));
    dispatch(showModal("SharePost"));
  };

  const incrementShareCount = () => {
    if (!localPostDetails) return;
    setLocalPostDetails((prev: { total_share: any; }) => ({
      ...localPostDetails,
      total_share: String(Number(prev?.total_share || "0") + 1),
    }));
  };

  const sharePostId = useAppSelector((state) => state.PostId.id);
  const isSharePostModalVisible = useAppSelector(
    (state) => state.modals.SharePost
  );

  const handleGetComments = async (reset = false) => {
    setLoadingMore(true);
    let allComments: any[] = [];
    let page = 1;
    let totalPages = 1;

    try {
      do {
        const payload = {
          post_id: postId,
          page_no: page.toString(),
          // ...(commentId !=null && { comment_id: commentId })  // Ensure it's only added if not null
        };

        console.log("Payload sent to API:", payload);

        const response = await postData("/post_on_comment", payload);

        if (
          Array.isArray(response?.all_post_comment) &&
          response.all_post_comment.length > 0
        ) {
          allComments = [...allComments, ...response.all_post_comment];
        }

        totalPages = response?.total_page || 1;
        page++;
      } while (page <= totalPages);

      // Set all comments after fetching all pages
      setComments(allComments);
      setPageNo(totalPages);
      setHasMoreComments(page <= totalPages);
    } catch (error: any) {
      showErrorToast(error?.data?.message || "Failed to fetch comments.", "Something went wrong.");
    }
    setLoadingMore(false);
  };

  console.log("Subcomments @@@@", comments);

  const handleScroll = () => {
    if (!hasMoreComments || loadingMore || !commentsEndRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = commentsEndRef.current;
    if (scrollTop + clientHeight >= scrollHeight - 10) {
      handleGetComments(true); // Load next page of comments
    }
  };

  // Initial Fetch
  useEffect(() => {
    handleGetComments();
  }, [postId]);

  return (
    <>
      <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 ">
        {/* <div className="relative bg-[var(--modal-color)] rounded-lg sm:grid sm:grid-cols-2 w-[100%] sm:w-[60%] h-fit overflow-y-auto sm:overflow-hidden"> */}
        <div className="relative bg-[var(--modal-color)] rounded-lg 
          flex flex-col 
          lg:grid lg:grid-cols-2
          lg:w-[60%] sm:w-[70%] w-[90%] 
          h-[95vh] lg:h-[90vh]
          overflow-hidden">
          {/* Close Button */}
          <button
            className="absolute top-2 right-2 sm:text-[var(--text-primary)] text-[var(--text-primary)] rounded-full px-3 py-1 z-50"
            onClick={(e) => {
              console.log('DEBUG PostDetail - Close button clicked');
              e.stopPropagation();
              handleClose();
            }}
          >
            ✕
          </button>

          {/* Left Image  */}
          <div className="relative flex h-[40%] lg:h-[90vh] w-full shrink-0 justify-center items-center bg-[var(--modal-color)]">
            {images.length > 1 && (
              <button
                onClick={handlePrev}
                className="absolute left-4 z-20 flex h-10 w-10 items-center justify-center p-0 rounded-full bg-white/20 text-white backdrop-blur-sm transition-all hover:bg-white/30 active:scale-90"
              >
                {/* Added pr-1 (padding-right) to visually center the left-pointing arrow */}
                <LuChevronLeft className="w-7 h-7 pr-0.5" />
              </button>
            )}

            <img
              src={images[currentIndex]}
              alt={`Slide ${currentIndex + 1}`}
              className="w-full h-full object-contain"
            />

            {images.length > 1 && (
              <button
                onClick={handleNext}
                className="absolute right-4 z-20 flex h-10 w-10 items-center justify-center p-0 rounded-full bg-white/20 text-white backdrop-blur-sm transition-all hover:bg-white/30 active:scale-90"
              >
                {/* Added pl-1 (padding-left) to visually center the right-pointing arrow */}
                <LuChevronRight className="w-7 h-7 pl-0.5" />
              </button>
            )}
          </div>

          {/* Right Section (Comments) */}
          {/* <div className="bg-[var(--modal-color)]border border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] shadow-[0px_2px_10px_0px_#0000001F] flex flex-col"> */}
          <div className="bg-[var(--modal-color)] 
border-t lg:border-t-0 lg:border-l border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)]
flex flex-col 
h-[60%] lg:h-[90vh] 
overflow-hidden">     {/* <div className="bg-[var(--modal-color)]border border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] shadow-[0px_2px_10px_0px_#0000001F] flex flex-col h-full sm:h-[90vh]"> */}

            {/* Profile Header */}
            <div className="flex items-center pt-5 pb-1 px-4">
              <div className="relative w-[60px] h-[60px] flex justify-center items-center">
                {userStoryData &&
                  userStoryData.length > 0 &&
                  (() => {
                    const isSeen = userStoryData.every((s) =>
                      s.story_image.every((story) => story.is_seen === 1)
                    );
                    const borderImage = isSeen
                      ? "/assets/highlight_border.png"
                      : "/assets/Border.png";
                    return (
                      <img
                        key={userStoryData[0].story_id}
                        src={borderImage}
                        alt="Border"
                      />
                    );
                  })()}
                {isLoading ? (
                  <>
                    <div className="h-[50px] w-[50px] rounded-full">
                      <RoundedShimmer />
                    </div>
                  </>
                ) : (
                  <>
                    <img
                      src={postDetails?.profile_pic}
                      alt="User"
                      className="absolute inset-0 rounded-full m-auto h-[50px] w-[50px]   "
                    />
                  </>
                )}
              </div>
              <div className="px-2 flex flex-col">
                {isLoading ? (
                  <>
                    <div className="h-2 w-24 bg-gray-300 rounded-md mb-2 animate-pulse" />{" "}
                    {/* Username shimmer */}
                    <div className="h-2 w-20 bg-gray-300 rounded-md animate-pulse" />{" "}
                    {/* Location shimmer */}
                  </>
                ) : (
                  <>
                    <h2
                      className="font-gilroy_semibold text-[var(--text-primary)] font-semibold text-base cursor-pointer"
                      onClick={() => handleUsernameClick(String(postDetails?.username ?? ""))}
                    >
                      {postDetails?.username}
                    </h2>
                    <p className="font-gilroy_md text-sm text-[var(--text-primary)]">
                      {postDetails?.location}
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="px-5 border-b border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] ">
              {isLoading ? (
                <>
                  <div className="h-3 w-full bg-gray-300 rounded-md mb-2 animate-pulse" />{" "}
                  {/* Text line 1 */}
                  <div className="h-3 w-3/4 bg-gray-300 rounded-md mb-2 animate-pulse" />{" "}
                  {/* Text line 2 */}
                  <div className="h-3 w-1/4 bg-gray-300 rounded-md mt-3 animate-pulse" />{" "}
                  {/* Timestamp */}
                </>
              ) : (
                <>
                  <p className="font-gilroy_regular text-sm text-[var(--text-primary)]">
                    {postDetails?.text}
                  </p>
                  <p className="text-[var(--text-secondary)] font-poppins text-xs pt-1 pb-2.5">
                    {formatDateTime(String(postDetails?.created_at ?? ""))}
                  </p>
                </>
              )}
            </div>

            <div className=" text-[#f0f0f0] pt-1.5">
              {/* <hr className=" border border-[var(--border-color)]   dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] "></hr> */}
            </div>

            {/* Scrollable Comments Section */}
            <div
              className="flex-1 px-5 py-4 overflow-y-auto theme-scrollbar p-3"
              ref={commentsEndRef}
              onScroll={handleScroll}
            >
              {comments?.map((comment) => (
                <div key={comment?.comment_id} className="py-4 ">
                  {/* Comment */}
                  <div className="flex">
                    {/* Profile Image */}
                    <div className="w-12 h-12 rounded-full border border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] overflow-hidden">
                      <img
                        src={comment?.profile_pic}
                        alt="profile"
                        className="w-full h-full object-cover   "
                      />
                    </div>

                    {/* Username, Comment, and Like Button */}
                    <div className="px-2 flex-1">
                      <div className="flex justify-between items-start gap-2">
                        {/* Username & Comment */}
                        <div className="flex-1 min-w-0">
                          <h2
                            className="font-gilroy_regular font-semibold text-sm text-[var(--text-primary)] cursor-pointer"
                            onClick={() => handleUsernameClick(comment?.username)}
                          >
                            {comment?.username}
                          </h2>
                          <p className="font-gilroy_regular text-xs break-words w-full">
                            {comment?.text}
                          </p>
                        </div>

                        {/* Like Button & Count */}
                        <div className="flex flex-col items-center flex-shrink-0">
                          <button
                            onClick={() =>
                              handleLikeComment(postId, comment?.comment_id)
                            }
                          >
                            <img
                              src={
                                comment.is_like === true
                                  ? "/assets/filled_heart.png"
                                  : "/assets/heart1.png"
                              }
                              className={`w-[16px] h-[16px] ${!comment.is_like ? "img-theme" : ""
                                }`}
                            />
                          </button>
                          <span className="text-xs text-[var(--text-primary)] opacity-50">
                            {comment.total_like_count}
                          </span>
                        </div>
                      </div>

                      {/* Meta Info & Reply Button */}
                      <div className="text-xs flex justify-between gap-3 text-[#656565] group">
                        <div className="flex gap-1 items-center">
                          {formatTimeAgo(comment.created_at)}
                          <span></span>
                          <button
                            onClick={() =>
                              handleReply(comment?.comment_id, comment.username)
                            }
                            className="hover:underline hover:text-[var(--text-primary)] transition-colors duration-200"
                          >
                            Reply
                          </button>
                        </div>
                        {/* <button
                          className=""
                          onClick={() => setOpenReport(true)}
                        >
                          <img
                            src="/assets/comment_report.png"
                            className="w-3 h-3   "
                          />
                        </button> */}
                      </div>

                      {/* Replies Toggle */}
                      {comment?.total_comment_count > 0 && (
                        <div className="pt-2 px-4 flex items-center">
                          <hr className=" border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] w-[40]" />
                          <button
                            className="text-xs text-[var(--text-primary)] px-2 hover:underline transition-colors duration-200"
                            onClick={() =>
                              handleToggleReplies(comment.comment_id)
                            }
                          >
                            {showReplies[comment?.comment_id]
                              ? "Hide Replies"
                              : `View Replies (${comment.total_comment_count})`}
                          </button>
                          <hr className=" border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] w-[40]" />
                        </div>
                      )}

                      {/* Replies Section */}
                      {showReplies[comment?.comment_id] && (
                        <div className="mt-2 border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] pl-5">
                          {replies[comment?.comment_id]?.map((reply) => (
                            <div
                              key={reply?.comment_id}
                              className="flex gap-3 py-2"
                            >
                              {/* Profile Image */}
                              <div className="w-10 h-10 rounded-full border border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] overflow-hidden">
                                <img
                                  src={reply?.profile_pic}
                                  alt="profile"
                                  className="w-full h-full object-cover   "
                                />
                              </div>
                              {/* Comment Content */}
                              <div className="flex-1">
                                {/* Username and Like Button in One Line */}
                                <div className="flex justify-between items-start">
                                  <div>
                                    <h2
                                      className="font-semibold text-sm text-[var(--text-primary)] font-gilroy_regular cursor-pointer"
                                      onClick={() => handleUsernameClick(reply?.username)}
                                    >
                                      {reply?.username}
                                    </h2>
                                    <p className="text-xs text-[var(--text-primary)] overflow-x-hidden text-wrap break-words w-[340]">
                                      {reply?.text}
                                    </p>
                                  </div>
                                  <div className="flex flex-col items-center flex-shrink-0">
                                    <button
                                      onClick={() =>
                                        handleLikeSubComment(
                                          postId,
                                          reply.post_sub_comment_id,
                                          reply.comment_id
                                        )
                                      }
                                    >
                                      <img
                                        src={
                                          reply.is_like === true
                                            ? "/assets/filled_heart.png"
                                            : "/assets/heart1.png"
                                        }
                                        className={`w-[16px] h-[16px] ${!reply.is_like ? "img-theme" : ""
                                          }`}
                                      />
                                    </button>
                                    <span className="text-xs text-[var(--text-primary)] opacity-50">
                                      {reply.total_like_count}
                                    </span>
                                  </div>
                                </div>

                                {/* Time and Reply Button */}
                                <div className="text-xs flex justify-between gap-3 text-[#656565] group">
                                  <div className="flex gap-2 items-center">
                                    <span>
                                      {formatTimeAgo(comment?.created_at)}{" "}
                                    </span>
                                    <button
                                      onClick={() =>
                                        handleSubcommentReply(
                                          reply?.post_sub_comment_id,
                                          reply?.comment_id,
                                          reply.username
                                        )
                                      }
                                      className="hover:underline hover:text-[var(--text-primary)] transition-colors duration-200"
                                    >
                                      Reply
                                    </button>
                                  </div>
                                  <button
                                    className=""
                                    onClick={() => setOpenReport(true)}
                                  >
                                    <img
                                      src="/assets/comment_report.png"
                                      className="w-3 h-3   "
                                    />
                                  </button>
                                </div>

                                {/* Subcomment show hide button */}
                                {reply?.total_reply_count > 0 && (
                                  <div
                                    key={`toggle-${reply?.post_sub_comment_id}`}
                                    className="pt-2 px-4 flex items-center"
                                  >
                                    <hr className="border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] w-[40]" />
                                    <button
                                      className="text-xs text-[var(--text-primary)] px-2 hover:underline transition-colors duration-200"
                                      onClick={() =>
                                        handleToggleSubCommentReplies(
                                          reply?.post_sub_comment_id,
                                          reply?.comment_id
                                        )
                                      }
                                    >
                                      {subCommentReplies[
                                        reply?.post_sub_comment_id
                                      ]
                                        ? "Hide Replies"
                                        : `View Replies (${reply.total_reply_count})`}
                                    </button>
                                    <hr className="border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] w-[40]" />
                                  </div>
                                )}

                                {/* All subcomment replies */}
                                {subCommentReplies[
                                  reply?.post_sub_comment_id
                                ]?.map((subReply) => (
                                  <div
                                    key={subReply?.comment_id}
                                    className="flex gap-3 py-2 pl-8"
                                  >
                                    {/* Profile Image */}
                                    <div className="w-8 h-8 rounded-full border border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] overflow-hidden">
                                      <img
                                        src={subReply?.profile_pic}
                                        alt="profile"
                                        className="w-full h-full object-cover   "
                                      />
                                    </div>
                                    {/* Comment Content */}
                                    <div className="flex-1">
                                      <div className="flex justify-between items-start">
                                        <div>
                                          <h2
                                            className="font-semibold text-sm text-[var(--text-primary)] cursor-pointer"
                                            onClick={() => handleUsernameClick(subReply?.username)}
                                          >
                                            {subReply?.username}
                                          </h2>
                                          <p className="text-xs text-[var(--text-primary)] w-[280] break-words">
                                            {subReply?.text}
                                          </p>
                                        </div>

                                        {/* Comment like button */}
                                        <div className="flex flex-col items-center flex-shrink-0">
                                          <button
                                            onClick={() =>
                                              handleLikeSubcommentReply(
                                                subReply?.post_subcomment_id,
                                                subReply?.post_reply_id
                                              )
                                            }
                                          >
                                            <img
                                              src={
                                                subReply.is_like === true
                                                  ? "/assets/filled_heart.png"
                                                  : "/assets/heart1.png"
                                              }
                                              className={`w-[16px] h-[16px] ${!subReply.is_like ? "img-theme" : ""
                                                }`}
                                            />
                                          </button>
                                          <span className="text-xs text-[var(--text-primary)] opacity-50">
                                            {" "}
                                            {subReply?.total_like_count}
                                          </span>
                                        </div>
                                      </div>

                                      {/* Time and Reply Button */}
                                      <div className="text-xs flex justify-between gap-3 text-[#656565] group">
                                        <div className="flex gap-1 items-center">
                                          {formatTimeAgo(comment.created_at)}
                                        </div>
                                        <button
                                          className=""
                                          onClick={() => setOpenReport(true)}
                                        >
                                          <img
                                            src="/assets/comment_report.png"
                                            className="w-3 h-3   "
                                          />
                                        </button>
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
              {loadingMore && <p className="text-center py-2">Loading...</p>}
            </div>

            {/* Bottom Section (Emojis, Like/Comment/Share, Comment Input) */}
            <div className="flex flex-col bg-[var(--modal-color)] shadow-[0px_-4px_13.3px_0px_#0000000A]">
              {/* Like, Comment, Send Buttons */}
              <div className="flex justify-between px-5 py-3">
                <div className="flex gap-4">
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleLikePost(String(localPostDetails?.post_id ?? ""))}
                    >

                      <img
                        src={
                          localPostDetails?.is_liked === "1"
                            ? "/assets/filled_heart.png"
                            : "/assets/heart1.png"
                        }
                        className={`w-[24px] h-[24px] ${localPostDetails?.is_liked === "1" ? "" : "img-theme"
                          }`}
                      />
                    </button>
                    {/* <p className="font-gilroy_md text-[var(--text-primary)">
                      {localPostDetails?.total_like}
                    </p> */}
                  </div>
                  <div className="flex gap-1">
                    <button>
                      <img
                        src="/assets/comment1.png"
                        className="w-[20px] h-[20px]  img-theme "
                      />
                    </button>
                    {/* <p className="font-gilroy_md text-[var(--text-primary) ">
                      {localPostDetails?.total_comment}
                    </p> */}
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() =>
                        handleShare(
                          localPostDetails?.post_id,
                          localPostDetails?.total_share,
                          localPostDetails?.post_type
                        )
                      }
                    >
                      <img
                        src="/assets/send1.png"
                        className="w-[20px] h-[20px]  img-theme "
                      />
                    </button>
                    {/* <p className="font-gilroy_md text-[var(--text-primary)">
                      {localPostDetails?.total_share}
                    </p> */}
                  </div>
                </div>
                <button
                  onClick={() =>
                    handleBookmarkPost(
                      String(localPostDetails?.post_id ?? ""),
                      String(localPostDetails?.post_type ?? "")
                    )
                  }
                >
                  <img
                    src={
                      localPostDetails?.is_bookmark === "1"
                        ? "/assets/filled_save.png"
                        : "/assets/savepost1.png"
                    }
                    className="w-5 h-5  img-theme  "
                  />
                </button>
              </div>

              {/* Write a Comment */}
              <div className="border-t border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] px-5 py-2 flex items-center">
                <button onClick={handleTogglePicker} type="button">
                  {" "}
                  <img
                    src="/assets/smile.png"
                    alt="emoji"
                    className="w-6 h-6 img-theme -mt-1  "
                  />
                </button>
                {/* Emoji Picker */}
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
                  className="flex-1 px-3 py-2 -ml-0.5 text-sm  rounded-lg focus:outline-none bg-[var(--modal-color)] text-[var(--text-primary)]"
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
                  className="w-[60px] py-1.5 text-sm text-white rounded-[10px] bg-gradient-custom"
                  onClick={handleAddComment}
                >
                  {" "}
                  {sending ? (
                    <>
                      <ClipLoader loading={sending} size={10} color="#FFFFFF" />
                    </>
                  ) : (
                    <><TextTranslate text="Send" /></>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {openReport && <CommentReport onClose={() => setOpenReport(false)} />}
      {isSharePostModalVisible && (
        <SharePostUsersList onShareSuccess={incrementShareCount} />
      )}
    </>
  );
};
export default DialogBox;

"use client";
import React, { useState } from "react";
import { showModal } from "../store/Slice/modalSlice";
import { setMenuType, setReelId } from "../store/Slice/ReelIdSlice";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import ShareMenu from "./ShareMenu";
import { useRouter } from "next/navigation";
import { showSuccessToast } from "../components/Toast/SuccessToast";
import { showErrorToast } from "../components/Toast/ErrorToast";

export default function MoreMenu({ onClose }: { onClose: () => void }) {
  const dispatch = useAppDispatch();
  const { id: currentReelId, currentMenu, username, user_id } = useAppSelector((state) => state.ReelId);
  const [isSwitching, setIsSwitching] = useState(false);
  const router = useRouter();

  const handleCopyLink = async () => {
    const link = window.location.href;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(link);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = link;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      showSuccessToast("Link copied!", "You can now share it anywhere.");
    } catch (err) {
      showErrorToast("Failed to copy link.", "Something went wrong.");
    }
    onClose();
  };

  const handleGoToPost = () => {
    if (currentReelId) router.push(`/Reels/${currentReelId}`);
    onClose();
  };

  const handleReport = () => {
    if (currentReelId) dispatch(showModal("ReelReportText"));
    onClose();
  };

  const handleBlock = () => {
    // ✅ Make sure username and user_id are set in Redux before opening BlockModal
    console.log("Opening BlockModal for user:", username, user_id);
    
    if (username && user_id) {
      // Set the username and user_id again to ensure they are in Redux
      dispatch(
        setReelId({
          id: user_id,
          username: username,
          share_count: 0,
          profile_pic: "",
          user_id: user_id,
        })
      );
    }
    
    dispatch(showModal("BlockConfirmation"));
    onClose();
  };

  const handleOpenShare = () => {
    setIsSwitching(true);
    setTimeout(() => {
      dispatch(setMenuType("share"));
      setIsSwitching(false);
    }, 280);
  };

  return (
    <div className="relative w-[240px] bg-[var(--modal-color)] rounded-xl overflow-hidden shadow-2xl border border-[var(--border-color)] transition-all duration-300 ease-in-out">
      
      {/* Container for More Menu */}
      {currentMenu !== "share" && (
        <div 
          className={`w-full flex flex-col ${
            isSwitching ? "animate-slide-out-left" : "animate-slide-in-left"
          }`}
        >
          <button 
            onClick={handleReport} 
            className="w-full text-left px-4 sm:py-4 py-3 text-[#FF3040] text-sm hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] transition-colors"
          >
            Report
          </button>
          {/* <button 
            onClick={handleBlock} 
            className="w-full text-left px-4 sm:py-4 py-3 text-[#FF3040] text-sm hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] transition-colors"
          >
            Block
          </button> */}
          <button 
            onClick={handleGoToPost} 
            className="w-full text-left px-4 sm:py-4 py-3 text-[var(--text-primary)] hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] text-sm transition-colors"
          >
            Go to post
          </button>
          <button 
            onClick={handleOpenShare} 
            className="w-full text-left px-4 sm:py-4 py-3 text-[var(--text-primary)] hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] text-sm transition-colors"
          >
            Share to...
          </button>
          <button 
            onClick={handleCopyLink} 
            className="w-full text-left px-4 sm:py-4 py-3 text-[var(--text-primary)] hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] text-sm transition-colors"
          >
            Copy link
          </button>
        </div>
      )}

      {/* Container for Share Menu */}
      {currentMenu === "share" && (
        <div className="w-full bg-[var(--bg-primary)]">
          <ShareMenu onClose={onClose} />
        </div>
      )}
    </div>
  );
}
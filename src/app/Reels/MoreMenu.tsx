"use client";
import React, { useState } from "react";
import { showModal } from "../store/Slice/modalSlice";
import { setMenuType } from "../store/Slice/ReelIdSlice";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import ShareMenu from "./ShareMenu";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function MoreMenu({ onClose }: { onClose: () => void }) {
  const dispatch = useAppDispatch();
  const { id: currentReelId, currentMenu } = useAppSelector((state) => state.ReelId);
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
      toast.success("Link copied!");
    } catch (err) {
      toast.error("Failed to copy link.");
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

  const handleOpenShare = () => {
    setIsSwitching(true);
    setTimeout(() => {
      dispatch(setMenuType("share"));
      setIsSwitching(false);
    }, 280);
  };

  return (
    /* Background updated to bg-primary and border to border-color variable */
    <div className="relative w-[240px] bg-[var(--modal-color)] rounded-xl overflow-hidden shadow-2xl border border-[var(--border-color)] transition-all duration-300 ease-in-out">
      
      {/* Container for More Menu */}
      {currentMenu !== "share" && (
        <div 
          className={`w-full flex flex-col ${
            isSwitching ? "animate-slide-out-left" : "animate-slide-in-left"
          }`}
        >
          {/* Hover uses color-mix for the 5% shade effect */}
          <button 
            onClick={handleReport} 
            className="w-full text-left px-4 sm:py-4 py-3 text-[#FF3040] text-sm hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] transition-colors"
          >
            Report
          </button>
          <button 
            onClick={handleGoToPost} 
            className="w-full text-left px-4 sm:py-4 py-3 text-[var(--text-primary)] hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] text-sm transition-colors   "
          >
            Go to post
          </button>
          <button 
            onClick={handleOpenShare} 
            className="w-full text-left px-4 sm:py-4 py-3 text-[var(--text-primary)] hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] text-sm transition-colors   "
          >
            Share to...
          </button>
          <button 
            onClick={handleCopyLink} 
            className="w-full text-left px-4 sm:py-4 py-3 text-[var(--text-primary)] hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] text-sm transition-colors   "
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
"use client";
import React, { useState } from "react";
import { useAppSelector, useAppDispatch } from "../hooks/hooks";
import { setMenuType } from "../store/Slice/ReelIdSlice";
import { IoChevronBack } from "react-icons/io5";
import { 
  FaFacebook, 
  FaWhatsapp, 
  FaFacebookMessenger, 
  FaThreads, 
  FaXTwitter 
} from "react-icons/fa6";
import { Mail } from "lucide-react";

export default function ShareMenu({ onClose }: { onClose: () => void }) {
  const dispatch = useAppDispatch();
  const { id: currentReelId } = useAppSelector((state) => state.ReelId);
  const [isExiting, setIsExiting] = useState(false);
  
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/Reels/${currentReelId}` : "";
  const text = "Check out this reel!";

  const shareLinks = [
    { name: "Threads", icon: <FaThreads size={20} />, action: () => window.open(`https://www.threads.net/intent/post?text=${encodeURIComponent(text + " " + shareUrl)}`, "_blank") },
    { name: "Facebook", icon: <FaFacebook size={20} />, action: () => window.open(`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`, "_blank") },
    { name: "Messenger", icon: <FaFacebookMessenger size={20} />, action: () => window.open(`fb-messenger://share?link=${encodeURIComponent(shareUrl)}`, "_blank") },
    { name: "WhatsApp", icon: <FaWhatsapp size={20} />, action: () => window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text + " " + shareUrl)}`, "_blank") },
    { name: "Twitter", icon: <FaXTwitter size={20} />, action: () => window.open(`https://twitter.com/intent/tweet?url=${shareUrl}&text=${text}`, "_blank") },
    { name: "Email", icon: <Mail size={20} />, action: () => window.open(`mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent(shareUrl)}`, "_self") },
  ];

  const handleBack = () => {
    setIsExiting(true);
    setTimeout(() => {
      dispatch(setMenuType("more"));
    }, 280); 
  };

  return (
    <div 
      className={`w-full flex flex-col bg-[var(--modal-color)] ${
        isExiting ? "animate-slide-out-right" : "animate-slide-in-right"
      }`}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-4 border-b border-[var(--border-color)]">
        <button 
          onClick={(e) => { e.stopPropagation(); handleBack(); }} 
          className="text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] p-1.5 rounded-full transition active:scale-95"
        >
          <IoChevronBack size={20} />
        </button>
        <span className="text-[var(--text-primary)] text-[15px] font-gilroy_semibold">Share to...</span>
      </div>

      {/* List */}
      <div className="flex flex-col">
        {shareLinks.map((platform) => (
          <button
            key={platform.name}
            onClick={(e) => { 
              e.stopPropagation(); 
              platform.action(); 
              onClose(); 
            }}
            className="w-full flex items-center gap-4 text-left px-5 py-4 text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] active:bg-[var(--bg-secondary)] text-[14px] transition-colors border-b border-[var(--border-color)] last:border-none font-gilroy_md"
          >
            <span className="text-[var(--text-secondary)]">{platform.icon}</span>
            {platform.name}
          </button>
        ))}
      </div>
    </div>
  );
}
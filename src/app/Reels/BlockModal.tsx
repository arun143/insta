"use client";
import React from "react";
import { useAppSelector, useAppDispatch } from "../hooks/hooks";
import { hideModal } from "../store/Slice/modalSlice";
import { useRouter } from "next/navigation";
import { setUserId } from "../store/Slice/SetUserIdForChatOpen";

export default function BlockModal() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const isOpen = useAppSelector((state) => state.modals.BlockConfirmation);
  const { username, user_id } = useAppSelector((state) => state.ReelId);

  const handleViewProfile = () => {
    if (!user_id) return;
    dispatch(setUserId(user_id)); 
    dispatch(hideModal("BlockConfirmation"));
    router.push("/Profile"); 
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-[170] p-4">
      {/* Container: Background updated to modal-color variable */}
      <div className="bg-[var(--modal-color)] rounded-3xl shadow-2xl w-full max-w-[420px] md:max-w-[550px] overflow-hidden animate-in fade-in zoom-in duration-200">

        {/* Text Section: Centered and themed */}
        <div className="px-10 py-6 text-center">
          <h2 className="text-[var(--text-primary)] font-normal text-[20px] mb-1">
            Block {username || "user"}?
          </h2>

          <p className="text-[var(--text-secondary)] text-[14px] leading-[1.4] font-medium -mb-2 ">
            You can block them directly from their profile. If you do, they won't be able
            to find your profile, posts or story or send you messages on Instagram. Instagram
            won't let them know you blocked them.
          </p>
        </div>

        {/* Action Buttons: Themed borders and hover states */}
        <div className="border-t border-[var(--border-color)] flex flex-col">
          <button
            onClick={handleViewProfile}
            className="w-full py-3 text-[#2d51e0] font-semibold text-[15px] border-b border-[var(--border-color)] hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] active:bg-[color-mix(in_srgb,var(--text-primary),transparent_90%)] transition-colors"
          >
            View Profile
          </button>

          <button
            onClick={() => dispatch(hideModal("BlockConfirmation"))}
            className="w-full py-3 text-[var(--text-primary)] font-normal text-[15px] hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] active:bg-[color-mix(in_srgb,var(--text-primary),transparent_90%)] transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
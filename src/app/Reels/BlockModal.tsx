"use client";
import React, { useEffect } from "react";
import { useAppSelector, useAppDispatch } from "../hooks/hooks";
import { hideModal } from "../store/Slice/modalSlice";
import { useRouter } from "next/navigation";

export default function BlockModal() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const isOpen = useAppSelector((state) => state.modals.BlockConfirmation);
  const { username, user_id } = useAppSelector((state) => state.ReelId);

  // Debug log
  useEffect(() => {
    if (isOpen) {
      console.log("BlockModal opened - Username:", username);
      console.log("BlockModal opened - User ID:", user_id);
    }
  }, [isOpen, username, user_id]);

  const handleViewProfile = () => {
    if (!username) {
      console.error("Username is missing in ReelId state. Current state:", { username, user_id });
      dispatch(hideModal("BlockConfirmation"));
      return;
    }

    dispatch(hideModal("BlockConfirmation"));
    router.push(`/Profile/${username}`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-[200] p-3">
      <div className="bg-[var(--modal-color)] rounded-3xl shadow-2xl w-full max-w-[420px] xl:max-w-[500px] overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-10 py-6 text-center">
          <h2 className="text-[var(--text-primary)] font-semibold text-[18px] mb-2">
            Block @{username || "user"}?
          </h2>
          <p className="text-[var(--text-secondary)] text-[14px] leading-relaxed">
            To block this user, visit their profile and select the block option from the menu.
          </p>
        </div>

        <div className="border-t border-[var(--border-color)] flex flex-col">
          <button
            onClick={handleViewProfile}
            className="w-full py-4 text-[#3797EF] font-bold text-[14px] border-b border-[var(--border-color)] hover:bg-black/5 active:bg-black/10 transition-colors"
          >
            View Profile
          </button>

          <button
            onClick={() => dispatch(hideModal("BlockConfirmation"))}
            className="w-full py-4 text-[var(--text-primary)] font-normal text-[14px] hover:bg-black/5 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
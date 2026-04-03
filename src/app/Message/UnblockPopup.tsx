"use client";

import React from "react";
import toast from "react-hot-toast";
import { useAppSelector, useAppDispatch } from "../hooks/hooks";
import { hideModal } from "../store/Slice/modalSlice";
import useApiPost from "../hooks/postData";
import { useGetBlockedUserListQuery } from "../store/api/BlockedUserList";
import Cookies from "js-cookie";
import { showSuccessToast } from "../components/Toast/SuccessToast";
import { showErrorToast } from "../components/Toast/ErrorToast";

export default function UnblockPopup() {
  const dispatch = useAppDispatch();
  const { postData } = useApiPost();

  const isOpen = useAppSelector((state) => state.modals.UnblockConfirmation);
  const selectedUser = useAppSelector((state) => state.chat.selectedUser);

  const user_id = selectedUser?.second_id;
  const username = selectedUser?.username;
  const token = Cookies.get("Snapta_auth_token");

  const handleUnblock = async () => {
    if (!user_id) return;

    try {
      const res = await postData("/profile_blocked", {
        block_user_id: user_id,
      });

      showSuccessToast(res?.message || "User unblocked", "You can now send messages.");

      dispatch(hideModal("UnblockConfirmation"));
    } catch (err) {
      showErrorToast("Failed to unblock", "Something went wrong.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40  z-[999] p-4">
      {/* Container: Background updated to modal-color variable */}
      <div className="bg-[var(--modal-color)] rounded-3xl shadow-2xl w-full max-w-[420px] md:max-w-[550px] overflow-hidden animate-in fade-in zoom-in duration-200">

        {/* Text */}
        <div className="px-10 py-6 text-center">
          <h2 className="text-[var(--text-primary)] font-normal text-[20px] mb-1">
            Unblock {username || "user"}?
          </h2>

          <p className="text-[var(--text-secondary)] text-[14px] leading-[1.4] ">
            If you unblock this user, they will be able to send you messages and view your profile again.
          </p>
        </div>

        {/* Actions */}
        <div className="border-t border-[var(--border-color)] flex flex-col">

          <button
            onClick={handleUnblock}
            className="w-full py-3 text-[#2d51e0] font-semibold text-[15px] border-b border-[var(--border-color)] hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] active:bg-[color-mix(in_srgb,var(--text-primary),transparent_90%)] transition-colors"
          >
            Unblock
          </button>

          <button
            onClick={() => dispatch(hideModal("UnblockConfirmation"))}
            className="w-full py-3 text-[var(--text-primary)] font-normal text-[15px] hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] active:bg-[color-mix(in_srgb,var(--text-primary),transparent_90%)] transition-colors"
          >
            Cancel
          </button>

        </div>
      </div>
    </div>
  );
}
"use client";
import React, { useEffect, useState } from "react";
import { useGetBlockedUserListQuery } from "../store/api/BlockedUserList";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import useApiPost from "../hooks/postData";
import Image from "next/image";
import NoPostGif from "../../../public/assets/NoPost.png";
import TextTranslate from "../utils/TextTranslate";
import { X } from "lucide-react";
import { showSuccessToast } from "../components/Toast/SuccessToast";
import { showErrorToast } from "../components/Toast/ErrorToast";

function BlockContacts() {
  const [visible, setVisible] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const token = Cookies.get("Snapta_auth_token");
  const { postData } = useApiPost();
  const { data: BlockUserList, refetch } = useGetBlockedUserListQuery({
    token: token || "",
  });

  const BlockedUsers = BlockUserList?.user_blocklist ?? [];

  useEffect(() => {
    refetch();
  }, [refetch]);

  const handleUnblockUser = async (userId: string) => {
    try {
      const response = await postData("/profile_blocked", {
        block_user_id: userId,
      });
      showSuccessToast(response?.message || "User unblocked" , "You can now send messages.");
      refetch();
    } catch (error: any) {
      showErrorToast("Failed to unblock" , "Something went wrong.");
    }
  };

  const filteredUsers = BlockedUsers.filter((user: any) =>
    user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.username?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!visible) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-[200] p-4">
      <div className="bg-[var(--modal-color)] rounded-3xl shadow-2xl w-full max-w-[420px] md:max-w-[550px] overflow-hidden pb-6 animate-in fade-in zoom-in duration-200">

        {/* Header */}
        <div className="relative flex items-center justify-center px-4 py-4 border-b border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_07%)]">
          <button
            onClick={() => {
              window.dispatchEvent(new CustomEvent("closeBlockList"));
            }}
            className="absolute left-6 text-[var(--text-primary)]/80 hover:text-[var(--text-primary)]"
          >
            <X size={24} />
          </button>
          <h2 className="text-[var(--text-primary)] font-gilroy_semibold font-bold text-[17px] translate-y-0.5">
            <TextTranslate text="Blocked Accounts" />
          </h2>
        </div>

        {/* Search Input Section */}
        <div className="flex items-center px-4 sm:px-6 py-2 mb-2 border-b border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_07%)]">
          <img
            src="/assets/follower_search.png"
            alt="Search"
            className="w-4 h-4 mr-3 opacity-50 brightness-0 dark:invert img-theme"
          />
          <input
            type="text"
            placeholder="Search blocked users..."
            className="bg-transparent border-none outline-none text-[var(--text-primary)] text-[14px] w-full py-1 placeholder:text-[var(--text-primary)]/30 font-gilroy_md"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Blocked List Area */}
        <div className="max-h-[400px] overflow-y-auto theme-scrollbar">
          {filteredUsers.length > 0 ? (
            <div>
              {filteredUsers.map((user: any) => (
                <div
                  key={user.user_id}
                  className="flex items-center justify-between px-4 sm:px-6 py-3 cursor-pointer hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] group"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={user.profile_pic || "/assets/default_user.png"}
                      className="w-12 h-12 rounded-full object-cover border border-[var(--border-color)]"
                      alt="profile"
                    />
                    <div className="flex flex-col">
                      <span className="text-[var(--text-primary)] font-gilroy_semibold font-bold text-[14px]">{user.first_name}</span>
                      <span className="text-[var(--text-secondary)] font-gilroy_md text-[13px]">{user.username}</span>
                    </div>
                  </div>

                  {/* Unblock Button - Using your Secondary Style */}
                  <button
                    onClick={() => handleUnblockUser(user.user_id)}
                    className="px-5 py-1.5 rounded-xl text-[#341F60] dark:text-[var(--text-primary)] bg-transparent border border-[#341F60] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] font-gilroy_semibold text-[13px] transition-all active:scale-95"
                  >
                    <TextTranslate text="Unblock" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col justify-center items-center py-20 px-4 sm:px-6 text-center">
              <Image
                src={NoPostGif}
                alt="No blocked"
                className="w-16 h-16 opacity-20 brightness-0 dark:invert img-theme"
              />
              <p className="mt-4 text-[var(--text-secondary)] font-gilroy_md text-[14px]">
                <TextTranslate text="No blocked accounts found" />
              </p>
            </div>
          )}
        </div>

        {/* Footer Done Button - Using your Gradient Style */}
        <div className="px-4 sm:px-6 mt-4 -mb-3">
          <button
            onClick={() => setVisible(false)}
            className="w-full py-2.5 bg-[#341F60] text-white hover:opacity-90 border border-transparent font-gilroy_semibold font-bold rounded-xl text-[15px] transition-all active:scale-[0.98]"
          >
            <TextTranslate text="Done" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default BlockContacts;
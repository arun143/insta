"use client";
import React, { useState } from "react";
import { FiMoreHorizontal, FiChevronLeft, FiMaximize2 } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import { clearSelectedUser } from "../store/Slice/chatSlice";
import Cookies from "js-cookie";
import { useGetUserProfileDetailsQuery } from "../store/api/GetUserProfileDetails";
import { BiExpandAlt } from "react-icons/bi";
import Image from "next/image";

// Import existing chat components
import MessageList from "../Message/MessageListR";
import SendMessage from "../Message/SendMessageR";
import AllUserChatList from "../Message/AllUserChatListR";
import { RxCross2 } from "react-icons/rx";
import { LuSend } from "react-icons/lu";

export default function ReelMessageOverlay() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const [isExpanded, setIsExpanded] = useState(false);

    const token = Cookies.get("Snapta_auth_token");
    const { data: UserData } = useGetUserProfileDetailsQuery({
        token: token || "",
    });
    const loggedInUser = UserData?.user_data;
    const selectedUser = useAppSelector((state) => state.chat.selectedUser);

    const handleExpandToFullPage = () => {
        router.push("/Message");
    };

    const toggleOverlay = () => {
        if (isExpanded) {
            dispatch(clearSelectedUser());
        }
        setIsExpanded(!isExpanded);
    };

    const handleBackToList = () => {
        dispatch(clearSelectedUser());
    };
    const selectedReel = useAppSelector((state) => state.ReelId);


    // Determine display user
    const displayUser =
        selectedUser
            ? {
                first_name: selectedUser.first_name || selectedUser.username || "User",
                last_name: selectedUser.last_name || "",
                profile_pic: selectedUser.profile_pic || "/assets/default-avatar.png",
            }
            : null;
    return (
        <div className="fixed bottom-5 right-2 sm:right-4 md:right-6 z-[100] flex flex-col items-end font-sans antialiased max-w-[95vw]">
            {!isExpanded ? (
                <>
                    {/* 1. 2XL+ SCREEN DESIGN: Desktop Pill Shape */}
                    <button
                        onClick={() => setIsExpanded(true)}
                        className="hidden 2xl:flex items-center justify-between w-60 border border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] bg-[var(--modal-color)] hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] py-2.5 px-6 rounded-full shadow-sm transition-all active:scale-95 group"  >
                        <div className="flex items-center gap-3">
                            <LuSend size={20} className="text-[var(--text-primary)] " />
                            <span className="text-[var(--text-primary)]  font-medium text-base">Messages</span>
                        </div>

                        <div className="w-9 h-9 rounded-full bg-[var(--border-color)] overflow-hidden border border-[var(--border-color)] shrink-0">
                            <img
                                src={loggedInUser?.profile_pic || "/assets/default-avatar.png"}
                                className="w-full h-full object-cover "
                                alt="My Profile"
                            />
                        </div>
                    </button>

                    {/* 2. XL & BELOW DESIGN: Phone-style Circular Icon */}
                    {/* This handles phone, tablet, and XL screens to prevent Reel overlap */}
                    <button
                        onClick={() => setIsExpanded(true)}
                        className="flex 2xl:hidden w-12 h-12 md:w-14 md:h-14 items-center justify-center bg-[var(--border-color)] hover:bg-[var(--bg-secondary)] rounded-full shadow-2xl border border-[var(--border-color)] transition-all active:scale-95 group"
                    >
                        <LuSend size={22} className="text-[var(--text-primary)]  " />
                    </button>
                </>
            ) : (
                /* EXPANDED OVERLAY: Locked to 344px width */
               <div className="w-[90vw] sm:w-[344px] h-[500px] md:h-[550px] bg-[var(--modal-color)]  rounded-[10px] shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
                    {/* Header Section */}
                    <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center justify-between   bg-[var(--bg-secondary)]z-30 h-[64px] flex-shrink-0">
                        <div className="flex items-center gap-3 overflow-hidden">
                            {selectedUser && (
                                <button
                                    onClick={handleBackToList}
                                    className="text-[var(--text-primary)]  opacity-80 hover:opacity-100 transition-opacity p-1 -ml-2 -mr-2"
                                >
                                    <FiChevronLeft size={24} />
                                </button>
                            )}

                            {displayUser ? (
                                <>
                                    <div className="relative flex-shrink-0">
                                        <div className="w-10 h-10 rounded-full bg-[var(--border-color)] overflow-hidden border border-[var(--border-color)] shadow-sm">
                                            <img
                                                src={displayUser.profile_pic}
                                                alt={displayUser.first_name}
                                                width={40}
                                                height={40}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full" />
                                    </div>

                                    <div className="flex flex-col overflow-hidden">
                                        <h3 className="text-[var(--text-primary)]  font-gilroy_bold text-[15px] leading-tight truncate">
                                            {displayUser.first_name} {displayUser.last_name}
                                        </h3>
                                        <span className="text-[11px] text-green-500 font-gilroy_md">
                                            Online
                                        </span>
                                    </div>
                                </>
                            ) : (
                                <h3 className="text-[var(--text-primary)]  font-gilroy_bold text-[18px] tracking-tight">
                                    Messages
                                </h3>
                            )}
                        </div>

                        <div className="flex items-center gap-0.5">
                            <button
                                onClick={handleExpandToFullPage}
                                className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]  hover:bg-[var(--bg-secondary)] rounded-full transition-all duration-200"
                                title="Expand"
                            >
                                <BiExpandAlt size={20} />
                            </button>
                            <button
                                onClick={toggleOverlay}
                                className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]  hover:bg-[var(--bg-secondary)] rounded-full transition-all duration-200"
                                title="Close"
                            >
                                <RxCross2 size={22} />
                            </button>
                        </div>
                    </div>

                    {/* Dynamic Content: List or Active Chat */}
                    <div className="flex-1 overflow-hidden flex flex-col   bg-[var(--bg-secondary)]relative">
                        {!selectedUser ? (
                            <div className="flex-1 overflow-y-auto scrollbar-none [&::-webkit-scrollbar]:hidden">
                                <div className="[&_h2]:text-[var(--text-primary)]  [&_span]:text-[#aeb1b7] [&_input]:  bg-[var(--bg-secondary)][&_input]:border-none [&_input]:text-[var(--text-primary)] ">
                                    <AllUserChatList isMobile={true} />
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="flex-1 overflow-y-auto px-2 py-4 space-y-6 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-white/20 transition-colors">
                                    <MessageList />
                                </div>

                                <div className="flex-shrink-0   bg-[var(--bg-secondary)]border-t border-[var(--border-color)] ">
                                    <SendMessage />
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
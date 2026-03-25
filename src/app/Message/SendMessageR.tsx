"use client";

import React, { useState, useRef, useEffect } from "react";
import Cookies from "js-cookie";
import EmojiPicker, { Theme } from "emoji-picker-react";
import Image from "next/image";
import Emoji from "../../../public/assets/smile.png";
import Send from "../../../public/assets/Send.png";
import SelectFile from "./SelectFile";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import { clearFile } from "../store/Slice/FileSelectSlice";
import { generateThumbnailFromVideo } from "@/app/components/GenerateThumbnail";
import { ClipLoader } from "react-spinners";
import { useTranslateText } from "../hooks/useTranslate";
import { Paperclip } from "lucide-react";
import { useGetBlockedUserListQuery } from "../store/api/BlockedUserList";
import UnblockPopup from "./UnblockPopup";
import { showModal } from "../store/Slice/modalSlice";
import { LuSend } from "react-icons/lu";

//To send message
function SendMessageR() {
  const [text, setText] = useState("");
  const token = Cookies.get("Snapta_auth_token");
  const [sending, setSending] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [showPicker, setShowPicker] = useState(false);
  const dispatch = useAppDispatch();
  const selectedUser = useAppSelector((state) => state.chat.selectedUser);
  const { selectedFile, previewFile } = useAppSelector((state) => state.file);

  const [showFileOptions, setShowFileOptions] = useState(false);

  const newUserId = useAppSelector((state) => state.newUserId);
  const translate = useTranslateText();

  const newUser = useAppSelector((state) => state.newUserId.newUser?.id);

  // To send message
  const handleSend = async (userIdOverride?: any) => {
    if (isBlocked) return;
    if (sending || (!selectedFile && !text)) return;
    setSending(true);

    const formData = new FormData();
    const toUserId = userIdOverride || selectedUser?.second_id; 
    formData.append("to_user", toUserId);
    formData.append("event_name", "message");

    if (text) {
      formData.append("message", text);
      formData.append("type", "text");
    }

    if (selectedFile) {
      const type = selectedFile.type.startsWith("image/")
        ? "image"
        : selectedFile.type.startsWith("video/")
        ? "video"
        : "file";
      formData.append("type", type);
      formData.append("url", selectedFile);

      if (selectedFile.type.startsWith("video/")) {
        formData.append(
          "video_thumbnail",
          await generateThumbnailFromVideo(selectedFile)
        );
      }
    }

    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/new_chat_api`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
      setText("");
      dispatch(clearFile());
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setSending(false);
    }
  };

  // for emoji picker
  const handleTogglePicker = () => {
    setShowPicker((prev) => !prev);
  };

  const handleEmojiClick = (emojiObject: { emoji: string; }) => {
    setText((prev) => prev + emojiObject.emoji);
  };

  // To close emoji picker on outside click
  useEffect(() => {
    const handleClickOutside = (event: { target: any; }) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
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

  // To select File (preserved from your original code)
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // logic depends on your Slice implementation
  };

  // To send message on Enter key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && !sending && (selectedFile || text.trim())) {
        e.preventDefault();
        handleSend();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedFile, text, sending]);

  useEffect(() => {
    dispatch(clearFile());
  }, [selectedUser]);

  const { data: BlockUserList, refetch } = useGetBlockedUserListQuery({
    token: token || "",
  });
  const unblockModal = useAppSelector(
    (state) => state.modals.UnblockConfirmation
  );

  useEffect(() => {
    if (!unblockModal) {
      refetch();
    }
  }, [unblockModal]);
  
  useEffect(() => {
    refetch();
  }, [selectedUser]);

  const blockedUsers = BlockUserList?.user_blocklist ?? [];

  const isBlocked = blockedUsers?.some(
    (user:any) => user.user_id === selectedUser?.second_id
  );

  return (
    <>
      {selectedUser ? (
        <>
          {isBlocked ? (
            <div className="flex flex-col items-center justify-center w-full bg-[var(--modal-color)] border-t border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)]">
              {/* Text Section */}
              <div className="py-3 text-center">
                <p className="text-[var(--text-primary)] text-[14px] font-medium">
                  You've blocked this account
                </p>
                <p className="text-[var(--text-secondary)] text-[12px] mt-1">
                  You can't message or video chat with this user.
                </p>
              </div>

              {/* Buttons Section - Full width with divider */}
              <div className="flex w-full border-t border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] ">
                <button
                  onClick={() => dispatch(showModal("UnblockConfirmation"))}
                  className="flex-1 py-2.5 text-red-500 text-[14px] font-medium border-r border-[var(--border-colordark)] "
                >
                  Unblock
                </button>
              </div>
            </div>
          ) : (
            <div className="relative px-3 py-2 w-full bg-[var(--modal-color)]">
              {showPicker && (
                <div ref={pickerRef} className="absolute bottom-[55px] left-3 z-50 rounded-[10px] overflow-hidden border border-[var(--border-colordark)]">
                   <EmojiPicker
                                        onEmojiClick={handleEmojiClick}
                                        theme={Theme.DARK}
                                        width="100%"
                                        height={350}
                                        searchDisabled={false}
                                        skinTonesDisabled={true}
                                        previewConfig={{ showPreview: false }}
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

              {selectedFile && (
                <div className="flex flex-wrap gap-3 mt-1 mb-4">
                  <div className="relative w-fit h-20">
                    {selectedFile.type.startsWith("image/") && (
                      <img
                        src={previewFile as string}
                        alt="preview"
                        className="w-28 h-20 object-cover rounded-xl border border-[var(--border-colordark)] shadow-lg"
                      />
                    )}

                    {selectedFile.type.startsWith("video/") && (
                      <video
                        src={previewFile as string}
                        className="w-28 h-20 object-cover rounded-xl border border-[var(--border-colordark)] shadow-lg"
                      />
                    )}

                    {!selectedFile.type.startsWith("image/") &&
                      !selectedFile.type.startsWith("video/") && (
                        <div className="flex items-center justify-start bg-[var(--bg-secondary)] border border-[var(--border-colordark)] rounded-xl text-[11px] text-[#aeb1b7] p-3 h-20 max-w-[160px] overflow-hidden">
                          <span className="truncate font-medium">{previewFile}</span>
                        </div>
                      )}

                    <button
                      onClick={() => dispatch(clearFile())}
                      className="absolute top-[-8px] right-[-8px] flex items-center justify-center rounded-full border border-[#222325] bg-[var(--border-color)] hover:bg-red-500 w-6 h-6 shadow-md transition-colors"
                    >
                      <img
                        src="/assets/cross1.png"
                        className="w-2.5 h-2.5 invert opacity-80"
                        alt="Remove"
                      />
                    </button>
                  </div>
                </div>
              )}

              <div className="flex w-full gap-3 items-center">
              <div className="flex-1 flex items-center gap-1.5 border border-[var(--border-colordark)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] bg-[var(--modal-color)] rounded-[10px] px-3 py-0.5 focus-within:border-[color-mix(in_srgb,var(--text-primary),transparent_77%)] transition-all">
                  <button onClick={handleTogglePicker} className="flex-shrink-0 hover:opacity-100 transition-opacity">
                    <Image src={Emoji} alt="emoji" className="w-[22px] h-[22px] invert img-theme   " />
                  </button>

                  {/* Input field */}
                  <input
                    disabled={isBlocked}
                    type="text"
                    placeholder={translate("Type Message")}
                    value={text}
                    onKeyDown={(e) => {
                      if (
                        e.key === "Enter" &&
                        !sending &&
                        !isBlocked &&
                        (text.trim() || selectedFile)
                      ) {
                        e.preventDefault();
                        handleSend(selectedUser?.second_id);
                      }
                    }}
                    onChange={(e) => setText(e.target.value)}
                    className="w-full px-1 py-1.5 text-[14px] focus:outline-none bg-transparent text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
                  />

                  <div className="relative flex-shrink-0">
                    <Paperclip
                      onClick={() => setShowFileOptions(true)}
                      className="w-5 h-5 text-[var(--text-primary)] cursor-pointer hover:text-[var(--text-primary)]/70 transition-colors"
                    />
                    

                    {showFileOptions && (
                      <div className="absolute bottom-10 -right-3 z-50 w-64 bg-[var(--bg-secondary)] rounded-[5px] shadow-[0_10px_40px_rgba(0,0,0,0.2)] overflow-hidden">
                        <SelectFile onClose={() => setShowFileOptions(false)} />
                      </div>
                    )}
                  </div>

                  <button
                  className="flex-shrink-0 w-9 h-9 -ml-1 -mr-3 flex items-center justify-center  disabled:scale-100 transition-all"
                  onClick={() => handleSend()}
                  disabled={sending || isBlocked || (!text.trim() && !selectedFile)}
                >
                  <input
                    type="file"
                    ref={fileRef}
                    accept="image/*,video/*,.pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => handleFileSelect(e)} 
                  />
                  {sending ? (
                    <ClipLoader  color="!var(--bg-primary)"  size={18} loading={sending} />
                  ) : (
                     <LuSend className=" cursor-pointer w-5 h-5  " />
                    
                  )}
                </button>
                </div>

                {/* Send button - Instagram style (White on Dark) */}
                
              </div>
            </div>
          )}
        </>
      ) : null}
      
      <UnblockPopup />
    </>
  );
}

export default SendMessageR;
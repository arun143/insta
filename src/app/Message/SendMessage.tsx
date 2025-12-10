"use client";

import React, { useState, useRef, useEffect } from "react";
import Cookies from "js-cookie";
import EmojiPicker from "emoji-picker-react";
import Image from "next/image";
import Emoji from "../../../public/assets/smile.png";
import SelectFiles from "../../../public/assets/SelectFiles.png";
import Send from "../../../public/assets/Send.png";
import Loader from "../../../public/assets/Loader.gif";
import SelectFile from "./SelectFile";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import { clearFile } from "../store/Slice/FileSelectSlice";
import { generateThumbnailFromVideo } from "@/app/components/GenerateThumbnail";
import { ClipLoader } from "react-spinners";
import { useTranslateText } from "../hooks/useTranslate";

//To send message
function SendMessage() {
  const [text, setText] = useState("");
  // const [previewFile, setPreviewFile] = useState(null); // URL for preview
  // const [selectedFile, setSelectedFile] = useState(null); // Raw file
  const token = Cookies.get("Snapta_auth_token");
  const [sending, setSending] = useState(false);
  const pickerRef = useRef(null);
  const fileRef = useRef(null);
  const [showPicker, setShowPicker] = useState(false);
  const dispatch = useAppDispatch();
  const selectedUser = useAppSelector((state) => state.chat.selectedUser);
  const { selectedFile, previewFile } = useAppSelector((state) => state.file);

  const [showFileOptions, setShowFileOptions] = useState(false);

  const newUserId = useAppSelector((state) => state.newUserId);
  const translate = useTranslateText();
  // const newUser = useAppSelector((state) => state.newUserId.newUser);
  // console.log("Selected User @@12132",newUser)

  const newUser = useAppSelector((state) => state.newUserId.newUser?.id);
  console.log("User Id 54656@@", newUser);

  // To send message
  const handleSend = async () => {
    if (sending && !selectedFile && !text) return;
    setSending(true);

    const formData = new FormData();
    const toUserId = selectedUser?.second_id; // ✅ Prioritize selectedUser, fallback to new user ID
    formData.append("to_user", toUserId);
    // formData.append("to_user", selectedUser?.second_id);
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
    console.log("Video Thumbnail @#$12 +++++++++", formData);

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

  const handleEmojiClick = (emojiObject) => {
    setText((prev) => prev + emojiObject.emoji);
  };

  // To close emoji picker on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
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

  // To select File
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);

    if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
      const previewUrl = URL.createObjectURL(file);
      setPreviewFile(previewUrl);
    } else {
      setPreviewFile(file.name); // Show file name for docs
    }
  };

  // To send file on Enter key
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

  console.log("SelectedFile @3343", selectedFile);

  return (
    <>
    {selectedUser ? (<>
      <div className="relative border-[#B0B0B0] px-4 py-3">
        {showPicker && (
          <div ref={pickerRef} className="absolute bottom-16 z-50">
            <EmojiPicker onEmojiClick={handleEmojiClick} />
          </div>
        )}

        {selectedFile && (
          <div className="flex flex-wrap gap-3 mt-3 mb-2">
            <div className="relative w-fit max-w-[250px] min-w-[100px] h-16">
              {selectedFile.type.startsWith("image/") && (
                <img
                  src={previewFile as string}
                  alt="preview"
                  className="w-24 h-16 object-cover rounded-md"
                />
              )}

              {selectedFile.type.startsWith("video/") && (
                <video
                  src={previewFile as string}
                  className="w-24 h-16 object-cover rounded-md"
                  controls
                />
              )}

              {!selectedFile.type.startsWith("image/") &&
                !selectedFile.type.startsWith("video/") && (
                  <div className="flex items-center justify-start bg-gray-100 rounded-md text-xs text-gray-800 text-left p-2 h-16 overflow-x-auto pr-8">
                    <span className="whitespace-nowrap">{previewFile}</span>
                  </div>
                )}

              {/* Remove Button */}
              <button
                onClick={() => dispatch(clearFile())}
                className="absolute top-[-6px] right-[-6px] flex items-center justify-center rounded-full border-2 border-[#452B7A] bg-white w-5 h-5 shadow-md"
              >
                <img
                  src="/assets/cross1.png"
                  className="w-4 h-4"
                  alt="Remove"
                />
              </button>
            </div>
          </div>
        )}

        <div className="flex w-full gap-3">
          <div className="flex w-full items-center gap-2 border border-[#B0B0B0] rounded-lg px-2 py-1">
            <button onClick={handleTogglePicker}>
              <Image src={Emoji} alt="emoji" className="w-6 h-6" />
            </button>

            {/* Input field */}
            <input
              type="text"
              placeholder={translate("Type Message")}
              value={text}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !sending &&
                  (text.trim() || selectedFile)
                ) {
                  e.preventDefault();
                  handleSend(selectedUser?.second_id);
                }
              }}
              onChange={(e) => setText(e.target.value)}
              className="flex-1 px-3 py-2 text-sm focus:outline-none bg-transparent"
            />

            {/* File attachment icon and SelectFile options */}
            <div className="relative">
              {/* The icon */}
              <Image
                src={SelectFiles}
                alt="file"
                onClick={() => setShowFileOptions((prev) => !prev)}
                className="w-5 h-5 cursor-pointer"
              />

              {/* Show file options above the icon with proper width */}
              {showFileOptions && (
                <div className="absolute bottom-4 right-0 z-50 w-60 bg-white  rounded shadow-lg">
                  <SelectFile onClose={() => setShowFileOptions(false)} />
                </div>
              )}
            </div>
          </div>
          {/* Send button */}
          <button
            className="px-4 py-2 text-sm text-white rounded-lg bg-gradient-custom"
            onClick={() => handleSend()}
          >
            <input
              type="file"
              ref={fileRef}
              accept="image/*,video/*,.pdf,.doc,.docx"
              className="hidden"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !sending && (selectedFile || text)) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              onChange={(e) => handleFileSelect(e)} // optional if you need preview logic
            />
            {sending ? (
              <>
                <ClipLoader color="#FFFFFF" size={15} loading={sending} />
              </>
            ) : (
              <>
                <Image src={Send} alt="send" className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </>) : (<></>)}
      
    </>
  );
}

export default SendMessage;

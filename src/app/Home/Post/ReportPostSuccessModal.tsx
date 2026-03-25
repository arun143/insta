"use client";
import React from "react";
import { useAppDispatch , useAppSelector } from "../../../app/hooks/hooks";
import { hideModal, showModal } from "../../store/Slice/modalSlice";
import { IoChevronForward } from "react-icons/io5";
import { FaRegCircleCheck } from "react-icons/fa6";
import TextTranslate from "@/app/utils/TextTranslate";

export default function ReportPostSuccessModal() {
  const dispatch = useAppDispatch();
  // Changed from ReelReportSuccess to PostReportSuccess
  const isOpen = useAppSelector((state) => state.modals.PostReportSuccess);
  
  // You can pull the username from your Post slice or a general user slice
  const { username } = useAppSelector((state) => state.ReelId) || { username: "user" };

  if (!isOpen) return null;

  const handleClose = () => dispatch(hideModal("PostReportSuccess"));

  const handleBlockClick = () => {
    dispatch(hideModal("PostReportSuccess"));
    dispatch(showModal("BlockConfirmation"));
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-[160] p-4">
      <div className="bg-[var(--modal-color)] rounded-3xl shadow-2xl w-full max-w-[420px] md:max-w-[550px] overflow-hidden pt-8 pb-5 text-center animate-in fade-in zoom-in duration-200 border border-[var(--border-color)]">

        {/* Success Icon */}
        <div className="flex justify-center mb-3 px-8">
          <div className="relative">
            <FaRegCircleCheck className="text-[#1aac13]" size={55} />
            <div className="absolute inset-0 bg-green-500/10 blur-xl rounded-full -z-10" />
          </div>
        </div>

        {/* Text Section */}
        <div className="px-6">
          <h2 className="text-[var(--text-primary)] font-gilroy_bold font-semibold text-[18px] mb-1">
            <TextTranslate text="Thanks for your feedback" />
          </h2>

          <p className="text-[var(--text-secondary)] text-[14px] font-medium leading-[1.4] mb-4 font-gilroy_md">
            <TextTranslate text="When you see something you don't like, you can report it if it doesn't follow our" />{" "}
            <span
              className="text-[#4c68d7] cursor-pointer hover:underline"
              onClick={() => window.open("https://transparency.meta.com/policies/community-standards", "_blank")}
            >
              <TextTranslate text="Community Standards" />
            </span>
            <TextTranslate text=", or you can remove the person who shared it from your experience." />
          </p>
        </div>

        {/* Action List */}
        <div className="space-y-0 text-left border-t border-[var(--border-color)]">
          <button
            onClick={handleBlockClick}
            className="w-full flex items-center justify-between py-4 px-6 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] border-b border-[var(--border-color)] transition-colors"
          >
            <span className="text-[#ED4956] font-gilroy_semibold text-[15px]">
              <TextTranslate text="Block" /> {username || "user"}
            </span>
            <IoChevronForward className="text-[var(--text-secondary)]" size={20} />
          </button>

          <button
            onClick={() => window.open("https://transparency.meta.com/policies/community-standards", "_blank")}
            className="w-full flex items-center justify-between py-4 px-6 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] border-b border-[var(--border-color)] transition-colors"
          >
            <span className="text-[var(--text-primary)] font-gilroy_md text-[15px]">
              <TextTranslate text="Learn more about our Community Standards" />
            </span>
            <IoChevronForward className="text-[var(--text-secondary)]" size={20} />
          </button>
        </div>

        {/* Close Button */}
        <div className="px-4 mt-3 -mb-2.5">
          <button
            onClick={handleClose}
            className="w-full py-2.5 bg-[#341F60] hover:bg-[#6C47B7] text-white font-gilroy_semibold rounded-xl text-[15px] active:scale-[0.98] transition-all"
          >
            <TextTranslate text="Close" />
          </button>
        </div>
      </div>
    </div>
  );
}
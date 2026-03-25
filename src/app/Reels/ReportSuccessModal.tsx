"use client";
import React from "react";
import { useAppSelector, useAppDispatch } from "../hooks/hooks";
import { hideModal, showModal } from "../store/Slice/modalSlice";
import { IoChevronForward } from "react-icons/io5";
import { FaRegCircleCheck } from "react-icons/fa6";

export default function ReportSuccessModal() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.modals.ReelReportSuccess);
  const { username } = useAppSelector((state) => state.ReelId);

  if (!isOpen) return null;

  const handleClose = () => dispatch(hideModal("ReelReportSuccess"));

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-[160] p-4">
      {/* Container: Background updated to modal-color variable */}
      <div className="bg-[var(--modal-color)] rounded-3xl shadow-2xl  w-full max-w-[420px] md:max-w-[550px] overflow-hidden pt-8 pb-5 text-center animate-in fade-in zoom-in duration-200">

        {/* Success Icon */}
        <div className="flex justify-center mb-3 px-8">
          <div className="relative">
            <FaRegCircleCheck className="text-[#2dcf25]" size={55} />
            <div className="absolute inset-0 bg-green-500/10 blur-xl rounded-full -z-10" />
          </div>
        </div>

        {/* Text Section */}
        <div className="px-4">
          <h2 className="text-[var(--text-primary)] font-bold text-[18px] mb-2">
            Thanks for your feedback
          </h2>

          <p className="text-[var(--text-secondary)] text-[14px] leading-[1.4] mb-4 font-medium">
            When you see something you don't like on Instagram, you can report it if it doesn't follow our{" "}
            <span
              className="text-[#4c68d7] cursor-pointer hover:underline"
              onClick={() => window.open("https://transparency.meta.com/policies/community-standards", "_blank")}
            >
              Community Standards
            </span>, or you can remove the person who shared it from your experience.
          </p>
        </div>

        {/* Action List: Borders and Hovers updated with variables */}
        <div className="space-y-0 text-left border-t border-[var(--border-color)] ">
          <button
            onClick={() => {
              dispatch(hideModal("ReelReportSuccess"));
              dispatch(showModal("BlockConfirmation"));
            }}
            className="w-full flex items-center justify-between py-4 px-6 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] border-b border-[var(--border-color)]   "
          >
            <span className="text-[#ED4956] font-medium text-[15px]">
              Block {username || "user"}
            </span>
            <IoChevronForward className="text-[var(--text-secondary)]" size={20} />
          </button>

          <button
            onClick={() => window.open("https://transparency.meta.com/policies/community-standards", "_blank")}
            className="w-full flex items-center justify-between py-4 px-6 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] border-b border-[var(--border-color)]   "
          >
            <span className="text-[var(--text-primary)] font-medium text-[15px]">
              Learn more about our Community Standards
            </span>
            <IoChevronForward className="text-[var(--text-secondary)]" size={20} />
          </button>
        </div>

        {/* Close Button */}
        <div className="px-2 mt-3 -mb-2">
          <button
            onClick={handleClose}
            className="w-full py-2 bg-[#341F60] hover:bg-[#6C47B7] text-white font-medium rounded-xl text-[15px]  active:scale-[0.98]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
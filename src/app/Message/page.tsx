"use client";
import React, { useEffect } from "react";
import Sidebar from "../components/Sidebar";
import MessageSection from "./MessageSection";
import { useAppSelector } from "../hooks/hooks";
import axios from 'axios'
import { useRouter } from "next/navigation";
import Cookies from 'js-cookie'
import { useSearchParams } from "next/navigation";
import UnblockPopup from "./UnblockPopup";

function Message() {
  const hideOptionNames = useAppSelector(
    (state) => state.hideOption.hideOptionNames
  );
  const router = useRouter();
  const searchParams = useSearchParams();

  // Dynamically calculate left padding to prevent sidebar overlap
  const leftPadding = hideOptionNames ? "pl-[72px]" : "md:pl-[72px] xl:pl-[80px]";

return (
  <>
    <div className="flex w-full h-screen overflow-hidden">
      {/* Sidebar */}
      <div className="flex-shrink-0">
        <Sidebar />
      </div>

      {/* Right Section */}
      <div
        className={`h-full w-full bg-[#F6F9FB] ${leftPadding} transition-all duration-300`}
      >
        <div className="w-full h-full">
          <div className="w-full h-full">
            <MessageSection />
          </div>
        </div>
      </div>
    </div>

    {/* ✅ ADD HERE (VERY IMPORTANT) */}
    <UnblockPopup />
  </>
);
}

export default Message;
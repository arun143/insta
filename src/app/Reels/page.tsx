"use client";
import React from "react";
import Sidebar from "../components/Sidebar";
import Reels from "./Reels";
import { useAppSelector } from "../hooks/hooks";

function Page() {
  const hideOptionNames = useAppSelector(
    (state) => state.hideOption.hideOptionNames
  );

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <div className="shrink-0">
        <Sidebar />
      </div>

      {/* Main Scrollable Reel Section */}
      <div
        className={`flex-1 bg-[#F6F9FB] ${
          hideOptionNames ? "" : "xl:pl-[300px]"
        }`}
      >
        <Reels />
      </div>
    </div>
  );
}

export default Page;

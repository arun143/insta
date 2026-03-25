"use client";
import React, { useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import Reels from "../Reels";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import { useParams } from "next/navigation";
import { setReelId } from "@/app/store/Slice/ReelIdSlice";

function Page() {
  const hideOptionNames = useAppSelector(
    (state) => state.hideOption.hideOptionNames
  );
  const params = useParams();
  const dispatch = useAppDispatch();
  
  // Get current reel ID from Redux to avoid duplicate dispatches
  const currentReelId = useAppSelector((state) => state.ReelId.id);
  
  const reelId = params?.id as string;
  
  useEffect(() => {
    // Only dispatch if the reelId is different from the current one
    if (reelId && reelId !== currentReelId) {
      dispatch(
        setReelId({
          id: reelId,
          share_count: 0,
        })
      );
    }
  }, [reelId, currentReelId, dispatch]);

  return (
    <div className="flex h-screen overflow-hidden bg-black">
      {/* Sidebar Container */}
      <div className="shrink-0">
        <Sidebar />
      </div>

      {/* Main Content */}
      <div
        className={`flex-1 transition-all duration-300 
          ${hideOptionNames ? "ml-[80px]" : "md:ml-[80px]"}
        `}
      >
        <div className="h-full overflow-y-auto">
          <Reels />
        </div>
      </div>
    </div>
  );
}

export default Page;
"use client";
import React, { useEffect } from "react";
import Sidebar from "../../../components/Sidebar";
import PostDetail from "../../../PostDetail";
import { useAppDispatch, useAppSelector } from "../../../hooks/hooks";
import { useParams } from "next/navigation";
import { setPostId } from "../../../store/Slice/PostIdSlice";

function Page() {
  const hideOptionNames = useAppSelector(
    (state) => state.hideOption.hideOptionNames
  );
  const params = useParams();
  const dispatch = useAppDispatch();
  
  const postId = params?.id as string;
  
  useEffect(() => {
    // Set the postId from URL to Redux when this page loads
    if (postId) {
      console.log("Setting postId in Redux:", postId);
      dispatch(
        setPostId({
          id: postId,
          share_count: 0,
          post_type: "post",
        })
      );
    }
  }, [postId, dispatch]);

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-primary)]">
      <div className="shrink-0">
        <Sidebar />
      </div>

      <div
        className={`flex-1 transition-all duration-300 
          ${hideOptionNames ? "ml-[80px]" : "md:ml-[80px]"}
        `}
      >
        <div className="h-full overflow-y-auto">
          <PostDetail />
        </div>
      </div>
    </div>
  );
}

export default Page;
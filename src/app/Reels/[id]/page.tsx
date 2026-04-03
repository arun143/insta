"use client";
import React, { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import Reels from "../Reels";
import ReelDetail from "../../ReelDetail";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import { useParams, useRouter } from "next/navigation";
import { setReelId } from "@/app/store/Slice/ReelIdSlice";
import Cookies from "js-cookie";
import { ClipLoader } from "react-spinners";

function Page() {
  const router = useRouter();
  const params = useParams();
  const dispatch = useAppDispatch();
  const hideOptionNames = useAppSelector(
    (state) => state.hideOption.hideOptionNames
  );
  
  const reelId = params?.id as string;
  const [isModalView, setIsModalView] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  
  // Check if user is authenticated
  const token = Cookies.get("Snapta_auth_token");
  const isAuthenticated = !!token;

  useEffect(() => {
    // If not authenticated, save redirect URL and redirect to signin
    if (!isAuthenticated && reelId) {
      localStorage.setItem("redirectAfterLogin", window.location.pathname);
      router.push("/signin");
      return;
    }
    setIsCheckingAuth(false);
  }, [isAuthenticated, reelId, router]);

  useEffect(() => {
    // Check if this is a deep link from copied link (coming from outside)
    // You can check by looking at the referrer or a query parameter
    const isDeepLink = document.referrer === "" || 
                       !document.referrer.includes(window.location.origin) ||
                       window.location.search.includes("modal=true");
    
    setIsModalView(isDeepLink);
    
    // Set the reelId in Redux
    if (isAuthenticated && reelId) {
      dispatch(
        setReelId({
          id: reelId,
          share_count: 0,
        })
      );
    }
  }, [reelId, dispatch, isAuthenticated]);

  // Show loading while checking authentication
  if (isCheckingAuth) {
    return (
      <div className="flex h-screen items-center justify-center bg-black">
        <ClipLoader color="white" size={40} />
      </div>
    );
  }

  // If not authenticated, don't render
  if (!isAuthenticated) {
    return null;
  }

  // If it's a modal view (deep link from copy), show only the ReelDetail modal
  if (isModalView) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <ReelDetail />
      </div>
    );
  }

  // Otherwise, show the full Reels page with sidebar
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
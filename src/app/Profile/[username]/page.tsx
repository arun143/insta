"use client";

import React from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Sidebar from "../../components/Sidebar";
import Profile from "../profile";
import Edit_Profile from "../Edit_Profile";
import { useAppSelector } from "../../hooks/hooks";

function Page() {
  const { username } = useParams(); // ✅ GET USERNAME FROM URL
  const searchParams = useSearchParams();
  const router = useRouter();

  const hideOptionNames = useAppSelector(
    (state) => state.hideOption.hideOptionNames
  );

  const isEditing = searchParams.get("edit") === "true";

 return (
    <>
      <div className='flex bg-[var(--bg-primary)] min-h-screen overflow-x-hidden'>
        <div className='shrink-0'>
          <Sidebar />
        </div>

        <div
          className={`flex-1 flex flex-col items-center w-full bg-[var(--bg-primary)] transition-all duration-300 ${
            hideOptionNames ?  "" : "sm:pl-[86px]"
          }`}
        >
          <div className="w-full max-w-[1200px] px-0 md:px-4 flex flex-col items-center">
            
            <div className="w-full">
              {/* SWAP LOGIC HERE */}
              {isEditing ? (
                <Edit_Profile onClose={() => router.push('/Profile')} />
              ) : (
                <Profile />
              )}
            </div>
            
          </div>
        </div>
      </div>
    </>
  )

}

export default Page;
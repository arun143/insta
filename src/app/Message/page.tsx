"use client";
import React,{useEffect} from "react";
import Sidebar from "../components/Sidebar";
import MessageSection from "./MessageSection";
import { useAppSelector } from "../hooks/hooks";
import axios from 'axios'
import { useRouter } from "next/navigation";
import Cookies from 'js-cookie'
import { useSearchParams } from "next/navigation";

function Message() {
  const hideOptionNames = useAppSelector(
    (state) => state.hideOption.hideOptionNames
  );
  const router = useRouter();
  const searchParams = useSearchParams();

  
  // Dynamically calculate left padding
  const leftPadding = hideOptionNames ? "pl-[90px]" : "xl:pl-[300px]";

  return (
    <div className="md:flex">
      {/* Sidebar */}
      <div className="left-0">
        <Sidebar />
      </div>

      {/* Right Section */}
      <div
        className={`min-h-screen w-full bg-[#F6F9FB] ${leftPadding}`}
      >
        <div className="w-full lg:px-6">
          {/* Only center content on large screens and above */}
          <div className="w-full lg:max-w-[80%] lg:mx-auto">
            <MessageSection />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Message;




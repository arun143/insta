"use client";
import React from "react";
import Sidebar from "../components/Sidebar";
import Setting from "./Settings";
import { useAppSelector } from "../hooks/hooks";

function Page() {
  const hideOptionNames = useAppSelector(
    (state) => state.hideOption.hideOptionNames
  );

  return (
    <div className="md:flex min-h-screen">
      {/* Sidebar */}
      <div className="left-0">
        <Sidebar />
      </div>

      {/* Right Section */}
      <div
        className={`min-h-screen w-full bg-[#F6F9FB] lg:flex lg:flex-col ${
          hideOptionNames ? "md:pl-[90px]" : "xl:pl-[300px]"
        }`}
      >
        <div className=" w-full">
          <Setting />
        </div>
      </div>
    </div>
  );
}

export default Page;

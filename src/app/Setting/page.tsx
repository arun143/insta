"use client";
import React from "react";
import Sidebar from "../components/Sidebar";
import Setting from "./Settings";
import { useAppSelector } from "../hooks/hooks";
import { ThemeProvider } from "./ThemeContext";

function Page() {
  const hideOptionNames = useAppSelector(
    (state) => state.hideOption.hideOptionNames
  );

  return (
    <ThemeProvider>
      <div className="flex flex-col md:flex-row min-h-screen w-full bg-[var(--bg-primary)] overflow-hidden">
        
        {/* Sidebar Wrapper */}
        <div className="flex-shrink-0 z-50">
          <Sidebar />
        </div>

        {/* Right Content Section */}
        <main
          className={`
            flex-grow h-screen overflow-y-auto transition-all duration-300 ease-in-out
            /* Correcting the margin logic to ensure it perfectly aligns with the sidebar width */
            ${hideOptionNames ? "md:pl-[80px]" : "xl:pl-[80px] md:pl-[80px]"} 
          `}
        >
          <div className="w-full h-full">
            <Setting />
          </div>
        </main>
      </div>
    </ThemeProvider>
  );
}

export default Page;
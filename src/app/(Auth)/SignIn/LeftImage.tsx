"use client";
import React, { useState, useEffect } from "react";

function LeftImage() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Sync image with document dark mode state
  useEffect(() => {
    const checkDarkMode = () => {
      setIsDarkMode(document.documentElement.classList.contains("dark"));
    };

    checkDarkMode();

    // Observer to detect theme changes dynamically
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative flex flex-col items-center justify-center w-full z-10 h-full bg-[var(--bg-primary)] px-6 sm:px-10 overflow-visible min-h-screen">
      
      {/* 1. Snapta Branding - Fixed positioning to stay on the far left */}
      <div className="absolute top-8 left-6 sm:left-10 xl:top-20 xl:left-8 2xl:left-32 flex items-end gap-2 xl:gap-3 z-20">
        <img 
          src="/assets/logo.png" 
          alt="Snapta Icon" 
          className="w-6 h-6 lg:w-[42px] lg:h-[42px] 2xl:w-[48px] 2xl:h-[48px] object-contain block"
        />
        <img 
          src="/assets/snapta.png" 
          alt="Snapta" 
          className="h-5 lg:h-10 2xl:h-10 object-contain img-theme block"
        />
      </div>

      {/* 2. Heading Section - Centered in page */}
      <div className="text-center mb-10 xl:mb-14 mt-24">
        <h1 className="text-[36px] md:text-[42px] 2xl:text-[50px] font-gilroy_semibold font-medium text-[var(--text-primary)] leading-[1.1] max-w-[850px]">
          Enjoy everyday moments shared <br className="hidden md:block" />
          by your <span className="text-[#6C47B7]">close friends.</span>
        </h1>
      </div>

      {/* 3. Main Feature Mockup - Enlarged for XL+ screens */}
      <div className="relative w-full flex justify-center items-center z-10">
        <div className="relative w-[300px] md:w-[400px] xl:w-[620px] 2xl:w-[700px] h-auto group">
          <img
            src={isDarkMode ? "/assets/LoginImageD.png" : "/assets/LoginImage.png"} 
            className="w-full h-auto object-contain drop-shadow-2xl"
            alt="Snapta Feature Mockup"
          />
        </div>
      </div>

    </div>
  );
}

export default LeftImage;
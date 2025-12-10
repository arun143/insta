"use client"
import React from "react";

function LeftImage() {
  return (
    <div
      className="lg:block hidden left-0 top-0 h-screen w-full bg-cover bg-no-repeat rounded-r-3xl bg-opacity-[60%] relative bg-gradient-custom"
      style={{ backgroundImage: "url('/assets/Background.png')" }}
    >
      {/* Foreground Image */}
      <div className="absolute inset-0 flex items-center justify-center left-0 ">
        <img src="/assets/Image.png" className="max-w-[85%] h-auto object-cover" alt="Foreground Image" />
      </div>

      {/* Top Left Ellipse */}
      <div className="top-0 left-0 absolute">
        <img src="/assets/TopLeftBackground.png" />
      </div>

      {/* Mid Left Ellipse */}
      <div className="absolute left-0 top-96">
        <img src="/assets/LeftMid.png" />
      </div>

      {/* Right Mid Ellipse */}
      <div className="right-[-100] top-28 absolute">
        <img src="/assets/RightBackground.png" />
      </div>

    </div>
  );
}

export default LeftImage;

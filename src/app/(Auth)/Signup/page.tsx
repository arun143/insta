"use client";
import React, { useState, useEffect } from "react";
import Left from "../SignIn/LeftImage";
import Signup from "./Signup";
import Profile from "./Profile";
import Image from 'next/image'
import Logo from '../../../../public/assets/logo.png'
import snapta from '../../../../public/assets/snapta.png'
import { useRouter, useSearchParams } from "next/navigation";
import axios from 'axios'
import Cookies from 'js-cookie'
import TextTranslate from "@/app/utils/TextTranslate";

function Page() {
  const [showProfile, setShowProfile] = useState(false);

  return (
    <div className="h-screen w-full flex bg-[var(--bg-primary)] overflow-x-hidden">
      <div className="flex w-full h-full">
        {/* Left Section - Matches Sign In layout */}
        <div className="hidden lg:flex lg:w-[55%] xl:w-[58%] 2xl:w-[66%] h-full border-r border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] items-center justify-center bg-[var(--bg-primary)]">
          <div className="absolute bottom-0 left-0 w-[120px] md:w-[120px]  pointer-events-none z-50 opacity-70">
            <img
              src="/assets/Design.svg"
              alt="Design Bottom Left"
              className="w-full h-auto rotate-180"
            />
          </div>

          <Left />
        </div>

        {/* Right Section - Optimized for LG/XL screens */}
        {!showProfile ? (
          <div className="flex-1 h-full flex flex-col items-center justify-center overflow-x-hidden px-6 sm:px-12 lg:px-10 xl:px-16 bg-[var(--bg-primary)] relative overflow-y-auto">
            <div className="absolute top-0 right-0 w-[120px] md:w-[120px] pointer-events-none z-0">
              <img
                src="/assets/Design.svg"
                alt="Design Top Right"
                className="w-full h-auto opacity-40"
              />
            </div>
            {/* Logo/Brand Header - Reduced margin for XL */}
            <div className="sticky top-0 z-50 bg-[var(--bg-primary)] py-2 flex justify-center lg:hidden">
              <Image
                src={snapta}
                alt="snapta"
                width={150}
                height={40}
                className="img-theme"
                priority
              />
            </div>

            {/* Signup Form Container - Max Height constraint with scroll for small viewports */}
            <div className="w-full max-w-lg flex flex-col gap-2 xl:gap-4 max-h-[85vh] lg:max-h-none overflow-y-auto lg:overflow-visible custom-scrollbar">
              <div className="relative py-4 xl:py-6 rounded-[14px] h-fit overflow-hidden">

                {/* Decoration Assets - Scaled down for LG/XL */}
                <Image src="/assets/LeftUpperCircle.png" alt="gradient"
                  width={150} height={150}
                  className="absolute left-[-40px] top-[-50px] -z-10 opacity-50 dark:opacity-20 pointer-events-none lg:w-[130px] xl:w-[180px]"
                />

                <Image src="/assets/TopRight.png" alt="gradient"
                  width={150} height={150}
                  className="absolute right-[-60px] top-[-50px] -z-10 opacity-50 dark:opacity-20 pointer-events-none lg:w-[130px] xl:w-[180px]"
                />

                <h2 className='text-center font-gilroy_semibold text-[var(--text-primary)] text-base xl:text-lg font-bold pb-2'>
                  <TextTranslate text="Create Profile" />
                </h2>

                {/* Signup form logic - Now fits better with internal h-[50px] inputs */}
                <div className="w-full">
                  <Signup OnProfile={() => setShowProfile(true)} />
                </div>

                <Image src="/assets/BottomLeft.png" alt="gradient"
                  width={150} height={150}
                  className="absolute left-[-60px] bottom-[-50px] -z-10 opacity-50 dark:opacity-20 pointer-events-none lg:w-[130px] xl:w-[180px]"
                />
              </div>
            </div>

            {/* Bottom Redirect Link */}
            <div className="w-full  text-center">
              <p className="text-[13px] xl:text-sm text-[var(--text-primary)]">
                <TextTranslate text="Already have an account?" />{" "}
                <button
                  onClick={() => window.location.href = "/"}
                  className="text-[#6C47B7] font-bold hover:underline"
                >
                  <TextTranslate text="Log in" />
                </button>
              </p>
            </div>

            {/* Fixed Bottom Image Decoration */}
            <Image
              src="/assets/Group.png" alt="decoration"
              width={500} height={500}
              className="fixed right-0 bottom-0 md:w-[100px] lg:w-[100px] xl:w-[90px] 2xl:w-[120px] sm:block hidden opacity-15 pointer-events-none"
            />
          </div>
        ) : (
          <div className="flex-1 h-full flex items-center justify-center overflow-y-auto">
            <div className="absolute top-0 right-0 w-[120px] md:w-[120px] pointer-events-none z-0">
              <img
                src="/assets/Design.svg"
                alt="Design Top Right"
                className="w-full h-auto opacity-40"
              />
            </div>
            <Profile />
          </div>
        )}
      </div>
    </div>
  );
}

export default Page;
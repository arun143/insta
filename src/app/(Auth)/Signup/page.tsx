"use client";
import React, { useState,useEffect } from "react";
import Left from "../SignIn/LeftImage";
import Signup from "./Signup";
import Profile from "./Profile";
import Image from 'next/image'
import Logo from'../../../../public/assets/logo.png'
import snapta from '../../../../public/assets/snapta.png'
import { useRouter,useSearchParams } from "next/navigation";
import axios from 'axios'
import Cookies from 'js-cookie'
import TextTranslate from "@/app/utils/TextTranslate";

function Page() {
  const [showProfile, setShowProfile] = useState(false);
    

  return (
    <div className="overflow-x-hidden sm:overflow-y-hidden overflow-y-auto h-screen w-full flex">
      <div className="lg:grid lg:grid-cols-[50%,45%] w-full h-full xl:gap-4">
        {/* Left Section */}
        <Left />

        {/* Right Section - Sign Up or Profile Form */}
        {!showProfile ? (
          <div>
            {/* Logo & Title */}
            <div className='pt-10 place-items-end pb-4 '>
              <div className="flex gap-3">

                <Image src={Logo} alt="logo" width={55} height={40} />
                <Image src={snapta} alt="snapta" className="h-auto py-2" width={120} height={40} />
              </div>
            </div>

           
            
            {/* Sign up Form */}
            <div className="flex justify-center xl:items-center sm:px-4 2xl:px-5 2xl:font-sm xl:py-0">
              <div className="flex flex-col justify-center opacity-100 place-content-center relative bg-white sm:px-8 px-4 py-6 m-4 shadow-[9.3px_10.46px_64.96px_0px_rgba(0,0,0,0.2)] w-full max-w-lg rounded-2xl h-fit">
              
              {/* Top Left Gradient */}
              <Image src="/assets/LeftUpperCircle.png" alt="gradient"
              width={200} height={200}
              className="absolute left-[-80px] top-10 -z-10"/>
              
              {/* Top Right Ellipse */}
              <Image src="/assets/TopRight.png" alt="gradient"
              width={200} height={200}
              className="absolute 2xl:right-[-150px] 2xl:top-[-10px] top-[-60px] right-[-100px] -z-20"/>
      
              <h2 className='text-center font-gilroy_semibold text-[#000000] text-lg font-bold py-3'><TextTranslate text="Create Profile"/></h2>
              {/* Signup form */}
              <Signup OnProfile={() => setShowProfile(true)} />
                
              {/* Bottom Left Ellipse */}
              <Image src="/assets/BottomLeft.png" alt="gradient"
              width={200} height={200} className="absolute left-[-100px] bottom-[-60px] -z-20 "/>
             </div>
            </div>
            
            {/* Bottom Image */}
            <Image
            src="/assets/Group.png" alt="gradient"
            width={500} height={500}
            className="fixed right-0 bottom-0 sm:w-[150px] xl:w-[100px] 2xl:w-[100px] sm:block hidden opacity-30"/>
          </div>
          ) : (
          <Profile />
        )}
      </div>
    </div>
  );
}

export default Page;

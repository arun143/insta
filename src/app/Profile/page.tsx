"use client"
import React,{useEffect} from 'react'
import Sidebar from '../components/Sidebar'
import Logo from '../../../public/assets/logo.png'
import snapta from '../../../public/assets/snapta.png'
import Image from 'next/image'
import Profile from './profile'
import Cookies from 'js-cookie'
import { useAppSelector } from '../hooks/hooks'
import { useRouter,useSearchParams } from 'next/navigation'
import axios from 'axios'

function page() {
  const hideOptionNames = useAppSelector((state) => state.hideOption.hideOptionNames)
  
  return (
    <>
      <div className='flex bg-[var(--bg-primary)] min-h-screen overflow-x-hidden'>
        {/* Sidebar Container */}
        <div className='shrink-0'>
          <Sidebar />
        </div>

        {/* Right Section: Responsive padding and centering */}
        {/* Right Section: Responsive padding and centering */}
        <div
          className={`flex-1 flex flex-col items-center w-full bg-[var(--bg-primary)] transition-all duration-300 ${
            hideOptionNames ?  "" : "sm:pl-[86px]"
          }`}
        >
          {/* Main Content Wrapper: Standardized to 990px to match Profile component internal grid */}
          <div className="w-full max-w-[1200px] px-0 md:px-4 flex flex-col items-center">
            
            {/* Profile Content Container: Removed overflow-hidden to prevent cutting edge tags */}
            <div className="w-full">
              <Profile />
            </div>
            
          </div>
        </div>
      </div>
    </>
  )
}

export default page
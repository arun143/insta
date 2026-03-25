"use client"
import React,{useEffect} from 'react'
import Sidebar from '../components/Sidebar'
import Post from './PostReel'
import Logo from '../../../public/assets/logo.png'
import snapta from '../../../public/assets/snapta.png'
import Image from 'next/image'
import { useAppSelector } from '../hooks/hooks'
import { useRouter,useSearchParams } from "next/navigation";
import axios from 'axios'
import Cookies from 'js-cookie';

function page() {
    const hideOptionNames = useAppSelector((state) => state.hideOption.hideOptionNames);

    const router = useRouter();
    const searchParams = useSearchParams();
    
  return (
    <>
      <div className='md:flex bg-[var(--bg-primary)]'>
        <div className='left-0'>
          <Sidebar />
        </div>

        {/* Right Section: Updated background to var(--bg-secondary) and text color */}
        <div className={`min-h-screen sm:place-content-center justify-center sm:place-items-center w-[100%] lg:flex lg:flex-col gap-8 bg-[var(--bg-primary)] text-[var(--text-primary)] sm:pt-0 pt-7 transition-colors duration-300 ${hideOptionNames ? "" : "sm:pl-[86px] 2xl:mx-auto"}`}>
          <div className='lg:mx-4 md:mx-4 sm:mx-4 mx-0 sm:w-full 2xl:w-[60%]'>
            <Post />
          </div>
        </div>
      </div>
    </>
  )
}

export default page
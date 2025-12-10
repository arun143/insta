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

      <div className='md:flex'>
        <div className='left-0'>
          <Sidebar />
        </div>

        {/* Right Section with Full Height & Background Color */}
        <div className={`min-h-screen w-full sm:place-items-center  lg:flex lg:flex-col gap-8 bg-[#F6F9FB] pt-12 sm:pt-0 ${hideOptionNames ? "" : "sm:pl-[300px]"}`}>
          <div className='lg:mx-4 md:mx-4 sm:mx-4 mx-0 overflow-hidden'>
            {/* <Post /> */}
            <Profile />
          </div>
        </div>
      </div>
    </>
  )
}

export default page

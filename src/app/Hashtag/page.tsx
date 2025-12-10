"use client"
import React,{useEffect} from 'react'
import Sidebar from '../components/Sidebar'
import Hashtag from './Hashtag'
import Logo from '../../../public/assets/logo.png'
import snapta from '../../../public/assets/snapta.png'
import Image from 'next/image'
import { useAppSelector } from '../hooks/hooks'
import { useRouter,useSearchParams } from 'next/navigation'
import axios from 'axios'
import Cookies from 'js-cookie'

function page() {
  const hideOptionNames = useAppSelector((state) => state.hideOption.hideOptionNames)
  const router = useRouter();
      const searchParams = useSearchParams();
    
  
  return (
    <>

      <div className='md:flex'>
        <div className='left-0'>
          <Sidebar />
        </div>

        {/* Right Section with Full Height & Background Color */}
        <div className={`min-h-screen sm:place-items-center lg:place-items-center xl:place-items-center w-[100%] lg:flex lg:flex-col gap-8 bg-[#F6F9FB] ${hideOptionNames ? "" : "xl:pl-[300px]"}`}>
          <div className='lg:mx-4 md:mx-4 sm:mx-4 mx-0 md:pl-[90px] lg:pl-[0px]'>
            <Hashtag />
          </div>
        </div>
      </div>
    </>
  )
}

export default page

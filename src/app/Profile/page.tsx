"use client"
import React from 'react'
import Sidebar from '../components/Sidebar'
import Profile from './profile'
import Edit_Profile from './Edit_Profile' // Import your Edit Profile component
import { useAppSelector } from '../hooks/hooks'
import { useRouter, useSearchParams } from 'next/navigation'

function Page() {
  const hideOptionNames = useAppSelector((state) => state.hideOption.hideOptionNames)
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Check if the URL is /Profile?edit=true
  const isEditing = searchParams.get('edit') === 'true';

  return (
    <>
      <div className='flex bg-[var(--bg-primary)] min-h-screen overflow-x-hidden'>
        <div className='shrink-0'>
          <Sidebar />
        </div>

        <div
          className={`flex-1 flex flex-col items-center w-full bg-[var(--bg-primary)] transition-all duration-300 ${
            hideOptionNames ?  "" : ""
          }`}
        >
          <div className="w-full max-w-[1200px] px-0 md:px-4 flex flex-col items-center">
            
            <div className="w-full">
              {/* SWAP LOGIC HERE */}
              {isEditing ? (
                <Edit_Profile onClose={() => router.push('/Profile')} />
              ) : (
                <Profile />
              )}
            </div>
            
          </div>
        </div>
      </div>
    </>
  )
}

export default Page;
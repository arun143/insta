"use client" 
import React from 'react'
import Cookies from 'js-cookie'
import { useRouter } from 'next/navigation'



function Logout({onClose}) {

  const router = useRouter()

  const handleLogout = () => {
    Cookies.remove("Snapta_auth_token")
    Cookies.remove("USERID")
    router.push('/SignIn')
  }
  return (
    <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black bg-opacity-50">
        <div className="bg-white py-6 rounded-xl shadow-lg sm:w-96 w-80 text-center">
            <div className="place-items-center mb-4">
                <p className=" font-semibold text-base text-center font-gilroy_semibold text-[#000000]">Logout</p>
                <img src="/assets/AddPost_BottomVector.png" className="w-20 " />
            </div>
            <p className='text-[#606060] font-gilroy_md text-center max-w-xs mx-auto'>Are you sure you want to Logout</p>
            <p className='text-center text-[#606060] '>your Account?</p>
             <div className="flex gap-6 mt-10 justify-center">
                <button className="px-10 py-2 rounded-xl text-[#3A3333] font-gilroy_regular border border-custom " style={{border:"linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)"}}
                 onClick={onClose}> Cancel
                </button>
                <button className="px-12 py-2 text-[#FFFFFF] font-gilroy_regular font-medium text-base rounded-xl bg-gradient-custom" 
                // style={{background: "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)"}}
                onClick={handleLogout}>
                  Logout
                </button>
            </div>
        </div>
    </div>
  )
}

export default Logout

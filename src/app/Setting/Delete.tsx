"use client"
import React from 'react'
import Cookies from 'js-cookie'
import { useDeleteAccountQuery } from '../store/api/DeleteAccount'
import TextTranslate from '../utils/TextTranslate'

function Delete({onClose}) {
    const token = Cookies.get("Snapta_auth_token")
    const {data} = useDeleteAccountQuery({token:token || ""})

    const handleDeleteAccount = () => {
        useDeleteAccountQuery({token: token || ""})
    }

  return (
    <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black bg-opacity-50">
                    <div className="bg-white py-6 rounded-xl shadow-lg w-96 text-center">
                        <div className="items-center place-items-center justify-center mb-4">
                            <p className=" font-semibold text-base text-center font-gilroy_semibold text-[#000000]"><TextTranslate text='Delete Account'/></p>
                            <img src="/assets/AddPost_BottomVector.png" className="w-20 " />
                        </div>
                        <p className='text-[#606060] font-gilroy_md text-center max-w-xs mx-auto'><TextTranslate text='Are you sure you want to Delete your Account'/></p> ?
                        {/* <p className='text-center text-[#606060] '>your Account</p> */}
                        <div className="flex gap-6 mt-10 justify-center">
                            <button 
                                className="px-10 py-2 rounded-xl text-[#3A3333] font-gilroy_regular border border-[#452B7A] "
                                style={{border:"linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)"}}
                              onClick={onClose}
                            >
                                <TextTranslate text='Cancel'/>
                            </button>
                            <button 
                                className="px-12 py-2 text-[#FFFFFF] font-gilroy_regular font-medium text-base rounded-xl"
                                style={{background: "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)"}}
                                onClick={handleDeleteAccount}>
                                <TextTranslate text='Delete'/>
                            </button>
                        </div>
                    </div>
                </div>
  )
}

export default Delete

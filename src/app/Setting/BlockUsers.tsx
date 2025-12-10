"use client"
import React,{useEffect} from 'react'
import {useGetBlockedUserListQuery} from '../store/api/BlockedUserList'
import Cookies from 'js-cookie'
import toast from 'react-hot-toast'
import useApiPost from '../hooks/postData'
import Image from 'next/image'
import NoPostGif from '../../../public/assets/NoPost.png'
import TextTranslate from '../utils/TextTranslate'

function BlockContacts({onClose}) {
    const token = Cookies.get("Snapta_auth_token")
    const {data,loading,error,postData} = useApiPost()
   const {data:BlockUserList,error:blockError,refetch} = useGetBlockedUserListQuery({token: token || ""})
   console.log("Blocked User 1111",BlockUserList?.user_blocklist)
   const BlockedUsers = BlockUserList?.user_blocklist

   useEffect (() => {
    refetch()})

   const handleUnblockUser = async(userId:string) => {
    try{
      const response = await postData("/profile_blocked",{block_user_id:userId})
      toast.success(response?.message)
  } catch(error:any) {}
    refetch()
  }
  console.log("Block 222222",BlockedUsers)

  return (
    <div className=''>
      <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black bg-opacity-50">
      <div className="relative bg-white py-6 rounded-xl shadow-lg sm:w-[450] w-[350px] text-center">
        <button className="absolute text-sm top-2 right-2 text-[#1B191F]  rounded-full px-3 py-1" onClick={onClose}>
          ✕
        </button>
        <div className="place-items-center mb-4">
          <p className="font-semibold text-base text-center font-gilroy_semibold text-[#000000]"><TextTranslate text='Block Contacts'/></p>
          {/* <img src="/assets/AddPost_BottomVector.png" className="w-20" /> */}
          <img src="/assets/AddPost_BottomVector.png" className='w-20' />
        </div>

        {/* Search field */}
      {BlockedUsers?.length > 0 ? (<><div className="flex flex-col mt-4 px-9">
          <div className="relative">
            <div className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 flex items-center">
              <img src="/assets/follower_search.png" alt="Search" className="w-5 h-5" />
            </div>
            <input
              type="text"
              className="border border-gray-500 bg-[#000000] bg-opacity-[4%] border-opacity-[2%] rounded-2xl w-full py-2 my-1 pl-12 placeholder:text-sm placeholder:text-[#A4A4A4]  focus:outline-none focus:ring-1 focus:ring-gray-600"
              placeholder="Search Here"
            />
          </div>
        </div>
        {BlockedUsers?.map((users) => (
          <div className="flex justify-between items-center py-2 px-9 mt-4">
          <div className="flex gap-3">
            <img
              src={users?.profile_pic}
              alt="Profile Image"
              className="profileimageborderocolor h-12 w-12 object-cover rounded-full"
              width={128}
              height={128}
            />
            <div className="">
              <h2 className="font-gilroy_semibold text-[#000000] text-base font-semibold">{users?.first_name}</h2>
              <div className="flex gap-2">
                <p className="text-[#747474] font-gilroy_md text-sm">{users?.username}</p>
              </div>
            </div>
          </div>

          <button
            className={`rounded-2xl font-gilroy_md text-xs hover:opacity-90 h-fit px-7 py-1.5
              ${ "text-[#000000] bg-transparent border border-[#452B7A]"}`}
              onClick= {() => handleUnblockUser(users?.user_id)}>
            <TextTranslate text='Unblock'/>
          </button>
        </div> ))}</>) : 
        (<div className="flex flex-col justify-center items-center py-28">
          <Image src={NoPostGif} alt="No posts available" className="w-20 h-20" />
          {/* <h2 className='text-[#000000] font-semibold'>No Block Contact</h2> */}
          <span className="text-[#000000] opacity-50 font-gilroy_md"><TextTranslate text='No Blocked Contact'/></span>
        </div>) }
      </div>
    </div>
    </div>
  )
}

export default BlockContacts

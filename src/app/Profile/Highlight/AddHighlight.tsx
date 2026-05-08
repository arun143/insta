"use client"
import React,{useState} from "react"
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import Image from 'next/image'
import { showSuccessToast } from "@/app/components/Toast/SuccessToast";
import { showErrorToast } from "@/app/components/Toast/ErrorToast";

function AddHighlight({onClose}) 
{
    const token = Cookies.get("Snapta_auth_token")
    const [openStories,setOpenStories] = useState(false)
    const [selectCover,setSelectCover] = useState(false)
    const [formData,setFormData] = useState({
       story_id:"",
       title:"",
       cover_pic:""
      })

    const [title,setTitle] = useState("");

    const handleAddHighlight= async(storyId:string) => {
        const formDataToSend = new FormData();
        formDataToSend.append("story_id",storyId),
        formDataToSend.append("title",title)
        try {
            let response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/add_story_hightlight`, {
              method: "POST",
              body: formDataToSend,
              headers: {
                Authorization: `Bearer ${token}`,
              },
            });
        
            const responseData = await response.json();
            showSuccessToast(responseData?.message);
            onClose();
          } catch(error){
            showErrorToast(response?.message?.error)
          }
    }

    const AllImages = [
        { src: '/assets/P2.png', name: "India" },
        { src: '/assets/P3.png', name: "Family" },
        { src: '/assets/P4.png', name: "Family" },
        { src: '/assets/P5.png', name: "Friends" },
        { src: '/assets/P6.png', name: "Canada" },
        { src: '/assets/P7.png', name: "India" },
    ];
    
    return(
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-[49%] backdrop-blur-sm z-50">
            <div className="bg-white sm:p-8 p-2 rounded-[10px] shadow-xl sm:w-[450px] w-[350px] relative">
    <button onClick={onClose} className="absolute top-2 right-2 text-[#000000] rounded-full p-2 hover:text-gray-800 transition">
      ✕
    </button>
    <div className="items-center place-items-center justify-center">
        <p className=" font-semibold text-base text-center font-gilroy_semibold  text-[#000000]">New highlight</p>
        <img src="/assets/AddPost_BottomVector.png" className="w-24 flex items-center justify-center" />
    </div>

    {/* Highlight details */}
    <div className="flex flex-col py-4">
    <h3 className="font-gilroy_semibold text-[#000000] text-base font-semibold">Highlight Title</h3>
    <input type="text" className="border border-[#452B7A] border-opacity-10 rounded-md py-3 my-2 pl-2 focus:outline-none focus:ring-1 focus:ring-[#452B7A]" placeholder="Enter Highlight Name"  />

        {/* Next button */}
        <div className="flex justify-center pt-6">
        <button className="rounded-[10px] text-[#FFFFFF] text-sm font-gilroy_md hover:opacity-90 w-[50%] py-3 items-center flex justify-center "
          style={{ background: "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)" }} type="submit" onClick={() => setOpenStories(true)}>
            Next
          </button>
        </div>
    </div>

    {/* Show all the stories */}
    {openStories && (
        <div className="fixed inset-0 flex items-center justify-center bg-[#000000] bg-opacity-[49%] backdrop-blur-sm z-50">
            <div className="bg-white sm:p-8 p-2 rounded-[10px] shadow-xl sm:w-[450px] w-[350px] relative">
                <button onClick={onClose} className="absolute top-2 right-2 text-[#000000] rounded-full p-2 hover:text-gray-800 transition">
                     ✕
                </button>
                
                <div className="items-center place-items-center justify-center">
                    <p className=" font-semibold text-base text-center font-gilroy_semibold  text-[#000000]">Stories</p>
                    <img src="/assets/AddPost_BottomVector.png" className="w-20 flex items-center justify-center" />
                </div>

                {/* All stories */}
                <button className="grid grid-cols-3 items-center justify-center gap-2 w-50 h-30">
                    {AllImages.map((i) => (
                        <img src={i.src} className="rounded-xl w-50 h-30 2xl:object-contain object-cover" alt="stories"/>
                    ))}
                </button>

                {/* Next button */}
                <div className="flex justify-center pt-6">
                    <button className="rounded-[10px] text-[#FFFFFF] text-sm font-gilroy_md hover:opacity-90 w-[50%] py-3 items-center flex justify-center "
                     style={{ background: "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)" }} type="submit" onClick={() => setSelectCover(true)}>
                         Next
                    </button>
                </div>
            </div>
        </div>
    )}

    {selectCover && (
        <div className="fixed inset-0 flex items-center justify-center bg-[#000000] bg-opacity-[49%] backdrop-blur-sm z-50">
        <div className="bg-white sm:p-8 p-2 rounded-[10px] shadow-xl sm:w-[450px] w-[350px] relative">
            <button onClick={onClose} className="absolute top-2 right-2 text-[#000000] rounded-full p-2 hover:text-gray-800 transition">
                 ✕
            </button>
            
            <div className="items-center place-items-center justify-center">
                <p className=" font-semibold text-base text-center font-gilroy_semibold  text-[#000000]">Select Cover</p>
                <img src="/assets/AddPost_BottomVector.png" className="w-20 flex items-center justify-center" />
            </div>

            {/* Selected Cover Image */}
            <div className="rounded-xl bg-[#FFFFFF] bg-opacity-30 ">
                <Image src="/assets/P5.png" className="w-full h-full object-cover rounded-full" alt="story" width={30} height={30}/>
            </div>

            {/* All Stories */}
            <button className="grid grid-cols-3 gap-2">
                {AllImages.map((i) => (
                    <img src={i.src} className="rounded-xl w-50 h-30 object-cover" alt="Story"/>
                ))}
                {/* Selected */}
            </button>
        </div>
        </div>
    )}
    </div>
    </div>
    )
}

export default AddHighlight;
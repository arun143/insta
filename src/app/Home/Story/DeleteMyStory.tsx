"use client"
import React from "react"
import { ClipLoader } from "react-spinners";
import { useAppDispatch,useAppSelector } from "@/app/hooks/hooks";
import { hideModal, showModal } from "@/app/store/Slice/modalSlice";
import useApiPost from "@/app/hooks/postData";
import toast from "react-hot-toast";
import { useGetAllStoryQuery } from "@/app/store/api/GetStoryByUser";
import Cookies from 'js-cookie'
import { setCurrentStory } from "@/app/store/Slice/currentStorySlice";
import TextTranslate from "@/app/utils/TextTranslate";

function DeleteMyStory() 
{

    const isDeleteStoryOpen = useAppSelector((state) => state.modals.DeleteMyStory)
    const isDeleteStoryConfirmation = useAppSelector((state) => state.modals.DeleteMyStoryConfirmation)

    const dispatch = useAppDispatch()
    function closeDeleteStory(){dispatch(hideModal("DeleteMyStory"))}
    function closeDeleteConfirmation(){
        dispatch(hideModal("DeleteMyStoryConfirmation"));
        dispatch(hideModal("DeleteMyStory"))}

    function openDeleteConfirmation(){dispatch(showModal("DeleteMyStoryConfirmation"))}
    function closeViewMyStory() {
        dispatch(hideModal("ViewStory"))
    }

    // refetch storyData
    const token = Cookies.get("Snapta_auth_token")
    const { data: UsersStoryData,refetch,isLoading } = useGetAllStoryQuery({ token: token || "" });

    // To Delete story
    const {data,loading,postData} = useApiPost();
    const currentStory = useAppSelector((state) => state.currentStory)
    const storyId = Cookies.get("StoryId")
    const handleDeleteStory = async() => {
    try{
        const response = await postData("/my_story_delete",{story_id:storyId})
        toast.success(response?.message)
    } catch(error:any) {
        toast.error(data?.error)
    } finally{
        Cookies.remove("StoryId")
    }
    closeDeleteConfirmation();
    closeDeleteStory();
    closeViewMyStory();
    refetch() 
  }
  console.log("Current Story @#12",currentStory)

    return(
    <>
       {isDeleteStoryOpen && 
               <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black bg-opacity-50 z-50">
                  <div className="bg-white py-6 rounded-xl shadow-lg w-80 text-center flex flex-col">
                  <button className="font-gilroy_md text-base text-red-600 border-b border-[#E3E3E3] pb-4" onClick={openDeleteConfirmation}><TextTranslate text="Delete"/></button>
                  {/* <button className="font-gilroy_md text-base text-[#000000] pt-4 border-b pb-4" onClick={() => handleAddToHighlight(currentStory?.story_id)}>Add To Highlight</button> */}
                  <button className="text-[#000000] font-gilroy_md text-base pt-4" onClick={closeDeleteStory}><TextTranslate text="Cancel"/></button>
                  </div>
              </div>}
      
            {/* Delete Confirmation */}
            {isDeleteStoryConfirmation && 
              <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black bg-opacity-50 z-50">
              <div className="bg-white py-6 rounded-xl shadow-lg w-96 text-center">
                  <div className="items-center place-items-center justify-center mb-4">
                      <p className=" font-semibold text-base text-center font-gilroy_semibold text-[#000000]"><TextTranslate text="Delete Story"/></p>
                      <img src="/assets/AddPost_BottomVector.png" className="w-20 " />
                  </div>
                  <p className='text-[#606060] font-gilroy_md text-center max-w-xs mx-auto'><TextTranslate text="Are you sure you want to delete your story"/> ?</p>
                  <div className="flex gap-6 mt-10 justify-center">
                      <button 
                          className="w-[140] py-2 rounded-xl text-[#3A3333] font-gilroy_regular border border-[#452B7A] "
                          style={{border:"linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)"}}
                          onClick={closeDeleteConfirmation}>
                            <TextTranslate text="Cancel"/>
                          
                      </button>
                      <button 
                          className="w-[140] py-2 text-[#FFFFFF] font-gilroy_regular font-medium text-base rounded-xl"
                          style={{background: "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)"}}
                          onClick={() => handleDeleteStory()}>
                          {loading ? 
                            (<>
                             <ClipLoader color="#FFFFFF"
                             aria-label="Loading Spinner"
                             loading={loading}
                             size={10}
                             />
                            </>) : 
                            
                            (<> <TextTranslate text="Delete"/>
                            </>)}
                      </button>
                  </div>
              </div>
          </div>
            }
    </>)
}

export default DeleteMyStory;
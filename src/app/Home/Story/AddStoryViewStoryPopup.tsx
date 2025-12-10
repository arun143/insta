"use client"
import React from "react"
import AddStory from "./AddMyStory";
import ViewMyStory from './ViewMyStory';
import { useAppDispatch } from "@/app/hooks/hooks";
import { useAppSelector } from "@/app/hooks/hooks";
import { hideModal, showModal } from "@/app/store/Slice/modalSlice";
import TextTranslate from "@/app/utils/TextTranslate";

function AddStoryViewStoryPopup() 
{
    const dispatch = useAppDispatch();
    function onClose(){dispatch(hideModal("Story"))}

    function OpenAddStory() {
        dispatch(showModal("AddStory"))
        dispatch(hideModal("Story"))
    }

    function OpenViewStory(){
        dispatch(showModal("ViewStory"))
        dispatch(hideModal("Story"))
    }

    const isAddStoryModalVisible = useAppSelector((state) => state.modals.AddStory)
    const isViewStoryModalVisible = useAppSelector((state) => state.modals.ViewStory)

    return(<>
     <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black bg-opacity-50 z-50">
            <div className="bg-white py-4 rounded-xl shadow-lg w-80 text-center flex flex-col">
            <button className="font-gilroy_md text-base text-[#000000] border-b border-[#E3E3E3] pb-3" onClick={OpenAddStory}><TextTranslate text="Add Story"/></button>
            <button className="font-gilroy_md text-base text-[#000000] border-b border-[#E3E3E3] py-3" onClick={OpenViewStory}><TextTranslate text="View Story"/></button>
            <button className="text-red-500 font-gilroy_md text-base pt-3" onClick={onClose}><TextTranslate text="Cancel"/></button>
            </div>
        </div>

        {isAddStoryModalVisible && <AddStory />}
        {isViewStoryModalVisible && <ViewMyStory />}
    </>)
}

export default AddStoryViewStoryPopup;                 
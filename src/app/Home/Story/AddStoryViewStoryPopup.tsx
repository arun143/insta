"use client";
import React from "react";
import AddStory from "./AddMyStory";
import ViewMyStory from './ViewMyStory';
import { useAppDispatch, useAppSelector } from "@/app/hooks/hooks";
import { hideModal, showModal } from "@/app/store/Slice/modalSlice";
import TextTranslate from "@/app/utils/TextTranslate";

function AddStoryViewStoryPopup() {
    const dispatch = useAppDispatch();
    
    const isAddStoryModalVisible = useAppSelector((state) => state.modals.AddStory);
    const isViewStoryModalVisible = useAppSelector((state) => state.modals.ViewStory);

    function onClose() {
        dispatch(hideModal("Story"));
    }

    function OpenAddStory() {
        dispatch(showModal("AddStory"));
        dispatch(hideModal("Story"));
    }

    function OpenViewStory() {
        dispatch(showModal("ViewStory"));
        dispatch(hideModal("Story"));
    }

    return (
        <>
            <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-[200] p-4">
                {/* Container: Matches the width and color theme of your reference components */}
                <div className="bg-[var(--modal-color)] rounded-3xl shadow-2xl w-full max-w-[320px] md:max-w-[400px] overflow-hidden animate-in fade-in zoom-in duration-200">
                    
                    <div className="flex flex-col w-full">
                        {/* Add Story Button */}
                        <button 
                            className="w-full font-gilroy_semibold text-[16px] text-[var(--text-primary)] border-b border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_07%)] py-4 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] transition-colors" 
                            onClick={OpenAddStory}
                        >
                            <TextTranslate text="Add Story" />
                        </button>

                        {/* View Story Button */}
                        <button 
                            className="w-full font-gilroy_semibold text-[16px] text-[var(--text-primary)] border-b border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_07%)] py-4 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] transition-colors" 
                            onClick={OpenViewStory}
                        >
                            <TextTranslate text="View Story" />
                        </button>

                        {/* Cancel Button */}
                        <button 
                            className="w-full text-[#FF2525] font-gilroy_bold text-[16px] py-4 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] transition-colors" 
                            onClick={onClose}
                        >
                            <TextTranslate text="Cancel" />
                        </button>
                    </div>
                </div>
            </div>

            {isAddStoryModalVisible && <AddStory />}
            {isViewStoryModalVisible && <ViewMyStory />}
        </>
    );
}

export default AddStoryViewStoryPopup;
"use client";
import React from "react";
import { ClipLoader } from "react-spinners";
import { useAppDispatch, useAppSelector } from "@/app/hooks/hooks";
import { hideModal, showModal } from "@/app/store/Slice/modalSlice";
import useApiPost from "@/app/hooks/postData";
import toast from "react-hot-toast";
import { useGetAllStoryQuery } from "@/app/store/api/GetStoryByUser";
import Cookies from 'js-cookie';
import TextTranslate from "@/app/utils/TextTranslate";

function DeleteMyStory() {
    const isDeleteStoryOpen = useAppSelector((state) => state.modals.DeleteMyStory);
    const isDeleteStoryConfirmation = useAppSelector((state) => state.modals.DeleteMyStoryConfirmation);
    const dispatch = useAppDispatch();

    const closeDeleteStory = () => dispatch(hideModal("DeleteMyStory"));
    
    const closeDeleteConfirmation = () => {
        dispatch(hideModal("DeleteMyStoryConfirmation"));
        dispatch(hideModal("DeleteMyStory"));
    };

    const openDeleteConfirmation = () => dispatch(showModal("DeleteMyStoryConfirmation"));

    const closeViewMyStory = () => {
        dispatch(hideModal("ViewStory"));
    };

    const token = Cookies.get("Snapta_auth_token");
    const { refetch } = useGetAllStoryQuery({ token: token || "" });
    
    const { loading, postData } = useApiPost();
    const storyId = Cookies.get("StoryId");

    const handleDeleteStory = async () => {
        try {
            const response = await postData("/my_story_delete", { story_id: storyId });
            toast.success(response?.message || "Story deleted successfully");
        } catch (error: any) {
            toast.error("Failed to delete story");
        } finally {
            Cookies.remove("StoryId");
        }
        closeDeleteConfirmation();
        closeDeleteStory();
        closeViewMyStory();
        refetch();
    };

    return (
        <>
            {/* Options Modal (The 3-dots Menu) */}
            {isDeleteStoryOpen && !isDeleteStoryConfirmation && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-[200] p-4">
                    <div className="bg-[var(--modal-color)] rounded-3xl shadow-2xl w-full max-w-[320px] md:max-w-[400px] overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="flex flex-col w-full">
                            <button 
                                className="w-full font-gilroy_semibold text-[16px] text-red-500 border-b border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_07%)] py-4 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] transition-colors" 
                                onClick={openDeleteConfirmation}
                            >
                                <TextTranslate text="Delete" />
                            </button>
                            <button 
                                className="w-full font-gilroy_semibold text-[16px] text-[var(--text-primary)] py-4 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] transition-colors" 
                                onClick={closeDeleteStory}
                            >
                                <TextTranslate text="Cancel" />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {isDeleteStoryConfirmation && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-[210] p-4">
                    <div className="bg-[var(--modal-color)] p-8 rounded-3xl shadow-2xl w-full max-w-[320px] md:max-w-[400px] text-center border border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_07%)] animate-in fade-in zoom-in duration-200">
                        <div className="flex flex-col items-center justify-center mb-4">
                            <p className="font-gilroy_semibold text-[18px] text-[var(--text-primary)] mb-1">
                                <TextTranslate text="Delete Story" />
                            </p>
                            {/* <div className="h-1 w-12 rounded-full bg-gradient-to-r from-[#6C47B7] to-[#341F60]"></div> */}
                        </div>
                        
                        <p className='text-[var(--text-secondary)] font-gilroy_md text-[14px] leading-relaxed px-2'>
                            <TextTranslate text="Are you sure you want to delete your story" />?
                        </p>
                        
                        <div className="flex gap-4 mt-8 justify-center">
                            <button
                                className="flex-1 py-3 rounded-xl text-[var(--text-primary)] font-gilroy_md border border-[var(--border-color)] hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] transition-colors"
                                onClick={closeDeleteConfirmation}
                            >
                                <TextTranslate text="Cancel" />
                            </button>

                            <button
                                className="flex-1 py-3 text-white font-gilroy_semibold text-[16px] rounded-xl shadow-lg transition-opacity active:opacity-90 flex items-center justify-center"
                                style={{ background: "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)" }}
                                onClick={handleDeleteStory}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ClipLoader color="#FFFFFF" loading={loading} size={18} />
                                ) : (
                                    <TextTranslate text="Delete" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default DeleteMyStory;
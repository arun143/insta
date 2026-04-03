"use client";
import React from "react";
import { ClipLoader } from "react-spinners";
import { useAppDispatch, useAppSelector } from "@/app/hooks/hooks";
import { hideModal, showModal } from "@/app/store/Slice/modalSlice";
import useApiPost from "@/app/hooks/postData";
import { useGetAllStoryQuery } from "@/app/store/api/GetStoryByUser";
import Cookies from 'js-cookie';
import TextTranslate from "@/app/utils/TextTranslate";
import { showSuccessToast } from "@/app/components/Toast/SuccessToast";
import { showErrorToast } from "@/app/components/Toast/ErrorToast";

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
            showSuccessToast(response?.message || "Story deleted successfully", "Your story has been removed.");
        } catch (error: any) {
            showErrorToast("Failed to delete story", "Something went wrong.");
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
            {/* Options Modal (The 3-dots Menu Style) */}
            {isDeleteStoryOpen && !isDeleteStoryConfirmation && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-[200] p-4">
                    <div className="bg-[var(--modal-color)] py-2 rounded-2xl shadow-xl w-full max-w-[420px] md:max-w-[500px] overflow-hidden animate-in fade-in zoom-in duration-200 border border-[var(--border-color)]">
                        <div className="flex flex-col w-full">
                            <button 
                                className="w-full font-gilroy_semibold text-[16px] text-red-500 border-b border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_07%)] py-4 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] transition-colors" 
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

            {/* Delete Confirmation Modal (Matched to Reference Styling) */}
            {isDeleteStoryConfirmation && (
                <div className="fixed inset-0 z-[210] flex items-center justify-center backdrop-blur-sm bg-black/50 p-4">
                    <div className="bg-[var(--modal-color)] py-4 rounded-2xl shadow-xl w-full max-w-[420px] md:max-w-[550px] text-center border border-[var(--border-color)] animate-in fade-in zoom-in duration-200">
                        
                        <p className="text-lg text-[var(--text-primary)] font-semibold -mb-1">
                            <TextTranslate text="Delete Confirmation" />
                        </p>

                        <p className="text-[var(--text-secondary)] p-3 pb-4 border-b border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_07%)]">
                            <TextTranslate text="Are you sure you want to delete your story" />?
                        </p>
                        
                        <div className="flex gap-4 p-3 justify-center -mb-3 mt-1">
                            <button
                                className="px-12 py-2 border rounded-xl border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] font-medium text-[var(--text-primary)] hover:opacity-80"
                                onClick={closeDeleteConfirmation}
                            >
                                <TextTranslate text="Cancel" />
                            </button>

                            <button
                                className="px-12 py-2 text-white font-medium rounded-xl bg-gradient-custom hover:opacity-90 min-w-[100px] flex items-center justify-center"
                                onClick={handleDeleteStory}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ClipLoader color="#FFFFFF" size={15} loading={loading} />
                                ) : (
                                    <TextTranslate text="Confirm" />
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
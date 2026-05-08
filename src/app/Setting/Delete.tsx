"use client";
import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { useDeleteAccountQuery } from '../store/api/DeleteAccount';
import TextTranslate from '../utils/TextTranslate';
import { ClipLoader } from 'react-spinners';
import { showSuccessToast } from '../components/Toast/SuccessToast';
import { showErrorToast } from '../components/Toast/ErrorToast';
import { useRouter } from 'next/navigation';

function Delete({ onClose }: { onClose?: () => void }) {
    const [isVisible, setIsVisible] = useState(true);
    const [shouldDelete, setShouldDelete] = useState(false);
    const token = Cookies.get("Snapta_auth_token");
    const router = useRouter();

    // Use Query - it will only run when shouldDelete becomes true
    const { data, error, isLoading } = useDeleteAccountQuery(
        { token: token || "" },
        { skip: !shouldDelete } // Skip until user confirms delete
    );

    const handleDeleteAccount = () => {
        if (!token) {
            showErrorToast("Authentication error", "Please login again.");
            return;
        }
        // Trigger the query by setting shouldDelete to true
        setShouldDelete(true);
    };

    // Handle response when data arrives
    useEffect(() => {
        if (data) {
            // Check if the response indicates success
            if (data?.response_code === "1" || data?.success === true) {
                // Success case - account deleted
                Cookies.remove("Snapta_auth_token");
                Cookies.remove("USERID");
                Cookies.remove("user_data");
                localStorage.clear();
                
                showSuccessToast(
                    data?.message || "Account deleted successfully", 
                    "Your account and data have been permanently removed."
                );
                
                setIsVisible(false);
                if (onClose) onClose();
                
                router.push("/SignIn");
            } else {
                // Error case from backend - account not deleted
                showErrorToast(
                    data?.message || "Failed to delete account", 
                   "In Demo profile, you cannot delete account."
                );
                // Reset delete trigger so user can try again if needed
                setShouldDelete(false);
            }
        }
    }, [data, router, onClose]);

    // Handle error
    useEffect(() => {
        if (error) {
            console.error("Delete account error:", error);
            
            // Check if it's a 403 error or demo account restriction
            if ((error as any)?.status === 403 || 
                (error as any)?.originalStatus === 403 ||
                (error as any)?.data?.message?.includes("Demo") ||
                (error as any)?.data?.message?.includes("demo")) {
                // Show Error Toast for Demo Account restriction
                showErrorToast(
                    "Action Restricted", 
                    "In Demo account, you cannot delete the account."
                );
                // Close modal but DO NOT redirect to SignIn
                setIsVisible(false);
                if (onClose) onClose();
            } else {
                // General error toast
                showErrorToast(
                    (error as any)?.data?.message || "Failed to delete account", 
                    "Please try again later or contact support."
                );
            }
            // Reset delete trigger so user can try again if needed
            setShouldDelete(false);
        }
    }, [error, onClose]);

    useEffect(() => {
        const handleClose = () => setIsVisible(false);
        window.addEventListener("closeDeleteModal", handleClose);

        return () => {
            window.removeEventListener("closeDeleteModal", handleClose);
        };
    }, []);

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center backdrop-blur-sm bg-black/50">
            <div className="bg-[var(--modal-color)] py-2 rounded-2xl shadow-xl w-full max-w-[420px] md:max-w-[550px] mx-4 text-center border border-[var(--border-color)]">
                
                <p className="text-lg text-[var(--text-primary)] font-semibold mt-2">
                    <TextTranslate text='Delete Account'/>
                </p>

                <p className="text-[var(--text-secondary)] p-4 border-b border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_07%)]">
                    <TextTranslate text='Are you sure you want to Delete your Account'/>?
                </p>
                
                <div className="flex gap-4 p-3 justify-center -mb-1 mt-1">
                    <button 
                        className="px-12 py-2 border rounded-xl border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] font-medium text-[var(--text-primary)] hover:opacity-80"
                        onClick={() => {
                            setIsVisible(false);
                            if (onClose) onClose();
                        }}
                        disabled={isLoading}
                    >
                        <TextTranslate text='Cancel'/>
                    </button>

                    <button 
                        className="px-12 py-2 text-white font-medium rounded-xl bg-gradient-custom hover:opacity-90 min-w-[100px]"
                        onClick={handleDeleteAccount}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ClipLoader color="#FFFFFF" size={18} />
                        ) : (
                            <TextTranslate text='Delete'/>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Delete;
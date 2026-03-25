"use client";
import React, { useState ,useEffect} from 'react';
import Cookies from 'js-cookie';
import { useDeleteAccountQuery } from '../store/api/DeleteAccount';
import TextTranslate from '../utils/TextTranslate';

function Delete() {
    const [isVisible, setIsVisible] = useState(true);
    const token = Cookies.get("Snapta_auth_token");

    const { data } = useDeleteAccountQuery({ token: token || "" });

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
            <div className="bg-[var(--modal-color)] py-6 rounded-2xl shadow-xl sm:w-96 w-[85%] text-center border border-[var(--border-color)]">
                
                <p className="text-lg text-[var(--text-primary)]">
                    <TextTranslate text='Delete Account'/>
                </p>

                <p className='text-[var(--text-secondary)] mt-4 px-6'>
                    <TextTranslate text='Are you sure you want to Delete your Account'/>?
                </p>

                <div className="flex gap-4 px-6 mt-6">
                    <button 
                        className="flex-1 py-2.5 border rounded-xl border-[var(--border-color)] hover:opacity-80 dark:border-[color-mix(in_srgb,var(--border-color),white_05%)]"
                        onClick={() => {
                            window.dispatchEvent(new Event("closeDeleteModal"));
                        }}
                    >
                        <TextTranslate text='Cancel'/>
                    </button>

                    <button 
                        className="flex-1 py-2.5 text-white rounded-xl bg-gradient-custom hover:opacity-90"
                    >
                        <TextTranslate text='Delete'/>
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Delete;
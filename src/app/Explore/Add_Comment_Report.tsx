"use client"

import React, { useState, useRef, useEffect } from 'react'
import { X } from 'lucide-react'

function Report ({onClose}) 
{
    const [reportOptions, setReportOptions] = useState(false)
    const [reportConfirm, setReportConfirm] = useState(false)
    const [selectedReason, setSelectedReason] = useState("")

    const dialogRef = useRef(null);
    
    useEffect(() => {
        function handleClickOutside(event) {
            if (dialogRef.current && !dialogRef.current.contains(event.target)) {
                // setConfirmAction(null);
                // setUnfollow(null);
                // setReport(null);
                // setIsDialogOpen(false);
            }
        }
    
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);
    
    return(
        <>
            {/* Main Report Modal */}
            <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-[200] p-4">
                <div className="bg-[var(--modal-color)] rounded-3xl shadow-2xl w-full max-w-[420px] md:max-w-[550px] overflow-hidden pb-6 animate-in fade-in zoom-in duration-200">
                    <div className="relative flex items-center justify-center px-4 py-4 border-b border-[var(--border-color)]">
                        <button
                            onClick={() => onClose()}
                            className="absolute left-6 text-[var(--text-primary)]/80 hover:text-[var(--text-primary)]"
                        >
                            <X size={24} />
                        </button>
                        <h2 className="text-[var(--text-primary)] font-gilroy_semibold font-bold text-[17px]">
                            Report
                        </h2>
                    </div>
                    
                    <div className="flex flex-col p-4">
                        <button 
                            className="font-gilroy_semibold text-base text-[#FF0000] border-b border-[var(--border-color)] py-4 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] transition-all duration-200"
                            onClick={() => setReportOptions(true)}
                        >
                            Report
                        </button>
                        <button 
                            className="text-[var(--text-primary)] font-gilroy_semibold text-base py-4 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] transition-all duration-200"
                            onClick={() => onClose()}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>

            {/* Report Options Modal */}
            {reportOptions && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-[200] p-4">
                    <div ref={dialogRef} className="bg-[var(--modal-color)] rounded-3xl shadow-2xl w-full max-w-[420px] md:max-w-[550px] overflow-hidden pb-6 animate-in fade-in zoom-in duration-200">
                        {/* Header */}
                        <div className="relative flex items-center justify-center px-4 py-4 border-b border-[var(--border-color)]">
                            <button
                                onClick={() => setReportOptions(false)}
                                className="absolute left-6 text-[var(--text-primary)]/80 hover:text-[var(--text-primary)]"
                            >
                                <X size={24} />
                            </button>
                            <h2 className="text-[var(--text-primary)] font-gilroy_semibold font-bold text-[17px]">
                                Report Comment
                            </h2>
                        </div>

                        {/* Report Options List */}
                        <div className="max-h-[400px] overflow-y-auto theme-scrollbar">
                            <button
                                className={`w-full py-3 font-gilroy_semibold text-[var(--text-primary)] text-left px-6 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] flex items-center gap-3 border-b border-[var(--border-color)] transition-all duration-200`}
                                onClick={() => {
                                    setSelectedReason("Add comment report")
                                    setReportConfirm(true)
                                }}
                            >
                                <span className="w-5 h-5 rounded-full border border-[var(--border-color)] flex items-center justify-center">
                                    <span className="w-3 h-3 bg-[#341F60] rounded-full"></span>
                                </span>
                                <p>Add comment report</p>
                            </button>
                            
                            <button
                                className={`w-full py-3 font-gilroy_semibold text-[var(--text-primary)] text-left px-6 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] flex items-center gap-3 border-b border-[var(--border-color)] transition-all duration-200`}
                                onClick={() => {
                                    setSelectedReason("Spam")
                                    setReportConfirm(true)
                                }}
                            >
                                <span className="w-5 h-5 rounded-full border border-[var(--border-color)] flex items-center justify-center">
                                    <span className="w-3 h-3 bg-[#341F60] rounded-full"></span>
                                </span>
                                <p>Spam</p>
                            </button>
                            
                            <button
                                className={`w-full py-3 font-gilroy_semibold text-[var(--text-primary)] text-left px-6 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] flex items-center gap-3 border-b border-[var(--border-color)] transition-all duration-200`}
                                onClick={() => {
                                    setSelectedReason("Harassment")
                                    setReportConfirm(true)
                                }}
                            >
                                <span className="w-5 h-5 rounded-full border border-[var(--border-color)] flex items-center justify-center">
                                    <span className="w-3 h-3 bg-[#341F60] rounded-full"></span>
                                </span>
                                <p>Harassment</p>
                            </button>
                            
                            <button
                                className={`w-full py-3 font-gilroy_semibold text-[var(--text-primary)] text-left px-6 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] flex items-center gap-3 border-b border-[var(--border-color)] transition-all duration-200`}
                                onClick={() => {
                                    setSelectedReason("Hate speech")
                                    setReportConfirm(true)
                                }}
                            >
                                <span className="w-5 h-5 rounded-full border border-[var(--border-color)] flex items-center justify-center">
                                    <span className="w-3 h-3 bg-[#341F60] rounded-full"></span>
                                </span>
                                <p>Hate speech</p>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Report Confirm Modal */}
            {reportConfirm && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-[200] p-4">
                    <div ref={dialogRef} className="bg-[var(--modal-color)] rounded-3xl shadow-2xl w-full max-w-[420px] md:max-w-[550px] overflow-hidden pb-6 animate-in fade-in zoom-in duration-200">
                        {/* Header */}
                        <div className="relative flex items-center justify-center px-4 py-4 border-b border-[var(--border-color)]">
                            <button
                                onClick={() => setReportConfirm(false)}
                                className="absolute left-6 text-[var(--text-primary)]/80 hover:text-[var(--text-primary)]"
                            >
                                <X size={24} />
                            </button>
                            <h2 className="text-[var(--text-primary)] font-gilroy_semibold font-bold text-[17px]">
                                Report Comment
                            </h2>
                        </div>

                        {/* Content */}
                        <div className="px-6 py-6">
                            <p className='text-[var(--text-secondary)] font-gilroy_md text-center mb-6'>
                                Are you sure you want to report this comment as "{selectedReason}"?
                            </p>
                            
                            <div className="flex gap-4 justify-center mt-6">
                                <button 
                                    className="px-6 py-2.5 rounded-xl text-[var(--text-primary)] font-gilroy_regular border border-[#341F60] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] transition-all duration-200"
                                    onClick={() => setReportConfirm(false)}
                                >
                                    Cancel
                                </button>
                                <button 
                                    className="px-6 py-2.5 text-white font-gilroy_regular font-medium text-base rounded-xl bg-gradient-custom hover:opacity-90 transition-all duration-200 active:scale-95"
                                    onClick={() => {
                                        // Handle report submission here
                                        console.log("Report submitted for reason:", selectedReason);
                                        setReportConfirm(false);
                                        setReportOptions(false);
                                        onClose();
                                    }}
                                >
                                    Confirm
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
export default Report
"use client"

import React, { useState,useRef,useEffect } from 'react'
function Report ({onClose}) 
{
    const [reportOptions,setReportOptions] = useState(false)
    const [reportConfirm,setReportConfirm] = useState(false)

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
         <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black bg-opacity-50 z-50">
            <div className="bg-white py-6 rounded-xl shadow-lg w-80 text-center flex flex-col">
            <button className="font-gilroy_semibold text-base text-[#FF0000] border-b border-[#E3E3E3] pb-4" onClick={() => setReportOptions(true)}>Report</button>
            <button className="text-[#000000] font-gilroy_semibold text-base pt-4" onClick={() => onClose()}>Cancel</button>
            </div>
        </div>

        {reportOptions && (
            <div className="fixed inset-0 flex items-center justify-center bg-[#000000] bg-opacity-10 backdrop-blur-sm z-50">
            <div ref={dialogRef} className="bg-white rounded-[10px] shadow-xl sm:w-[450px] w-[350px] relative py-6">
              <button
                onClick={() => setReportOptions(false)}
                className="absolute top-2 right-2 text-[#000000] rounded-full p-2 hover:text-gray-800 transition"
              >
                ✕
              </button>
              <div className="flex flex-col items-center justify-center">
                <p className="font-semibold text-lg text-center font-gilroy_regular text-[#000000]">
                  Report Comment
                </p>
                <img src="/assets/AddPost_BottomVector.png" className="w-24" />
              </div>
              <div className="mt-5">
                {/* {Report_Text?.map((report,index) => ( */}
                <button
        className={`w-full py-3 font-gilroy_semibold text-[#3A3A3A] text-left px-12 focus:bg-gray-100 flex items-center gap-3 border-b border-[#EEEEEE]`}
        onClick={() => setReportConfirm(true)}
      >
        <span className="w-5 h-5 rounded-full border border-gray-400 flex items-center justify-center">
          <span className="w-3 h-3 bg-gray-800 rounded-full"></span>
        </span>
        <p>Add comment report</p>
      </button>

                {/* ))} */}
              </div>  
            </div>
          </div>
        )}

        {reportConfirm && (
            <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black bg-opacity-50">
            <div ref={dialogRef} className="bg-white py-6 rounded-xl shadow-lg w-96 text-center">
                <div className="items-center place-items-center justify-center mb-4">
                    <p className=" font-semibold text-base text-center font-gilroy_semibold text-[#000000]">Report Comment</p>
                    <img src="/assets/AddPost_BottomVector.png" className="w-20 " />
                </div>
                <p className='text-[#606060] font-gilroy_md text-center'>Are you sure you want to Report comment</p>
                <p className='text-center text-[#606060] '></p>
                <div className="flex gap-6 mt-10 justify-center">
                    <button 
                        className="px-10 py-2 rounded-xl text-[#3A3333] font-gilroy_regular border border-[#452B7A] "
                        style={{border:"linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)"}}
                        onClick={() => setReportConfirm(false)}>
                        Cancel
                    </button>
                    <button 
                        className="px-12 py-2 text-[#FFFFFF] font-gilroy_regular font-medium text-base rounded-xl"
                        style={{background: "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)"
                            
                        }}
                        // onClick={() => {
                        //     console.log(confirmAction === "block" ? "User blocked" : "User unfollowed");
                        //    handleBlockUser();
                        // }}
>
                        Confirm
                    </button>
                </div>
            </div>
        </div>
        )}
        </>
    )
}
export default Report

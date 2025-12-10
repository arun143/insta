"use client";
import React, { useState, useEffect, useRef } from "react";
import { showModal } from "@/app/store/Slice/modalSlice";
import useApiPost from "@/app/hooks/postData";
import Delete from "../../../../public/assets/DeletePost.png";
import Image from "next/image";
import { ClipLoader } from "react-spinners";
import TextTranslate from "@/app/utils/TextTranslate";

function DeletePost({
  postId,
  postType,
  onClose,
  onDelete
}: {
  postId: string;
  postType: string;
  onClose: () => void;
  onDelete:() => void;
}) {
  const [deleteConfirmation, setDeleteConfirmation] = useState(false);
  const { postData, loading } = useApiPost();
  const wrapperRef = useRef(null);
  const confirmRef = useRef(null);

  // Detect click outside to close Delete popup
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target) &&
        !confirmRef.current?.contains(event.target)
      ) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  });

  // API Call
  const handleDelete = async () => {
    try {
      if (postType === "reel") {
        await postData("/delete_reel", { reel_id: postId });
      } else {
        await postData("/delete_post", { post_id: postId });
      }

      // Close both popups after success
      setDeleteConfirmation(false);
      onDelete();
      onClose();
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  return (
    <>
      {/* Delete Button */}
      <div className="p-2">
        <div
          className="flex gap-2 cursor-pointer place-items-center"
          onClick={() => setDeleteConfirmation(true)}
        >
          <Image src={Delete} alt="report" className="w-6 h-6" />
          <p className="text-[#FF2525] font-gilroy_semibold text-base">
            Delete
          </p>
        </div>
      </div>

      {/* Confirmation for delete */}
      {deleteConfirmation && (
        <div className="fixed z-50 inset-0 flex items-center justify-center bg-black bg-opacity-50 ">
          <div className="bg-white py-6 rounded-xl shadow-lg w-96  text-center">
            <div className="items-center place-items-center justify-center mb-4">
              <p className=" font-semibold text-base text-center font-gilroy_semibold text-[#000000]">
                <TextTranslate text="Delete Confirmation"/>
              </p>
              <img src="/assets/AddPost_BottomVector.png" className="w-20 " />
            </div>
            <p className="text-center text-[#606060] max-w-xs mx-auto">
              <TextTranslate text="Are you sure you want to delete Post"/> ?
            </p>
            <div className="flex gap-6 mt-10 justify-center">
              <button
                className="w-[150px] py-2 rounded-xl text-[#3A3333] font-gilroy_regular border border-[#452B7A] "
                style={{
                  border:
                    "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)",
                }}
                onClick={() => setDeleteConfirmation(false)}
              >
                <TextTranslate text="Cancel"/>
              </button>
              <button
                className="w-[160px] py-2 text-[#FFFFFF] font-gilroy_regular font-medium text-base rounded-xl"
                style={{
                  background:
                    "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)",
                }}
                onClick={handleDelete}
              >
                {loading ? (
                  <>
                    <ClipLoader color="#FFFFFF" size={15} loading={loading} />
                  </>
                ) : (
                  <><TextTranslate text="Confirm"/></>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default DeletePost;

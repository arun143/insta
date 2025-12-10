"use client";
import React, { useEffect, useState, useRef } from "react";
import Cookies from "js-cookie";
import { useAppSelector, useAppDispatch } from "@/app/hooks/hooks";
import useApiPost from "@/app/hooks/postData";
import { useRouter } from "next/navigation";
import { ClipLoader } from "react-spinners";
import { hideModal } from "@/app/store/Slice/modalSlice";
import { setUserId } from "@/app/store/Slice/SetUserIdForChatOpen";

function TaggedPeopleInPostList() {
  const { postId } = useAppSelector((state) => state.taggedPost);
  const isPostTagPeopleModalVisible = useAppSelector(
    (state) => state.modals.PostTagPeople
  );

  const { data, postData, loading } = useApiPost(); // Fetch tagged users
  const { postData: followUser, loading: followLoading } = useApiPost(); // Follow/unfollow API

  const [taggedUsers, setTaggedUsers] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    if (postId) {
      postData("/all_tag_post_user", { post_id: postId });
    }
  }, [postId]);

  useEffect(() => {
    if (data?.post) {
      console.log("Tagged users:", data.post); // check for repeated user_ids
      setTaggedUsers(data.post);
    }
  }, [data]);

  const handleFollow = async (index: number, userId: string) => {
    try {
      const res = await followUser("/follow", { to_user: userId });

      setTaggedUsers((prev) => {
        const updated = [...prev];
        updated[index] = {
          ...updated[index],
          is_follow: updated[index].is_follow === "0" ? "1" : "0",
        };
        return updated;
      });
    } catch (error) {
      console.error("Follow error:", error);
    }
  };

  const handleUsernameClick = (userId: string) => {
    // Cookies.set("user_id", userId);
    dispatch(setUserId(userId));
    dispatch(hideModal("PostTagPeople"));
    router.push("/Profile");
  };
  const modalRef = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        dispatch(hideModal("PostTagPeople"));
      }
    };

    if (isPostTagPeopleModalVisible) {
      document.addEventListener("mousedown", handleOutsideClick);
    }

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isPostTagPeopleModalVisible, dispatch]);

  if (!isPostTagPeopleModalVisible) return null;

  return (
    <div className="bg-[#FFFFFF] rounded-lg p-5 relative w-[320px]">
  {/* Cross Icon */}
  <button
    onClick={() => dispatch(hideModal("PostTagPeople"))} // Replace with your actual close handler
    className="absolute top-3 right-3 text-[#000000] text-lg font-bold hover:opacity-70"
  >
    ×
  </button>

  <div
    className="flex flex-col items-center"
    onClick={(e) => e.stopPropagation()}
  >
    <p className="font-semibold text-base text-center font-poppins text-[#000000]">
      Tagged People
    </p>
    <img src="/assets/tag_vector.png" className="w-20" />
  </div>

  {loading ? (
    <div className="flex justify-center w-[300px] py-4">
      <ClipLoader size={20} color="#452B7A" />
    </div>
  ) : (
    <div className="mt-4 max-h-72 w-[300px] overflow-y-auto">
      {taggedUsers.length > 0 ? (
        taggedUsers.map((tag, index) => (
          <div
            key={index}
            className="flex justify-between items-center py-2"
          >
            <div className="flex gap-4">
              <img
                src={tag?.profile_pic}
                alt="Profile"
                className="profileimageborderocolor h-12 w-12 object-cover rounded-full"
              />
              <div className="py-1">
                <button>
                  <p
                    className="font-gilroy_semibold text-[#000000] font-semibold text-sm text-left cursor-pointer"
                    onClick={() => handleUsernameClick(tag?.tag_users)}
                  >
                    {tag?.first_name} {tag?.last_name}
                  </p>
                  <p className="text-[#747474] text-left font-gilroy_md text-sm">
                    {tag?.username}
                  </p>
                </button>
              </div>
            </div>

            <button
              className={`rounded-xl font-gilroy_md text-xs hover:opacity-90 h-fit w-[80px] py-1.5 mr-4 ${
                tag?.is_follow === "0"
                  ? "bg-gradient-custom text-white"
                  : "border border-custom text-[#452B7A]"
              }`}
              disabled={followLoading}
              onClick={() => handleFollow(index, tag?.user_id)}
            >
              {tag?.is_follow === "0" && tag?.is_following === "1"
                ? "Follow back"
                : tag?.is_follow === "0"
                ? "Follow"
                : "Following"}
            </button>
          </div>
        ))
      ) : (
        <p className="text-gray-500 text-sm text-center mt-2">
          No tagged people
        </p>
      )}
    </div>
  )}
</div>

  );
}

export default TaggedPeopleInPostList;

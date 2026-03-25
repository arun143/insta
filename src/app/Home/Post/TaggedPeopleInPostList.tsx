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
  const dispatch = useAppDispatch();
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (postId) {
      postData("/all_tag_post_user", { post_id: postId });
    }
  }, [postId]);

  useEffect(() => {
    if (data?.post) {
      setTaggedUsers(data.post);
    }
  }, [data]);

  const handleFollow = async (index: number, userId: string) => {
    try {
      await followUser("/follow", { to_user: userId });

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
    dispatch(setUserId(userId));
    dispatch(hideModal("PostTagPeople"));
    router.push("/Profile");
  };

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
    /* Updated background to modal-color and border to border-color */
    <div
      ref={modalRef}
      className="bg-[var(--modal-color)] border -bottom-6 border-[var(--border-color)] rounded-xl relative w-[320px] shadow-2xl transition-colors duration-200"
    >
      {/* Cross Icon - Updated to text-primary */}
      <div className="relative flex items-center justify-center border-b border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] py-2 ">

        {/* Close Button */}
        <button
          onClick={() => dispatch(hideModal("PostTagPeople"))}
          className="absolute left-4 text-[20px] text-[var(--text-primary)] leading-none"
        >
          ×
        </button>

        {/* Middle Wrapper (kept as you want) */}
        <div
          className="flex flex-col items-center justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          <h2 className="text-[var(--text-primary)] font-medium text-[16px]">
            Tagged People
          </h2>
        </div>

      </div>

      {loading ? (
        <div className="flex justify-center w-full py-4">
          <ClipLoader size={20} color="var(--text-primary)" />
        </div>
      ) : (
        <div className=" max-h-72 w-full overflow-y-auto theme-scrollbar px-2">
          {taggedUsers.length > 0 ? (
            taggedUsers.map((tag, index) => (
              <div
                key={index}
                className="flex justify-between items-center py-2 gap-2"
              >
                <div className="flex gap-3">
                  <img
                    src={tag?.profile_pic || "/assets/default_user.png"}
                    alt="Profile"
                    className="h-11 w-11 object-cover rounded-full border border-[var(--border-color)]"
                  />
                  <div className="flex flex-col justify-center">
                    <button
                      onClick={() => handleUsernameClick(tag?.tag_users)}
                      className="text-left"
                    >
                      <p className="font-gilroy_semibold text-[var(--text-primary)] font-bold text-sm leading-tight">
                        {tag?.first_name} {tag?.last_name}
                      </p>
                      <p className="text-[var(--text-secondary)] font-gilroy_md text-xs mt-0.5">
                        @{tag?.username}
                      </p>
                    </button>
                  </div>
                </div>

                <button
                  className={`rounded-xl font-gilroy_semibold text-[10px] hover:opacity-90 h-fit px-3 py-1.5 transition-all ${tag?.is_follow === "0"
                      ? "bg-gradient-custom text-white shadow-sm"
                      : "border border-[var(--border-color)] text-[var(--text-primary)] bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)]"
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
            <p className="text-[var(--text-secondary)] text-sm text-center py-4">
              No tagged people
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default TaggedPeopleInPostList;
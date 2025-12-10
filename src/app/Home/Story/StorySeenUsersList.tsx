"use client";
import React, { useState, useEffect } from "react";
import useApiPost from "@/app/hooks/postData";
import Image from "next/image";
import NoPostGif from "../../../../public/assets/NoPost.png";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { ClipLoader } from "react-spinners";
import { useAppDispatch } from "@/app/hooks/hooks";
import { setUserId } from "@/app/store/Slice/SetUserIdForChatOpen";
import TextTranslate from "@/app/utils/TextTranslate";
import { useTranslateText } from "@/app/hooks/useTranslate";

function StorySeenUsers({
  onClose,
  storyid,
}: {
  onClose: () => void;
  storyid: number;
}) {
  const { data, loading, postData } = useApiPost();
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const translate = useTranslateText();

  useEffect(() => {
    if (storyid) {
      try {
        postData("/story_seen_list", { story_id: storyid });
      } catch (error: any) {
        console.error("Error fetching story seen list:", error);
      }
    }
  }, [storyid]);

  const StorySeenList = data?.story_seen;

  const filteredList = StorySeenList?.filter((user: any) => {
    const fullName = `${user.first_name} ${user.last_name}`.toLowerCase();
    return (
      fullName.includes(searchTerm.toLowerCase()) ||
      user.username?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const handleUsernameClick = (userId: string) => {
    setSelectedUserId(userId);
    dispatch(setUserId(userId));
    router.push("/Profile");
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black bg-opacity-50 z-50">
      <div className="relative bg-white py-6 rounded-xl shadow-lg w-96 text-center">
        <button
          className="absolute text-sm top-2 right-2 text-[#1B191F] rounded-full px-3 py-1"
          onClick={onClose}
        >
          ✕
        </button>

        <div className="items-center justify-center mb-4">
          <p className="font-semibold text-base text-center font-gilroy_semibold text-[#000000]">
            <TextTranslate text="Viewers" />
          </p>
          <img
            src="/assets/AddPost_BottomVector.png"
            className="w-20 mx-auto"
          />
        </div>

        {/* Search Input */}

        <div className="flex flex-col mt-4 px-4">
          <div className="relative ">
            <div className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 flex items-center">
              <img
                src="/assets/follower_search.png"
                alt="Search"
                className="w-5 h-5"
              />
            </div>

            <input
              type="text"
              className="border border-gray-500 bg-[#000000] bg-opacity-[4%] border-opacity-[2%] rounded-lg w-full py-2 my-1 pl-12 placeholder:text-sm placeholder:text-[#A4A4A4]  focus:outline-none focus:ring-1 focus:ring-gray-600"
              placeholder={translate("Search Here")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Loader */}
        {loading ? (
          <ClipLoader
            loading={loading}
            size={20}
            aria-label="Loading Spinner"
            data-testid="loader"
            color="#452B7A"
          />
        ) : (
          <>
            {filteredList?.length > 0 ? (
              <div className="max-h-[500px] overflow-y-auto px-4">
                {filteredList.map((story: any, index: number) => (
                  <div
                    key={index}
                    className="flex justify-between items-center py-2"
                  >
                    <div className="flex gap-3 items-center">
                      <div className="relative">
                        <img
                          src={
                            story?.profile_pic || "/assets/ProfilePicRounded"
                          }
                          alt="Profile Image"
                          className="profileimageborderocolor h-12 w-12 object-cover rounded-full"
                          width={48}
                          height={48}
                        />
                      </div>
                      <button
                        className="py-1 text-left"
                        onClick={() => handleUsernameClick(story.user_id)}
                      >
                        <p className="font-gilroy_semibold text-[#000000] text-sm font-semibold">
                          {story.first_name} {story.last_name}
                        </p>
                        <p className="text-[#747474] font-gilroy_md text-sm">
                          {story.username}
                        </p>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="place-items-center flex flex-col gap-2 mt-4">
                <Image
                  src={NoPostGif}
                  alt="no post"
                  className="w-20 h-20"
                  width={80}
                  height={80}
                />
                <p className="text-base text-[#000000] opacity-[59%] font-gilroy_md">
                  <TextTranslate text="No Story Viewers" />
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default StorySeenUsers;

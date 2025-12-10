"use client";
import React, { useState, useMemo } from "react";
import { useGetMyAllFollowingQuery } from "@/app/store/api/GetMyFollowing";
import Cookies from "js-cookie";
import Image from "next/image";
import { useRouter } from "next/navigation";
import NoPostGif from "../../../../public/assets/NoPost.png";
import { hideModal } from "@/app/store/Slice/modalSlice";
import { useAppDispatch, useAppSelector } from "@/app/hooks/hooks";
import useApiPost from "@/app/hooks/postData";
// import {User} from '../../types/SearchUserType'
import toast from "react-hot-toast";
import { ClipLoader } from "react-spinners";
import {
  incrementShareCount,
  setShareCount,
} from "@/app/store/Slice/PostIdSlice";
import { setUserId } from "@/app/store/Slice/SetUserIdForChatOpen";
import { useGetAllUsersQuery } from "@/app/store/api/AllUsersList";
import TextTranslate from "@/app/utils/TextTranslate";
import { useTranslateText } from "@/app/hooks/useTranslate";

function SharePostUsersList({
  onShareSuccess,
}: {
  onShareSuccess: () => void;
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const token = Cookies.get("Snapta_auth_token");
  // const {
  //   data: MyFollowingData,
  //   refetch,
  //   error: followingError,
  //   isLoading,
  // } = useGetMyAllFollowingQuery({ token: token || "" });

  const {
    data: UsersData,
    refetch,
    isLoading,
  } = useGetAllUsersQuery({ token: token || "" }); //All User data
  console.log("Following @#23", UsersData);
  const router = useRouter();
  const [selectedUserId, setSelectedUserId] = useState("");
  const dispatch = useAppDispatch();
  const isSharePostOpen = useAppSelector((state) => state.modals.SharePost);
  const translate = useTranslateText();

  const handleUsernameClick = (userId: string) => {
    setSelectedUserId(userId);
    // Cookies.set("user_id", userId);
    dispatch(setUserId(userId));
    router.push("/Profile");
    dispatch(hideModal("SharePost"))
  };

  function onClose() {
    dispatch(hideModal("SharePost"));
  }

  // To share story
  const { postData, loading, error } = useApiPost();
  const { id: PostId, post_type: PostType } = useAppSelector(
    (state) => state.PostId
  );

  const handleSharePost = (toUser: string) => {
    onClose();
    toast.success("Post Shared Successfully!");

    const payload = {
      to_user: toUser,
      type: PostType === "reel" ? "reel" : "post",
      event_name: "message",
      ...(PostType === "reel" ? { reel_id: PostId } : { post_id: PostId }),
    };

    postData("/new_chat_api", payload)
      .then(() => {
        dispatch(incrementShareCount());
        onShareSuccess();
      })
      .catch((error) => {
        console.error("Error sharing content:", error);
      });
  };

  if (!isSharePostOpen) return null;

  const users: User[] = Array.isArray(UsersData?.tag_users)
    ? UsersData?.tag_users
    : [];
  const filteredUsers = useMemo(() => {
    return users.filter(
      (user) =>
        (user?.first_name + " " + user?.last_name || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        user?.username?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [users, searchTerm]);

  const userId = UsersData?.tag_users.map((user) => (user?.user_id))
  console.log("Users Id @#415",userId)

  return (
    <>

      {isSharePostOpen && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm z-[50]">
          <div className="relative bg-white py-6 rounded-xl shadow-lg w-96 text-center">
            <button
              className="absolute text-sm top-2 right-2 text-[#1B191F] rounded-full px-3 py-1"
              onClick={onClose}
            >
              ✕
            </button>
            <div className="items-center place-items-center justify-center mb-4">
              <p className=" font-semibold text-base text-center font-gilroy_semibold text-[#000000]">
                <TextTranslate text="Share Post"/>
              </p>
              {/* <img src="/assets/AddPost_BottomVector.png" className="w-20" /> */}
              <img src="/assets/AddPost_BottomVector.png" className="w-20" />
            </div>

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
            {/* Search field */}
            {isLoading ? (
              <>
                <ClipLoader
                  loading={isLoading}
                  size={10}
                  color="#452B7A"
                  data-testid="loader"
                />
              </>
            ) : (
              <>
                {UsersData?.tag_users?.length > 0 ? (
                  <>
                    <div className="mt-4 px-4 max-h-[300px] overflow-y-auto">
                      {searchTerm ? (
                        filteredUsers.length > 0 ? (
                          filteredUsers.map((user) => (
                            <div
                              key={user.user_id}
                              className="p-2 flex items-center justify-between cursor-pointer hover:bg-gray-100 rounded-md"
                            >
                              <div className="flex">
                                <img
                                  src={
                                    user.profile_pic ||
                                    "/assets/default_user.png"
                                  }
                                  alt={user.first_name}
                                  className="w-10 h-10 rounded-full mr-3"
                                />
                                <div className="flex flex-col">
                                  <button
                                    onClick={() =>
                                      handleUsernameClick(user?.follow_user_id)
                                    }
                                  >
                                    <p className="text-left font-gilroy_semibold text-[#000000] text-sm font-semibold">
                                      {user.first_name} {user.last_name}
                                    </p>
                                    <p className="text-[#747474] font-gilroy_md text-sm text-left">
                                      {user.username}
                                    </p>
                                  </button>
                                </div>
                              </div>
                              <button
                                className="rounded-xl border border-borderCustom bg-gradient-custom text-white font-gilroy_md text-xs px-4 py-2 hover:opacity-90"
                                onClick={() => handleSharePost(user?.user_id)}
                              >
                                <TextTranslate text="Send"/>
                                
                              </button>
                            </div>
                          ))
                        ) : (
                          <p className="text-gray-500 text-center">
                           <TextTranslate text="No users found"/> 
                          </p>
                        )
                      ) : (
                        UsersData?.tag_users.map((following) => (
                          <div
                            key={following.user_id}
                            className="flex justify-between items-center py-2 px-2"
                          >
                            <div className="flex gap-3">
                              <img
                                src={following?.profile_pic}
                                alt="Profile Image"
                                className="profileimageborderocolor h-12 w-12 object-cover rounded-full"
                              />
                              <div className="py-1">
                                <button
                                  onClick={() =>
                                    handleUsernameClick(following?.user_id)
                                  }
                                >
                                  <p className="font-gilroy_semibold text-[#000000] text-sm font-semibold text-left">
                                    {following?.first_name}{" "}
                                    {following?.last_name}
                                  </p>
                                  <p className="text-[#747474] text-left font-gilroy_md text-sm">
                                    {following?.username}
                                  </p>
                                </button>
                              </div>
                            </div>
                            <button
                              className="rounded-xl border border-borderCustom bg-gradient-custom text-white font-gilroy_md text-xs px-4 py-2 hover:opacity-90"
                              onClick={() =>
                                handleSharePost(following?.user_id)
                              }
                            >
                              <TextTranslate text="Send"/>
                              
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex flex-col justify-center items-center py-28">
                      <Image
                        src={NoPostGif}
                        alt="No posts available"
                        className="w-20 h-20"
                      />
                      <span className="text-[#000000] opacity-[59%] font-gilroy_md text-base">
                        <TextTranslate text="No users found"/>
                      </span>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default SharePostUsersList;

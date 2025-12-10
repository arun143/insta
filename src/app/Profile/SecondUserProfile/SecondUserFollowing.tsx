"use client";
import React, { useEffect, useState, useMemo } from "react";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import useApiPost from "../../hooks/postData";
import { useRouter } from "next/navigation";
import Image from "next/image";
import NoPostGif from "../../../../public/assets/NoPost.png";
import { User } from "../../types/SearchUserType";
import { useAppDispatch, useAppSelector } from "@/app/hooks/hooks";
import { setUserId } from "@/app/store/Slice/SetUserIdForChatOpen";
import { ClipLoader } from "react-spinners";
import TextTranslate from "@/app/utils/TextTranslate";
import { useTranslateText } from "@/app/hooks/useTranslate";

function Following({ onClose }) {
  const userId = useAppSelector((state) => state.userid.userId);
  const { data, loading, error, postData } = useApiPost();
  const router = useRouter();
  const translate = useTranslateText();

  const [followedUsers, setFollowedUsers] = useState<{
    [key: string]: boolean;
  }>({});
  const [followingList, setFollowingList] = useState<User[]>([]);

  // to get following data of seconfd user
  useEffect(() => {
    const handleFollowers = async () => {
      try {
        const response = await postData("/second_user_following", {
          to_user_id: userId,
        });
        setFollowingList(response?.follower || []);
      } catch (error: any) {
        toast.error(data?.error?.message);
      }
    };
    handleFollowers();
  }, [userId]);
  const FollowerData = data?.follower;
  console.log("My Followers List ", data?.follower);

  // to open user profile
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const dispatch = useAppDispatch();
  const handleUsernameClick = (userId: string) => {
    setSelectedUserId(userId);
    // Cookies.set("user_id", userId);
    dispatch(setUserId(userId));

    router.push("/Profile");
    onClose();
  };

  // To search user based on username
  const [searchTerm, setSearchTerm] = useState("");
  const users: User[] = Array.isArray(data?.follower) ? data?.follower : [];
  const filteredUsers = useMemo(() => {
    return users.filter(
      (user) =>
        (user?.first_name + " " + user?.last_name || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        user?.username?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [users, searchTerm]);

  const { postData: followUserPostData } = useApiPost(); // New instance for following users

  const handleFollow = async (userId: string) => {
  const user = followingList.find((u) => u.follow_user_id === userId);
  const isCurrentlyFollowing = user?.is_follow === "1";

  // Optimistic UI update
  setFollowingList((prev) =>
    prev.map((u) =>
      u.follow_user_id === userId
        ? { ...u, is_follow: isCurrentlyFollowing ? "0" : "1" }
        : u
    )
  );

  try {
    await followUserPostData("/follow", { to_user: userId });
  } catch (error) {
    toast.error("Failed to update follow status.");
    // Revert on failure
    setFollowingList((prev) =>
      prev.map((u) =>
        u.follow_user_id === userId
          ? { ...u, is_follow: isCurrentlyFollowing ? "1" : "0" }
          : u
      )
    );
  }
};


  return (
    <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black bg-opacity-50">
      <div className="relative bg-white py-6 rounded-xl shadow-lg w-96 text-center">
        <button
          className="absolute text-sm top-2 right-2 text-[#1B191F] rounded-full px-3 py-1"
          onClick={onClose}
        >
          ✕
        </button>
        <div className="items-center place-items-center justify-center mb-4">
          <p className=" font-semibold text-base text-center font-gilroy_semibold text-[#000000]">
            <TextTranslate text="Following" />
          </p>
          {/* <img src="/assets/AddPost_BottomVector.png" className="w-20" /> */}
          <img src="/assets/AddPost_BottomVector.png" className="w-20" />
        </div>
        {/* Search field */}
        {loading ? (
          <>
            <ClipLoader color="#452B7A" size={15} loading={loading} />
          </>
        ) : (
          <>
            {followingList?.length > 0 ? (
              <>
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

                {/* Followers List based on search and whole list */}
                <div className="mt-4 max-h-[500] overflow-y-auto">
                  {searchTerm ? (
                    <>
                      <div className="mt-4 overflow-y-auto">
                        {loading ? (
                          <p className="text-gray-500 text-center">
                            Loading...
                          </p>
                        ) : filteredUsers.length > 0 ? (
                          filteredUsers.map((user) => (
                            <div
                              // key={user.user_id}
                              className="py-2 px-4 flex items-center justify-between cursor-pointer hover:bg-gray-100 rounded-md"
                              onClick={() => {
                                // handleSelectUser(user);
                                setSearchTerm(""); // Clear search after selecting a user
                              }}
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
                                    {" "}
                                    <h3 className="text-left font-gilroy_semibold text-[#000000] text-sm font-semibold">
                                      {user.first_name} {user.last_name}
                                    </h3>
                                  </button>
                                  <div className="flex gap-2">
                                    <p className="text-[#747474] font-gilroy_md text-sm">
                                      {user.username}
                                    </p>
                                  </div>
                                </div>
                              </div>
                              <button
                                className=" rounded-xl text-[#FFFFFF] bg-gradient-custom font-gilroy_md text-xs hover:opacity-90 h-fit px-4 py-2"
                                onClick={() =>
                                  handleFollow(user?.follow_user_id)
                                }
                              >
                                <TextTranslate text="Follow" />
                              </button>
                            </div>
                          ))
                        ) : (
                          <p className="text-gray-500 text-center">
                            <TextTranslate text="No users found" />
                          </p>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      {" "}
                      {followingList?.map((follower) => (
                        <div className="flex justify-between items-center py-2 px-4">
                          <div className="flex gap-3">
                            <img
                              src={follower?.profile_pic}
                              // alt={"user image"}
                              alt={"Profile Image"}
                              className="profileimageborderocolor h-12 w-12 object-cover rounded-full"
                              width={128}
                              height={128}
                            />

                            <div className="py-1">
                              <button
                                onClick={() =>
                                  handleUsernameClick(follower?.follow_user_id)
                                }
                              >
                                <h2 className="font-gilroy_semibold text-[#000000] text-sm font-semibold">
                                  {follower?.first_name} {follower?.last_name}
                                </h2>
                              </button>
                              <div className="flex gap-2">
                                <p className="text-[#747474] font-gilroy_md text-sm">
                                  {follower?.username}
                                </p>
                              </div>
                            </div>
                          </div>

                          {follower.is_me === "0" && (
                            <button
                              className={`rounded-xl font-gilroy_md border text-xs h-fit w-[80px] py-1.5 transition-all duration-300
          ${
            follower.is_follow === "1"
              ? "text-[#000000] hover:opacity-90 border-borderCustom"
              : " text-[#FFFFFF] bg-transparent border bg-gradient-custom"
          }`}
                              onClick={() =>
                                handleFollow(follower.follow_user_id)
                              }
                            >
                              {follower.is_follow === "1" ? (
                                <TextTranslate text="Following" />
                              ) : (
                                <TextTranslate text="Follow" />
                              )}
                            </button>
                          )}
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="flex flex-col justify-center items-center py-28">
                <Image
                  src={NoPostGif}
                  alt="No posts available"
                  className="w-20 h-20"
                />
                <span className="text-[#000000] opacity-[59%] font-gilroy_md text-base">
                  <TextTranslate text="Not following anyone yet" />
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Following;

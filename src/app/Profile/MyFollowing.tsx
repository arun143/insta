"use client";
import React, { useEffect, useState, useMemo } from "react";
import Cookies from "js-cookie";
import { useGetMyAllFollowingQuery } from "../store/api/GetMyFollowing";
import useApiPost from "../hooks/postData";
import { useRouter } from "next/navigation";
import Image from "next/image";
import NoPostGif from "../../../public/assets/NoPost.png";
import { User } from "../types/SearchUserType";
import { ClipLoader } from "react-spinners";
import { useAppDispatch } from "../hooks/hooks";
import { setUserId } from "../store/Slice/SetUserIdForChatOpen";
import TextTranslate from "../utils/TextTranslate";
import { useTranslateText } from "../hooks/useTranslate";

function MyFollowing({ onClose }) {
  const token = Cookies.get("Snapta_auth_token");
  const {
    data: FollowingData,
    error: FollowingError,
    isLoading,
    refetch,
  } = useGetMyAllFollowingQuery({ token: token || "" });
  console.log("MyFollowing 1111", FollowingData);
  const router = useRouter();
  const translate = useTranslateText();

  //  To handle Search user
  const [searchTerm, setSearchTerm] = useState("");
  const users: User[] = Array.isArray(FollowingData?.follower)
    ? FollowingData?.follower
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

  // To follow user
  const { data, loading, error, postData } = useApiPost();
  const handleUnfollowUser = async (userId: string) => {
    try {
      const response = await postData("/follow", { to_user: userId });
      dispatch(decrementFollowing()); // ✅ Decrement in Redux
      refetch();                      
    } catch (error: any) {}
    refetch();
  };

  // To route to open the user profile
  const dispatch = useAppDispatch();
  const handleUsernameClick = (userId: string) => {
    // Cookies.set("user_id", userId);
    dispatch(setUserId(userId));

    router.push("/Profile");
    onClose();
  };

  // Following Data ==============================
  interface FollowingCardProps {
    user: {
      profile_pic: string;
      first_name: string;
      last_name: string;
      username: string;
      follow_user_id: string;
    };
    onUsernameClick: (userId: string) => void;
    onUnfollow: (userId: string) => void;
  }

  const FollowingCard: React.FC<FollowingCardProps> = ({
    user,
    onUsernameClick,
    onUnfollow,
  }) => {
    return (
      <div className="flex justify-between items-center py-2 px-4 cursor-pointer hover:bg-gray-100 rounded-md">
        <div className="flex gap-3">
          <img
            src={user.profile_pic || "/assets/default_user.png"}
            alt={"Profile Image"}
            className="profileimageborderocolor h-12 w-12 object-cover rounded-full"
          />
          <div className="py-1">
            <button onClick={() => onUsernameClick(user.follow_user_id)}>
              <p className="font-gilroy_semibold text-[#000000] text-sm font-semibold text-left">
                {user.first_name} {user.last_name}
              </p>
              <p className="text-[#747474] text-left font-gilroy_md text-sm">
                {user.username}
              </p>
            </button>
          </div>
        </div>

        <button
          className="rounded-xl border border-borderCustom text-[#000000] font-gilroy_md text-xs hover:opacity-90 h-fit px-4 py-2"
          onClick={(e) => {
            e.stopPropagation(); // Prevents navigation on unfollow click
            onUnfollow(user.follow_user_id);
          }}
        >
          <TextTranslate text="Following" />
        </button>
      </div>
    );
  };

  console.log("Following Data 222222", FollowingData);

  return (
    <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black bg-opacity-50">
      <div className="relative bg-white py-6 rounded-xl shadow-lg w-96  text-center">
        <button
          className="absolute text-sm top-2 right-2 text-[#1B191F]  rounded-full px-3 py-1"
          onClick={onClose}
        >
          ✕
        </button>
        <div className="place-items-center mb-4">
          <p className=" font-semibold text-base text-center font-gilroy_semibold text-[#000000]">
            <TextTranslate text="Following" />
          </p>
          {/* <img src="/assets/AddPost_BottomVector.png" className="w-20" /> */}
          <img src="/assets/AddPost_BottomVector.png" className="w-20" />
        </div>
        {/* Search field */}
        {isLoading ? (
          <div className="flex justify-center mt-8">
            <ClipLoader color="#452B7A" size={25} />
          </div>
        ) : FollowingData?.follower.length > 0 ? (
          <>
            {/* Search Input */}
            <div className="flex flex-col mt-4 px-4">
              <div className="relative">
                <div className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 flex items-center">
                  <img
                    src="/assets/follower_search.png"
                    alt="Search"
                    className="w-5 h-5"
                  />
                </div>

                <input
                  type="text"
                  className="border border-gray-500 bg-[#000000] bg-opacity-[4%] border-opacity-[2%] rounded-lg w-full py-2 my-1 pl-12 placeholder:text-sm placeholder:text-[#A4A4A4] focus:outline-none focus:ring-1 focus:ring-gray-600"
                  placeholder={translate("Search Here")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Filtered or Full List */}
            <div className="mt-4 max-h-[500] overflow-y-auto px-4">
              {(searchTerm ? filteredUsers : users).map((user) => (
                <FollowingCard
                  key={user.follow_user_id}
                  user={user}
                  onUsernameClick={handleUsernameClick}
                  onUnfollow={handleUnfollowUser}
                />
              ))}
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
              <TextTranslate text="You are not following anyone yet" />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyFollowing;
function decrementFollowing(): any {
  throw new Error("Function not implemented.");
}


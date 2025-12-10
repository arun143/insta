"use client";
import React, { useState, useEffect, useMemo } from "react";
import Cookies from "js-cookie";
import { useGetMyAllFollowersQuery } from "../store/api/GetMyFollowers";
import { useGetMyAllFollowingQuery } from "../store/api/GetMyFollowing";
import useApiPost from "../hooks/postData";
import { useRouter } from "next/navigation";
import Image from "next/image";
import NoPostGif from "../../../public/assets/NoPost.png";
import { User } from "../types/SearchUserType";
import { ClipLoader } from "react-spinners";
import { useAppDispatch } from "../hooks/hooks";
import { setNewUser } from "../store/Slice/NewUserChatSlice";
import { setUserId } from "../store/Slice/SetUserIdForChatOpen";
import TextTranslate from "../utils/TextTranslate";
import { useTranslateText } from "../hooks/useTranslate";
import { incrementFollowing } from "../store/Slice/MyFollowingSlice";

function MyFollowers({ onClose }) {
  const token = Cookies.get("Snapta_auth_token");
  const {
    data: FollowersData,
    refetch: followerRefetch,
    isLoading,
  } = useGetMyAllFollowersQuery({ token: token || "" });
  const { data: FollowingData, refetch: followingRefetch } =
    useGetMyAllFollowingQuery({ token: token || "" });
  const { postData } = useApiPost();
  const router = useRouter();
  const translate = useTranslateText()

  // State to track which users are followed
  const [followedUsers, setFollowedUsers] = useState(new Set());

  useEffect(() => {
    if (FollowingData?.follower) {
      // Add all followed users to the state initially
      const followedSet = new Set(
        FollowingData.follower.map((user) => user.follow_user_id)
      );
      setFollowedUsers(followedSet);
    }
  }, [FollowingData]);

  //  To handle Search user
  const [searchTerm, setSearchTerm] = useState("");
  const users: User[] = Array.isArray(FollowersData?.follower)
    ? FollowersData?.follower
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

  

  // to follow back user
  const handleFollowBack = async (userId: string) => {
  // Optimistically update UI
  setFollowedUsers((prev) => new Set(prev).add(userId));

  try {
    const response = await postData("/follow", { to_user: userId });

    if (response?.status === "success") {
      followingRefetch();                 // ✅ Refetch updated data from API
      dispatch(incrementFollowing());     // ✅ Then increment locally in Redux
    } else {
      // Rollback if follow failed
      setFollowedUsers((prev) => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });

      console.error("Failed to follow back");
    }
  } catch (error) {
    // Rollback on error
    setFollowedUsers((prev) => {
      const newSet = new Set(prev);
      newSet.delete(userId);
      return newSet;
    });
    console.error("Error following back:", error);
  }
};


  

  //route to open 2nd user profile
  const handleUsernameClick = (userId: string) => {
    // Cookies.set("user_id", userId);
    dispatch(setUserId(userId));

    router.push("/Profile");
    onClose()
  };

  // To open Chat of particular User==================
  const dispatch = useAppDispatch();
  const handleMessageOpen = (user) => {
    // Save to Redux
    dispatch(
      setNewUser({
        id: user.follow_user_id,
        first_name: user.first_name,
        profile_pic: user.profile_pic,
      })
    );

    // Save to localStorage
    localStorage.setItem(
      "snapta_new_user",
      JSON.stringify({
        id: user.follow_user_id,
        first_name: user.first_name,
        profile_pic: user.profile_pic,
      })
    );

    // Navigate to Message
    router.push("/Message");
  };

  // Follower List Card ===================
  const FollowerCard = ({
    follower,
    isFollowing,
    onFollowClick,
    onUsernameClick,
  }: {
    follower: any;
    isFollowing: boolean;
    onFollowClick: (id: string) => void;
    onUsernameClick: (id: string) => void;
  }) => {
    return (
      <div className="flex justify-between items-center py-2 px-4">
        <div className="flex gap-3">
          <img
            src={follower.profile_pic}
            alt="Profile Image"
            className="profileimageborderocolor h-12 w-12 object-cover rounded-full"
            width={128}
            height={128}
          />
          <div className="py-1 place-items-start">
            <button onClick={() => onUsernameClick(follower.follow_user_id)}>
              <h2 className="font-gilroy_semibold text-[#000000] text-sm font-semibold">
                {follower.first_name}
              </h2>
            </button>
            <p className="text-[#747474] font-gilroy_md text-sm">
              {follower.username}
            </p>
          </div>
        </div>

        <button
          className={`rounded-xl font-gilroy_md text-xs hover:opacity-90 h-8 w-24
          ${
            isFollowing
              ? "text-[#000000] bg-transparent border border-borderCustom"
              : "text-[#FFFFFF] bg-gradient-custom"
          }
        `}
          onClick={() => {
            isFollowing
              ? handleMessageOpen(follower)
              : onFollowClick(follower.follow_user_id);
          }}
        >
          {isFollowing ? <TextTranslate text="Message"/> : <TextTranslate text="Follow Back"/>}
        </button>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black bg-opacity-50">
      <div className="relative bg-white py-6 rounded-xl shadow-lg w-96 text-center">
        <button
          className="absolute text-sm top-2 right-2 text-[#1B191F]  rounded-full px-3 py-1"
          onClick={onClose}
        >
          ✕
        </button>
        <div className="place-items-center mb-4">
          <p className="font-semibold text-base text-center font-gilroy_semibold text-[#000000]">
            <TextTranslate text="Followers"/>
          </p>
          {/* <img src="/assets/AddPost_BottomVector.png" className="w-20" /> */}
          <img src="/assets/AddPost_BottomVector.png" className="w-20" />
        </div>

        {/* Search field */}
        {isLoading ? (
          <>
            <div>
              <ClipLoader color="#452B7A" size={15} loading={isLoading} />
            </div>
          </>
        ) : (
          <>
            {FollowersData?.follower.length > 0 ? (
              <>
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
                      className="border border-gray-500 bg-[#000000] bg-opacity-[4%] border-opacity-[2%] rounded-lg w-full py-2 my-1 pl-12 placeholder:text-sm placeholder:text-[#A4A4A4]  focus:outline-none focus:ring-1 focus:ring-gray-600"
                      placeholder={translate("Search Here")}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                {/* Followers List */}
                <div className="mt-4 max-h-[500] overflow-y-auto px-4">
                  {searchTerm ? (
                    <>
                      {filteredUsers.map((follower) => (
                        <FollowerCard
                          key={follower.follow_user_id}
                          follower={follower}
                          isFollowing={followedUsers.has(
                            follower.follow_user_id
                          )}
                          onFollowClick={handleFollowBack}
                          onUsernameClick={handleUsernameClick}
                        />
                      ))}
                    </>
                  ) : (
                    <>
                      {FollowersData?.follower?.map((follower) => (
                        <FollowerCard
                          key={follower.follow_user_id}
                          follower={follower}
                          isFollowing={followedUsers.has(
                            follower.follow_user_id
                          )}
                          onFollowClick={handleFollowBack}
                          onUsernameClick={handleUsernameClick}
                        />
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
                  <TextTranslate text="No followers found"/>
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default MyFollowers;

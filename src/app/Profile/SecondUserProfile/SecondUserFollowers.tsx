"use client";
import React, { useEffect, useState, useMemo } from "react";
import useApiPost from "../../hooks/postData";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import { useGetMyAllFollowingQuery } from "../../store/api/GetMyFollowing";
import { User } from "../../types/SearchUserType";
import Image from "next/image";
import NoPostGif from "../../../../public/assets/NoPost.png";
import UserCard from "./UserCard";
import { ClipLoader } from "react-spinners";
import { useAppSelector } from "@/app/hooks/hooks";
import TextTranslate from "@/app/utils/TextTranslate";
import { useTranslateText } from "@/app/hooks/useTranslate";

function Followers({ onClose }: { onClose: () => void }) {
  const userId = useAppSelector((state) => state.userid.userId);
  const token = Cookies.get("Snapta_auth_token");
  const [isLoading, setIsLoading] = useState(false);
  const { data, loading, postData } = useApiPost();
  const [followerList, setFollowerList] = useState<User[]>([]);

  const { data: FollowingData, refetch: refetchFollowing } =
    useGetMyAllFollowingQuery({ token: token || "" });
  const translate = useTranslateText();

  useEffect(() => {
    const handleFollowers = async () => {
      setIsLoading(true);
      try {
        const res = await postData("/second_user_followers", {
          to_user_id: userId,
        });
        setFollowerList(res?.follower || []);
      } catch (error: any) {
        toast.error(data?.error?.message);
      } finally {
        setIsLoading(false);
      }
    };

    handleFollowers();
  }, [userId]);

  const FollowerData = data?.follower || [];

  const [followedUsers, setFollowedUsers] = useState<{
    [key: string]: boolean;
  }>({});
  useEffect(() => {
    if (FollowingData?.follower) {
      const followedUserIds = FollowingData.follower.reduce((acc, follow) => {
        acc[follow.follow_user_id] = true;
        return acc;
      }, {} as { [key: string]: boolean });
      setFollowedUsers(followedUserIds);
    }
  }, [FollowingData]);

  const { postData: followUserPostData } = useApiPost(); // New instance for following users

  const handleFollow = async (userId: string) => {
    // Optimistically update UI first
    setFollowerList((prev) =>
      prev.map((user) =>
        user.follow_user_id === userId ? { ...user, is_follow: "1" } : user
      )
    );
    setFollowedUsers((prev) => ({
      ...prev,
      [userId]: true,
    }));

    // Send the API request after UI is updated
    try {
      await followUserPostData("/follow", { to_user: userId });
    } catch (error) {
      // Revert the optimistic update if API fails
      toast.error("Failed to follow user.");
      setFollowerList((prev) =>
        prev.map((user) =>
          user.follow_user_id === userId ? { ...user, is_follow: "0" } : user
        )
      );
      setFollowedUsers((prev) => {
        const updated = { ...prev };
        delete updated[userId];
        return updated;
      });
    }
  };

  console.log("Followed Users @#$", followedUsers);

  const [searchTerm, setSearchTerm] = useState("");
  const filteredUsers = useMemo(() => {
    return followerList.filter(
      (user: User) =>
        (user.first_name + " " + user.last_name)
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        user.username.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [followerList, searchTerm]);

  return (
    <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black bg-opacity-50">
      <div className="relative bg-white py-6 rounded-xl shadow-lg w-96 text-center">
        <button
          className="absolute text-sm top-2 right-2 text-[#1B191F] rounded-full px-3 py-1"
          onClick={onClose}
        >
          ✕
        </button>
        <p className="font-semibold text-base text-center font-gilroy_semibold text-[#000000]">
          <TextTranslate text="Followers" />
        </p>
        <img
          src="/assets/AddPost_BottomVector.png"
          className="w-20 mx-auto mb-4"
        />

        {isLoading ? (
          <>
            {" "}
            <ClipLoader color="#452B7A" size={15} loading={isLoading} />
          </>
        ) : (
          <>
            <div className="flex flex-col px-4">
              <div className="relative">
                <div className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2">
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

            <div className="mt-4 max-h-[500] overflow-y-auto">
              {searchTerm ? (
                <>
                  {isLoading ? (
                    <p className="text-gray-500 text-center">Loading...</p>
                  ) : filteredUsers.length > 0 ? (
                    filteredUsers.map((user: User) => (
                      <UserCard
                        key={user.user_id}
                        user={user}
                        onFollow={handleFollow}
                        onClose={onClose}
                      />
                    ))
                  ) : (
                    <p className="text-gray-500 text-center">
                      <TextTranslate text="No users found" />
                    </p>
                  )}
                </>
              ) : (
                <>
                  {followerList.length > 0 ? (
                    followerList.map((user: User) => (
                      <UserCard
                        key={user.user_id}
                        user={user}
                        onFollow={handleFollow}
                        onClose={onClose}
                      />
                    ))
                  ) : (
                    <></>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Followers;

"use client";
import React, { useState, useEffect } from "react";
import Cookies from "js-cookie";
import { useGetAllUsersQuery } from "../../store/api/AllUsersList";
import { useGetMyAllFollowingQuery } from "../../store/api/GetMyFollowing";
import useApiPost from "@/app/hooks/postData";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useGetAllStoryQuery } from "@/app/store/api/GetStoryByUser";
import { setUserId } from "@/app/store/Slice/SetUserIdForChatOpen";
import { useAppDispatch } from "@/app/hooks/hooks";
import TextTranslate from "@/app/utils/TextTranslate";

function Discover() {
  const token = Cookies.get("Snapta_auth_token");
  const {
    data: UsersData,
    refetch,
    isLoading,
  } = useGetAllUsersQuery({ token: token || "" }); //All User data
  const { data: FollowingData, refetch: refetchFollowing } =
    useGetMyAllFollowingQuery({ token: token || "" });

  console.log("Discover response", UsersData);
  console.log("MyFollowing response", FollowingData);

  const { data: StoryData, refetch: StoryRefetch } = useGetAllStoryQuery({
    token: token || "",
  });

  const { data, loading, error, postData } = useApiPost();

  // Store following user IDs
  const [followedUsers, setFollowedUsers] = useState<{
    [key: string]: boolean;
  }>({});
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (FollowingData?.follower) {
      const followedUserIds = FollowingData.follower.reduce(
        (account, follow) => {
          account[follow.follow_user_id] = true; // Store as an object for quick lookup
          return account;
        },
        {} as { [key: string]: boolean }
      );

      setFollowedUsers(followedUserIds);
    }
  }, [FollowingData]);

  const handleFollow = async (userId: string) => {
    // Optimistically update the state first
    const isCurrentlyFollowing = followedUsers[userId];
    setFollowedUsers((prev) => ({
      ...prev,
      [userId]: !isCurrentlyFollowing,
    }));

    try {
      const response = await postData("/follow", { to_user: userId });
      toast.success(response?.message);
      refetchFollowing();
      StoryRefetch();
    } catch (error: any) {
      // Rollback the optimistic update in case of error
      setFollowedUsers((prev) => ({
        ...prev,
        [userId]: isCurrentlyFollowing,
      }));
      toast.error(data?.error || "Failed to follow/unfollow");
    }
  };

  const dispatch = useAppDispatch();
  const handleUsernameClick = (userId: string) => {
    setSelectedUserId(userId);
    // Cookies.set("user_id",userId)
    dispatch(setUserId(userId));
    router.push("/Profile");
  };

  return (
    <div
      className="rounded-2xl px-4 mx-2 sm:mx-0 py-4"
      style={{ boxShadow: "0px 1.22px 14.55px 0px rgba(0, 0, 0, 0.06)" }}
    >
      <div className="flex justify-between">
        <h2 className="text-[#000000] font-gilroy_bold font-semibold text-lg pb-2">
          <TextTranslate text="Discover New People"/>
        </h2>
      </div>

      {isLoading ? (
        <>
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex justify-between items-center py-2 animate-pulse"
            >
              <div className="flex gap-3">
                <div className="h-12 w-12 bg-gray-300 rounded-full" />
                <div className="flex flex-col gap-2 pt-2.5">
                  <div className="h-2 w-28 bg-gray-300 rounded" />
                  <div className="h-2 w-20 bg-gray-200 rounded" />
                </div>
              </div>
              <div className="h-5 w-[75px] rounded-xl bg-gray-300" />
            </div>
          ))}
        </>
      ) : (
        <>
          {UsersData?.tag_users.slice(0, 8).map((user) => (
            <div
              key={user.user_id}
              className="flex justify-between items-center py-2"
            >
              <div className="flex gap-3">
                <img
                  src={user.profile_pic || ""}
                  alt="Profile Image"
                  className="profileimageborderocolor h-12 w-12 object-cover rounded-full"
                  width={128}
                  height={128}
                />

                <div className="place-items-start py-1">
                  <h2
                    className="text-[#000000] font-medium text-base font-gilroy_regular cursor-pointer"
                    onClick={() => handleUsernameClick(user.user_id)}
                  >
                    {user.first_name} {user.last_name}
                  </h2>
                  <h2
                    className="text-[#747474] font-gilroy_md text-xs"
                    onClick={() => handleUsernameClick(user.user_id)}
                  >
                    {user.username}
                  </h2>
                </div>
              </div>

              {/* Follow Button - Changes to "Following" if user is already followed */}
              <button
                className={`rounded-xl font-gilroy_md text-xs h-fit w-[75px] py-1.5 px-0.5 transition-all duration-300 ${
                  !followedUsers[user.user_id] ? "bg-gradient-custom" : ""
                }
              ${
                followedUsers[user.user_id]
                  ? "text-[#000000] bg-transparent border border-borderCustom"
                  : "text-white hover:opacity-90"
              }
            `}
                onClick={() => handleFollow(user.user_id)}
              >
                {followedUsers[user.user_id] ? <TextTranslate text="Following"/> : <TextTranslate text="Follow"/>}
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default Discover;

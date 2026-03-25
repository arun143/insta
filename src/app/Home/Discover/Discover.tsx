"use client";
import React, { useEffect, useState } from "react";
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
    isLoading,
  } = useGetAllUsersQuery({ token: token || "" }); 
  
  const { data: FollowingData, refetch: refetchFollowing } =
    useGetMyAllFollowingQuery({ token: token || "" });

  const { refetch: StoryRefetch } = useGetAllStoryQuery({
    token: token || "",
  });

  const { data, postData } = useApiPost();

  const [followedUsers, setFollowedUsers] = useState<{
    [key: string]: boolean;
  }>({});
  const router = useRouter();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (FollowingData?.follower) {
      const followedUserIds = FollowingData.follower.reduce(
        (account, follow) => {
          account[follow.follow_user_id] = true; 
          return account;
        },
        {} as { [key: string]: boolean }
      );

      setFollowedUsers(followedUserIds);
    }
  }, [FollowingData]);

  const handleFollow = async (userId: string) => {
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
      setFollowedUsers((prev) => ({
        ...prev,
        [userId]: isCurrentlyFollowing,
      }));
      toast.error(data?.error || "Failed to follow/unfollow");
    }
  };

  const handleUsernameClick = (userId: string) => {
    dispatch(setUserId(userId));
    router.push("/Profile");
  };

  return (
    <div
      className="rounded-[10px] px-4 mx-2 sm:mx-0 py-4 bg-[var(--bg-primary)] dark:border  dark:border-[color-mix(in_srgb,var(--border-color),white_07%)] transition-colors duration-200"
      style={{ 
          boxShadow: "0px 4px 20px 0px rgba(0, 0, 0, 0.08), 0px 0px 10px 0px rgba(255, 255, 255, 0.02)" 
        }}  >
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-[var(--text-primary)] font-gilroy_bold font-semibold text-lg">
          <TextTranslate text="Discover New People"/>
        </h2>
      </div>

      {isLoading ? (
        <div className="space-y-1">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex justify-between items-center py-2 animate-pulse"
            >
              <div className="flex gap-3 items-center">
                <div className="h-11 w-11 bg-[var(--border-color)] rounded-full opacity-20" />
                <div className="space-y-2">
                  <div className="h-3 w-28 bg-[var(--border-color)] rounded opacity-20" />
                  <div className="h-2 w-20 bg-[var(--border-color)] rounded opacity-10" />
                </div>
              </div>
              <div className="h-8 w-[75px] rounded-xl bg-[var(--border-color)] opacity-20" />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col">
          {UsersData?.tag_users?.slice(0, 8).map((user) => (
            <div
              key={user.user_id}
              className="flex justify-between items-center py-2 group"
            >
              <div className="flex gap-3 items-center">
                <img
                  src={user.profile_pic || "/assets/ProfilePicRounded"}
                  alt="Profile"
                  className="h-11 w-11 object-cover rounded-full border border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)]"
                  width={128}
                  height={128}
                />

                <div className="flex flex-col text-left">
                  <h2
                    className="text-[var(--text-primary)] font-medium text-sm font-gilroy_semibold cursor-pointer hover:underline underline-offset-2"
                    onClick={() => handleUsernameClick(user.user_id)}
                  >
                    {user.first_name} {user.last_name}
                  </h2>
                  <h3
                    className="text-[var(--text-secondary)] font-gilroy_md text-xs cursor-pointer "
                    onClick={() => handleUsernameClick(user.user_id)}
                  >
                    @{user.username}
                  </h3>
                </div>
              </div>

              <button
                className={`rounded-xl font-gilroy_semibold text-[12px] h-fit w-[80px] py-1.5  transition-all duration-300 active:scale-95 ${
                  !followedUsers[user.user_id] 
                    ? "bg-gradient-custom text-white  hover:opacity-90 border border-transparent" 
                    : "text-[#341F60] dark:text-[var(--text-primary)] bg-transparent border border-[#341F60] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)]"
                }`}
                onClick={() => handleFollow(user.user_id)}
              >
                {followedUsers[user.user_id] ? (
                  <TextTranslate text="Following"/>
                ) : (
                  <TextTranslate text="Follow"/>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Discover;
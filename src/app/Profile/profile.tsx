"use client";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Post from "./Post/Post";
import Reel from "./Reels/Reels";
import Tag from "./TaggedPost/TaggedPost";
import "./style.css";
import { useGetUserProfileDetailsQuery } from "../store/api/GetUserProfileDetails";
import Cookies from "js-cookie";
import Highlight from "./Highlight/Highlight";
import useApiPost from "../hooks/postData";
import { useGetMyAllPostQuery } from "../store/api/GetMyAllPost";
import Followers from "./SecondUserProfile/SecondUserFollowers";
import Following from "./SecondUserProfile/SecondUserFollowing";
import MyFollowers from "./MyFollowers";
import MyFollowing from "./MyFollowing";
import ReportProfile from "./ReportProfile";
import { useGetMyAllReelsQuery } from "../store/api/GetMyAllReels";
import { useGetMyAllTagPostQuery } from "../store/api/GetAllMyTagPost";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import { useRouter } from "next/navigation";
import { setNewUser } from "../store/Slice/NewUserChatSlice";
import RoundedShimmer from "../components/RoundedShimmer";
import toast from "react-hot-toast";
import TextTranslate from "../utils/TextTranslate";
import { setFollowingCount } from "../store/Slice/MyFollowingSlice";
import { useParams } from "next/navigation";
// React Icons
import { BsBookmark, BsBookmarkFill, BsGrid3X3, BsGrid3X3GapFill, BsPersonSquare } from "react-icons/bs";
import { BiMoviePlay } from "react-icons/bi";
import { FiSettings } from "react-icons/fi";
import { showErrorToast } from "../components/Toast/ErrorToast";
import { useGetAllUsersQuery } from "../store/api/AllUsersList";
import { setViewedUserId } from "../store/Slice/ViewedUserSlice";
import { showSuccessToast } from "../components/Toast/SuccessToast";
import { setUserId } from "../store/Slice/SetUserIdForChatOpen";
function ProfilePage() {
  const token = Cookies.get("Snapta_auth_token");
  const MyUserId = Number(Cookies.get("USERID"));
  
  const { postData } = useApiPost();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const params = useParams();
  
  const usernameFromUrl = params?.username as string | undefined;

  const { data: UserData, isLoading, refetch: refetchMe } = useGetUserProfileDetailsQuery({ token: token || "" });
  const user_profile = UserData?.user_data;
  
  const { data: UsersListData, refetch: refetchUsersList } = useGetAllUsersQuery({ token: token || "" });

  const [Loading, setLoading] = useState(false);
  const [allPosts, setAllPosts] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"post" | "reel" | "tag">("post");
  
  const [isFollowing, setIsFollowing] = useState(false);
  const [targetUserId, setTargetUserId] = useState<string | null>(null);
  const [openReport, setOpenReport] = useState<{ [key: string]: boolean }>({});
  const reportRef = useRef<HTMLDivElement>(null);

  const isOwnProfile = !usernameFromUrl || (user_profile?.username === usernameFromUrl);

  // Listen for profile update events
useEffect(() => {
  const handleProfileUpdate = (event: CustomEvent) => {
    const type = event?.detail?.type;

    // ✅ ONLY handle updates coming from OTHER components (like modal)
    if (event?.detail?.source === "external") {
      if (type === "follow" || type === "unfollow") {
        setAllPosts((prev: any) => {
          if (!prev) return prev;

          const isUnfollow = type === "unfollow";

          return {
            ...prev,
            is_followers: isUnfollow ? "0" : "1",
            followers: isUnfollow
              ? Number(prev.followers) - 1
              : Number(prev.followers) + 1,
          };
        });
      }
    }
  };

  window.addEventListener("profileUpdated", handleProfileUpdate as EventListener);
  return () => {
    window.removeEventListener("profileUpdated", handleProfileUpdate as EventListener);
  };
}, []);
  const fetchProfileData = async (userId: string) => {
    setLoading(true);
    try {
      const response = await postData("/second_user_profile", { to_user_id: userId });
      setAllPosts(response?.user_data);
      if (response?.user_data?.is_followers === "1" || response?.user_data?.is_followers === "0") {
        setIsFollowing(response.user_data.is_followers === "1");
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

 const handleProfile = async () => {
  if (isOwnProfile) {
    if (user_profile) {
      setAllPosts(user_profile);
      dispatch(setViewedUserId(null));
      dispatch(setUserId(String(MyUserId))); // Set own user ID in Redux
      setIsFollowing(false);
      setTargetUserId(null);
    }
    return;
  }

  if (UsersListData?.tag_users && usernameFromUrl) {
    const foundUser = UsersListData.tag_users.find(
      (u: any) => u.username === usernameFromUrl
    );

    if (!foundUser) {
      if (UsersListData?.tag_users?.length > 0) {
        showErrorToast("User not found");
      }
      return;
    }

    setTargetUserId(foundUser.user_id);
    dispatch(setUserId(foundUser.user_id)); // ✅ Set the viewed user's ID in Redux
    await fetchProfileData(foundUser.user_id);
    dispatch(setViewedUserId(foundUser.user_id));
  }
};

  useEffect(() => {
    handleProfile();
  }, [usernameFromUrl, UsersListData, user_profile]);

  const followingCount = useAppSelector((state) => state.following.followingCount);
  useEffect(() => {
    if (user_profile?.following !== undefined) {
      dispatch(setFollowingCount(Number(user_profile?.following)));
    }
  }, [user_profile?.following, dispatch]);

  const { data: MyPostData, refetch: refetchMyPosts } = useGetMyAllPostQuery({ token: token || "" });
  const { data: MyReelData, refetch: refetchMyReels } = useGetMyAllReelsQuery({ token: token || "" });
  const { data: MyTagPost, refetch: refetchMyTags } = useGetMyAllTagPostQuery({ token: token || "" });

  const [openFollower, setOpenFollower] = useState(false);
  const [openFollowing, setOpenFollowing] = useState(false);
  const [openMyFollowing, setOpenMyFollowing] = useState(false);
  const [openMyFollower, setOpenMyFollower] = useState(false);

  // Handle follow/unfollow with complete API call
 const handleFollowToggle = async () => {
  const userIdToFollow = targetUserId || allPosts?.user_id;

  if (!userIdToFollow) {
    showErrorToast("User ID not found");
    return;
  }

  const wasFollowing = allPosts?.is_followers === "1";

  // ✅ Optimistic UI update (instant, no flicker)
  setIsFollowing(!wasFollowing);
  setAllPosts((prev: any) => ({
    ...prev,
    is_followers: wasFollowing ? "0" : "1",
    followers: wasFollowing
      ? Number(prev.followers) - 1
      : Number(prev.followers) + 1,
  }));

  try {
    const response = await postData("/follow", { to_user: userIdToFollow });

    if (response?.message) {
      showSuccessToast(
        wasFollowing ? "Unfollowed successfully" : "Following successfully"
      );
    }

    // ✅ ONLY notify, don't refetch
    window.dispatchEvent(
      new CustomEvent("profileUpdated", {
        detail: { type: wasFollowing ? "unfollow" : "follow" },
      })
    );

  } catch (error) {
    // ❌ rollback if API fails
    setIsFollowing(wasFollowing);
    setAllPosts((prev: any) => ({
      ...prev,
      is_followers: wasFollowing ? "1" : "0",
      followers: wasFollowing
        ? Number(prev.followers) + 1
        : Number(prev.followers) - 1,
    }));

    showErrorToast("Something went wrong!");
  }
};

  // Handle message button click
  const handleMessageOpen = (user: any) => {
    dispatch(setNewUser(user));
    localStorage.setItem("snapta_new_user", JSON.stringify(user));
    router.push("/Message");
  };

  // Toggle report popup
 const toggleReport = (userId: string, event?: React.MouseEvent) => {
  if (event) {
    event.stopPropagation();
  }
  setOpenReport((prev) => ({
    ...prev,
    [userId]: !prev[userId],
  }));
};

  // Close report popup when clicking outside
useEffect(() => {
  const handleClickOutside = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    const isDotButton = target.closest('.three-dots-button');
    
    // Don't close if clicking on the three dots button
    if (isDotButton) {
      return;
    }
    
    // Close the report menu if clicking outside
    if (reportRef.current && !reportRef.current.contains(event.target as Node)) {
      setOpenReport({});
    }
  };
  
  document.addEventListener("mousedown", handleClickOutside);
  return () => document.removeEventListener("mousedown", handleClickOutside);
}, []);

  if (isLoading || Loading) return (
    <div className="py-60 flex justify-center bg-[var(--bg-primary)]">
      <Image src="/assets/Loader.gif" alt="loader" height={50} width={50} />
    </div>
  );

  const currentProfile = allPosts;

  if (!currentProfile && !isOwnProfile) {
    return (
      <div className="py-60 flex justify-center">
        <Image src="/assets/Loader.gif" alt="loader" height={50} width={50} />
      </div>
    );
  }

  const profileToShow = isOwnProfile ? user_profile : currentProfile;

  if (!profileToShow) {
    return (
      <div className="py-60 flex justify-center">
        <Image src="/assets/Loader.gif" alt="loader" height={50} width={50} />
      </div>
    );
  }

  return (
    <div className="bg-[var(--bg-primary)] min-h-screen transition-colors duration-300 w-full pt-14 md:pt-12">
      <div className="max-w-[1200px] mx-auto px-4 md:px-10">

        <header className="flex flex-col md:flex-row items-center md:items-center gap-8 md:gap-10 mb-8 pb-8 relative">
          <div className="flex-shrink-0 relative">
            <div className="w-[150px] h-[150px] md:w-[190px] md:h-[190px] rounded-full border border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] overflow-hidden">
              {isLoading ? (
                <RoundedShimmer />
              ) : (
                <img
                  src={profileToShow?.profile_pic || "/assets/ProfilePic.png"}
                  alt="profile"
                  className="rounded-full w-full h-full object-cover"
                />
              )}
            </div>
          </div>

          <div className="flex flex-col flex-grow text-center md:text-left pt-2">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <h2 className="text-[24px] md:text-[28px] font-gilroy_md text-[var(--text-primary)]">
                {profileToShow?.username}
              </h2>
              {isOwnProfile && (
                <button className="p-2 text-[var(--text-primary)] hidden md:block">
                </button>
              )}
            </div>
            <p className="font-gilroy_bold text-[16px] text-[var(--text-secondary)] mb-2 -mt-1">
              {profileToShow?.first_name} {profileToShow?.last_name}
            </p>
            <div className="flex justify-center md:justify-start gap-8 md:gap-8 mb-3">
              <div className="flex gap-1 items-center">
                <span className="font-gilroy_bold text-[var(--text-primary)] text-[14px] md:text-[16px]">
                  {isOwnProfile ? MyPostData?.post?.length : profileToShow?.total_posts || 0}
                </span>
                <span className="text-[var(--text-primary)] text-[14px] md:text-[16px] font-gilroy_regular">posts</span>
              </div>
              <button
                onClick={() => isOwnProfile ? setOpenMyFollower(true) : setOpenFollower(true)}
                className="flex gap-1 items-center hover:opacity-70 transition-opacity"
              >
                <span className="font-gilroy_bold text-[var(--text-primary)] text-[14px] md:text-[16px]">{profileToShow?.followers}</span>
                <span className="text-[var(--text-primary)] text-[14px] md:text-[16px] font-gilroy_regular">followers</span>
              </button>
              <button
                onClick={() => isOwnProfile ? setOpenMyFollowing(true) : setOpenFollowing(true)}
                className="flex gap-1 items-center hover:opacity-70 transition-opacity"
              >
                <span className="font-gilroy_bold text-[var(--text-primary)] text-[14px] md:text-[16px]">
                  {isOwnProfile ? followingCount : profileToShow?.following}
                </span>
                <span className="text-[var(--text-primary)] text-[14px] md:text-[16px] font-gilroy_regular">following</span>
              </button>
            </div>

            <div className="mb-6">
              <p className="font-gilroy_regular text-[15px] text-[var(--text-primary)] leading-normal max-w-[500px] whitespace-pre-wrap mx-auto md:mx-0">
                {profileToShow?.bio}
              </p>
            </div>

            <div className="flex items-center justify-center md:justify-start gap-3">
              {isOwnProfile ? (
                <button
                  onClick={() => router.push(`/Profile${usernameFromUrl ? `/${usernameFromUrl}` : ""}?edit=true`)}
                  className="bg-[var(--bg-secondary)] hover:bg-[var(--border-color)] transition-colors text-[var(--text-primary)] border border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] px-12 xl:px-20 py-2 rounded-lg text-sm font-gilroy_bold w-full md:w-auto"
                >
                  <TextTranslate text="Edit Profile" />
                </button>
              ) : (
                <>
                  <button
                    onClick={handleFollowToggle}
                    className={`px-12 xl:px-20 py-2 rounded-lg text-sm font-gilroy_bold w-full md:w-auto transition-all border border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] ${
                      profileToShow?.is_followers === "1" 
                        ? "bg-[var(--bg-secondary)] text-[var(--text-primary)]" 
                        : "bg-gradient-custom text-white"
                    }`}
                  >
                    {profileToShow?.is_followers === "1" ? (
                      <TextTranslate text="Following" />
                    ) : (
                      <TextTranslate text="Follow" />
                    )}
                  </button>
                  <button
                    onClick={() => handleMessageOpen(profileToShow)}
                    className="bg-[var(--bg-secondary)] hover:bg-[var(--border-color)] transition-colors text-[var(--text-primary)] border border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] px-12 xl:px-20 py-2 rounded-lg text-sm font-gilroy_bold w-full md:w-auto"
                  >
                    <TextTranslate text="Message" />
                  </button>
                </>
              )}
            </div>
          </div>

         {!isOwnProfile && targetUserId && (
  <div className="absolute top-0 right-0 md:top-4 md:right-4">
    <button
      className="p-2 rounded-full hover:bg-white/10 transition-all"
      onClick={(e) => {
        e.stopPropagation();
        toggleReport(targetUserId);
      }}
    >
      <img src="/assets/dots.png" className="w-6 h-6 img-theme" />
    </button>
    
    {openReport[targetUserId] && (
      <div
        ref={reportRef}
        className="absolute right-0 top-12 z-[999] bg-[var(--modal-color)] border border-[var(--border-color)] shadow-xl rounded-xl p-2 w-48 animate-in fade-in zoom-in duration-200"
      >
        <ReportProfile
  userId={targetUserId}
  userName={profileToShow?.username}
 
/>
      </div>
    )}
  </div>
)}
        </header>

        <div className="border-b border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] -mt-8 w-full">
          <div className="flex justify-center gap-12 md:gap-20 ">
            
            <button
              onClick={() => setActiveTab("post")}
              className={`flex items-center justify-center py-4 px-8 transition-all border-b-[2px]  ${
                activeTab === "post"
                  ? "text-[var(--text-primary)] border-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] border-transparent opacity-50"
              }`}
            >
              <BsGrid3X3GapFill size={22} />
            </button>

            <button
              onClick={() => setActiveTab("reel")}
              className={`flex items-center justify-center py-4 px-8 transition-all border-b-[2px]  ${
                activeTab === "reel"
                  ? "text-[var(--text-primary)] border-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] border-transparent opacity-50"
              }`}
            >
              <BsBookmarkFill size={22} />
            </button>

            <button
              onClick={() => setActiveTab("tag")}
              className={`flex items-center justify-center py-4 px-8 transition-all border-b-[2px]  ${
                activeTab === "tag"
                  ? "text-[var(--text-primary)] border-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] border-transparent opacity-50"
              }`}
            >
              <BsPersonSquare size={22} />
            </button>

          </div>
        </div>

        <div className="w-full pt-6">
          {activeTab === "post" && <Post />}
          {activeTab === "reel" && <Reel />}
          {activeTab === "tag" && <Tag />}
        </div>
      </div>

      {openFollower && <Followers onClose={() => setOpenFollower(false)} />}
      {openFollowing && <Following onClose={() => setOpenFollowing(false)} />}
      {openMyFollower && <MyFollowers onClose={() => setOpenMyFollower(false)} />}
      {openMyFollowing && <MyFollowing onClose={() => setOpenMyFollowing(false)} />}
    </div>
  );
}

export default ProfilePage;
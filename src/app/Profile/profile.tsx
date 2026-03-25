"use client";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Profile from "../../../public/assets/ProfilePic.png";
import ProfilePic from "../../../public/assets/ProfilePicRounded.png";
import Post from "./Post/Post";
import Reel from "./Reels/Reels";
import Tag from "./TaggedPost/TaggedPost";
import "./style.css";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "../Home/Story/StoryCarousel.css";
import { useGetUserProfileDetailsQuery } from "../store/api/GetUserProfileDetails";
import Cookies from "js-cookie";
import Highlight from "./Highlight/Highlight";
import useApiPost from "../hooks/postData";
import { useGetMyAllPostQuery } from "../store/api/GetMyAllPost";
import Followers from "./SecondUserProfile/SecondUserFollowers";
import Following from "./SecondUserProfile/SecondUserFollowing";
import EditProfile from "./Edit_Profile";
import MyFollowers from "./MyFollowers";
import MyFollowing from "./MyFollowing";
import ReportProfile from "./ReportProfile";
import { useGetMyAllReelsQuery } from "../store/api/GetMyAllReels";
import { useGetMyAllTagPostQuery } from "../store/api/GetAllMyTagPost";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import { useGetMyAllFollowingQuery } from "../store/api/GetMyFollowing";
import { setUserId } from "../store/Slice/storeMyUserId";
import { useRouter } from "next/navigation";
import { setSelectedUser } from "../store/Slice/chatSlice";
import { setNewUser } from "../store/Slice/NewUserChatSlice";
import RoundedShimmer from "../components/RoundedShimmer";
import toast from "react-hot-toast";
import TextTranslate from "../utils/TextTranslate";
import { setFollowingCount } from "../store/Slice/MyFollowingSlice";

function ProfilePage() {
  const token = Cookies.get("Snapta_auth_token");
  // const userId = Cookies.get("user_id");
  const userId = useAppSelector((state) => state.userid.userId);
  console.log("User Id @#12 ", userId);
  const [followedUsers, setFollowedUsers] = useState<{
    [key: string]: boolean;
  }>({});
  const { data, error, loading, postData } = useApiPost();
  const {
    data: UserData,
    refetch,
    isLoading,
  } = useGetUserProfileDetailsQuery({ token: token || "" });
  const user_profile = UserData?.user_data;
  const router = useRouter();
  const dispatch = useAppDispatch();

  //To open Message page on Message button click
  // const handleMessageOpen = (user:string) => {
  //   dispatch(setnewUserId(user))
  //   router.push('/Message')
  // }

  // When opening message
  const handleMessageOpen = (user) => {
    // Save to Redux
    dispatch(setNewUser(user));
    // Save to localStorage
    localStorage.setItem("snapta_new_user", JSON.stringify(user));
    // Navigate to Message
    router.push("/Message");
  };

  const [Loading, setLoading] = useState(false);
  const [allPosts, setAllPosts] = useState(null);
  const handleProfile = async () => {
    setLoading(true);
    if (!userId) return;
    try {
      const response = await postData("/second_user_profile", {
        to_user_id: userId,
      });
      console.log("User profile data", response);
      setAllPosts(response?.user_data);
      // set state to render data...
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleProfile();
  }, [userId]); // run when userId becomes available

  // const allPosts = data?.user_data;
  console.log("Data 1111 apii 5555", allPosts);

  // To follow user
  const [isFollowing, setIsFollowing] = useState(false);

  // Initialize follow state on mount only
  useEffect(() => {
    if (allPosts?.is_followers === "1" || allPosts?.is_followers === "0") {
      setIsFollowing(allPosts.is_followers === "1");
    }
  }, []);

  const followingCount = useAppSelector((state) => state.following.followingCount);
  console.log("Following Count @#$12",followingCount)

  useEffect(() => {
    if (user_profile?.following !== undefined) {
      dispatch(setFollowingCount(Number(user_profile?.following)));
    }
  }, [user_profile?.following]);

  const handleFollowToggle = async () => {
    setIsFollowing((prev) => !prev);

    // Optimistically update `allPosts.is_followers` to reflect button state
    setAllPosts((prev: any) => ({
      ...prev,
      is_followers: prev?.is_followers === "1" ? "0" : "1",
      followers:
        prev?.is_followers === "1" ? prev.followers - 1 : prev.followers + 1,
    }));

    try {
      await postData("/follow", { to_user: userId });
    } catch (err) {
      // Revert on error
      setIsFollowing((prev) => !prev);
      setAllPosts((prev: any) => ({
        ...prev,
        is_followers: prev?.is_followers === "1" ? "0" : "1", // revert
        followers:
          prev?.is_followers === "1" ? prev.followers + 1 : prev.followers - 1,
      }));
      toast.error("Something went wrong!");
    }
  };

  console.log("All Posts @#$123", allPosts);

  const [activeTab, setActiveTab] = useState<"post" | "reel" | "tag">("post");

  const sliderRef = useRef<Slider | null>(null);
  const [openFollower, setOpenFollower] = useState(false);
  const [openFollowing, setOpenFollowing] = useState(false);
  const [openMyFollowing, setOpenMyFollowing] = useState(false);
  const [openMyFollower, setOpenMyFollower] = useState(false);
  const [editProfile, openEditProfile] = useState(false);
  const [openReport, setOpenReport] = useState<{ [key: string]: boolean }>({});
  const MyUserId = Number(Cookies.get("USERID"));

  // To close the Report Unfollow and Block div
  const reportRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        reportRef.current &&
        !reportRef.current.contains(event.target as Node)
      ) {
        setOpenReport({});
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

useEffect(() => {
  const handleUpdate = () => {
    // 🔥 Refetch latest profile data
    refetch();
    handleProfile(); // for second user data if needed
  };

  window.addEventListener("profileUpdated", handleUpdate);

  return () => {
    window.removeEventListener("profileUpdated", handleUpdate);
  };
}, []);

  // For cover image of my post getting all the first post data
  const { data: MyPostData } = useGetMyAllPostQuery({ token: token || "" });
  const { data: MyReelData } = useGetMyAllReelsQuery({ token: token || "" });
  const { data: MyTagPost } = useGetMyAllTagPostQuery({ token: token || "" });

  const myFirstReelThumbnail =
    MyReelData?.reels?.map((reel) => reel.video?.[0]?.reel_video_thumbnail) ||
    [];
  console.log("All My Reels", myFirstReelThumbnail[0]);

  const myFirstPost = MyPostData?.post.map((post) => post.image[0].url) || [];
  console.log("All My Post", myFirstPost[0]);

  const toggleReport = (userId: string) => {
    setOpenReport((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  };
  
  if (isLoading) return (
    <div className="py-60 flex justify-center bg-[var(--bg-primary)]">
      <Image src="/assets/Loader.gif" alt="loader" height={50} width={50} />
    </div>
  );

  return (
    <>
      {!userId || userId === MyUserId ? (
        <div className="flex flex-col items-center bg-[var(--bg-primary)] min-h-screen transition-colors duration-300 w-full overflow-x-hidden">
          <div className="relative w-full max-w-[1050px] mx-auto">
            {/* Cover Image */}
                      <div className="relative w-full md:h-[300px] h-[220px]">
  <img
    src="/assets/Profile_Background.png"
    className="absolute w-full h-full object-cover dark:hidden"
    alt="Profile Background"
  />
  <div className="absolute inset-0 h-28 dark:hidden">
    <img
      src="/assets/Profile_Shadow.png"
      className="absolute inset-[-2] opacity-80"
      alt=""
    />
  </div>
</div>

            {/* Top-left Name Label */}
            {/* <p className="absolute top-14 sm:top-8 left-2 md:left-2 font-semibold font-gilroy_semibold text-base items-center text-[var(--text-primary)]">
              {user_profile?.first_name} {user_profile?.last_name}
            </p> */}

            {/* Profile Picture & Details */}
            <div className="absolute sm:bottom-5 bottom-[-50px] w-full flex flex-col items-center">
              <div className="flex items-center justify-around w-full sm:px-24">
                <button
                  className="text-center group"
                  onClick={() => setOpenMyFollower(true)}
                >
                  <p className="text-[var(--text-primary)] font-gilroy_md font-semibold text-lg">
                    {user_profile?.followers}
                  </p>
                  <p className="text-[var(--text-primary)] opacity-70 group-hover:opacity-100 font-gilroy_md text-base font-semibold">
                    <TextTranslate text="Followers" />
                  </p>
                </button>

                <div className="w-[130px] h-[130px] bg-[var(--modal-color)] rounded-full flex items-center justify-center shadow-lg border border-[var(--border-color)]">
                  {isLoading ? (
                    <div className="w-28 h-28 rounded-full">
                      <RoundedShimmer />
                    </div>
                  ) : (
                    <img
                  src={`${user_profile?.profile_pic}?t=${Date.now()}`}
                      width={100}
                      height={100}
                      alt="profile"
                      className="rounded-full w-32 h-32 object-cover"
                    />
                  )}
                </div>

                <button
                  className="text-center group"
                  onClick={() => setOpenMyFollowing(true)}
                >
                  <p className="text-[var(--text-primary)] font-gilroy_md font-semibold text-lg">
                    {followingCount}
                  </p>
                  <p className="text-[var(--text-primary)] opacity-70 group-hover:opacity-100 font-gilroy_md text-base font-semibold">
                    <TextTranslate text="Following" />
                  </p>
                </button>
              </div>

              <p className="sm:mt-4 font-semibold text-lg font-gilroy_semibold text-center text-[var(--text-primary)]">
                {user_profile?.username}
              </p>
            </div>
          </div>
          
          <div className=" text-center mt-16 sm:mt-0 w-full max-w-[1050px]">
            <p className="font-gilroy_regular text-base text-[var(--text-secondary)] mx-auto sm:w-[400px] px-4 pb-3">
              {user_profile?.bio}
            </p>
          </div>

         <div className=" flex justify-center w-full">
  <button
    className="font-medium rounded-lg py-1.5 px-8 font-gilroy_regular text-[15px] text-custom bg-[var(--modal-color)] hover:opacity-80 transition-all border border-[var(--border-color)]"
    onClick={() => openEditProfile(true)}
  >
    <TextTranslate text="Edit Profile" />
  </button>
</div>
          
          <div className="w-full flex justify-center max-w-[1050px]">
            <Highlight />
          </div>

          <div className="flex justify-around w-full max-w-[1050px] border-b border-[var(--border-color)] relative">
            <button
              onClick={() => setActiveTab("post")}
              className={`relative text-base font-semibold px-6 py-2 transition-all ${
                activeTab === "post" ? "text-custom" : "text-[var(--text-secondary)]"
              }`}
            >
              <TextTranslate text="Posts" />({MyPostData?.post.length})
              {activeTab === "post" && (
                <span className="absolute left-1/2 -translate-x-1/2 bottom-0 w-20 h-[2px] bg-custom rounded-t-lg"></span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("reel")}
              className={`relative text-base font-semibold px-6 py-2 transition-all ${
                activeTab === "reel" ? "text-custom" : "text-[var(--text-secondary)]"
              }`}
            >
              <TextTranslate text="Reels" />({MyReelData?.reels.length})
              {activeTab === "reel" && (
                <span className="absolute left-1/2 -translate-x-1/2 bottom-0 w-20 h-[2px] bg-custom rounded-t-lg"></span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("tag")}
              className={`relative text-base font-semibold px-6 py-2 transition-all ${
                activeTab === "tag" ? "text-custom" : "text-[var(--text-secondary)]"
              }`}
            >
              <TextTranslate text="Tag" />({MyTagPost?.post.length})
              {activeTab === "tag" && (
                <span className="absolute left-1/2 -translate-x-1/2 bottom-0 w-20 h-[2px] bg-custom rounded-t-lg"></span>
              )}
            </button>
          </div>

          {/* Updated Content Area for Responsiveness */}
          <div className="w-full max-w-[1050px]">
            {activeTab === "post" && <Post />}
            {activeTab === "reel" && <Reel />}
            {activeTab === "tag" && <Tag />}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center bg-[var(--bg-primary)] min-h-screen transition-colors duration-300 w-full overflow-x-hidden">
          <div className="relative w-full max-w-[1050px] mx-auto">
            {/* Cover Image */}
           <div className="relative w-full md:h-[300px] h-[220px]">
  <img
    src="/assets/Profile_Background.png"
    className="absolute w-full h-full object-cover dark:hidden"
    alt="Profile Background"
  />
  <div className="absolute inset-0 h-28 dark:hidden">
    <img
      src="/assets/Profile_Shadow.png"
      className="absolute inset-[-2] opacity-80"
      alt=""
    />
  </div>
</div>

            {/* Top-left Name Label */}
            {!Loading && (
              <p className="absolute sm:top-8 sm:left-4 top-[40%] left-1/2 transform -translate-x-1/2 sm:translate-x-0 font-semibold font-gilroy_semibold text-base items-center text-[var(--text-primary)]">
                {allPosts?.first_name} {allPosts?.last_name}
              </p>
            )}

            <div>
              <button
                className="absolute top-8 right-10 p-2 rounded-full hover:bg-white/20 transition-all"
                onClick={() => toggleReport(userId)}
              >
                <img src="/assets/dots.png" className="w-6 h-6 img-theme" />
              </button>
              {openReport[userId] && (
                <div
                  ref={reportRef}
                  className="absolute right-3 top-16 z-[999] bg-[var(--modal-color)] border border-[var(--border-color)] shadow-xl rounded-xl p-2 w-48 animate-in fade-in zoom-in duration-200"
                >
                  <ReportProfile
                    userId={userId}
                    userName={allPosts?.username}
                  />
                </div>
              )}
            </div>

            {/* Profile Picture & Details */}
            <div className="absolute sm:bottom-5 bottom-[-50px] w-full flex flex-col items-center">
              <div className="flex items-center justify-around w-full sm:px-24">
                <button
                  className="text-center group"
                  onClick={() => setOpenFollower(true)}
                >
                  {!Loading && (
                    <p className="text-[var(--text-primary)] font-gilroy_md font-semibold text-lg">
                      {allPosts?.followers}
                    </p>
                  )}
                  <p className="text-[var(--text-primary)] opacity-70 font-gilroy_md text-base font-medium">
                    <TextTranslate text="Followers" />
                  </p>
                </button>

                <div className="w-32 h-32 bg-[var(--modal-color)] border border-[var(--border-color)] rounded-full flex items-center justify-center shadow-lg">
                  {Loading ? (
                    <div className="w-28 h-28 rounded-full">
                      <RoundedShimmer />
                    </div>
                  ) : (
                    <img
                      src={allPosts?.profile_pic}
                      width={100}
                      height={100}
                      alt="profile"
                      className="rounded-full w-28 h-28 object-cover"
                    />
                  )}
                </div>

                <button
                  className="text-center group"
                  onClick={() => setOpenFollowing(true)}
                >
                  {!Loading && (
                    <p className="text-[var(--text-primary)] font-gilroy_md font-semibold text-lg">
                      {allPosts?.following}
                    </p>
                  )}
                  <p className="text-[var(--text-primary)] opacity-70 font-gilroy_md text-base font-medium">
                    <TextTranslate text="Following" />
                  </p>
                </button>
              </div>

              {!Loading && (
                <p className="sm:mt-4 font-semibold text-lg font-gilroy_semibold text-center text-[var(--text-primary)]">
                  {allPosts?.username}
                </p>
              )}
            </div>
          </div>

          <div className=" text-center mt-16 sm:mt-0 w-full max-w-[1050px] px-4">
            {!Loading && (
              <p className="font-gilroy_regular text-base text-[var(--text-secondary)] text-center max-w-[400px] mx-auto">
                {allPosts?.bio}
              </p>
            )}
          </div>

          <div className="flex sm:gap-6 gap-3 py-5 px-4 w-full justify-center max-w-[1050px]">
            {loading ? (
              <>
                <div className="sm:w-[180px] w-[150px] h-[42px] rounded-lg bg-[var(--border-color)] animate-pulse"></div>
                <div className="sm:w-[180px] w-[150px] h-[42px] rounded-lg bg-[var(--border-color)] animate-pulse"></div>
              </>
            ) : (
              <>
                <button
                  className={`sm:w-[180px] w-[150px] rounded-lg font-gilroy_semibold text-base py-2 transition-all border border-[var(--border-color)] ${
                    allPosts?.is_followers === "1" 
                    ? "bg-[var(--modal-color)] text-[var(--text-primary)]" 
                    : "bg-gradient-custom text-white"
                  }`}
                  onClick={() => handleFollowToggle()}
                >
                  {allPosts?.is_followers === "1" ? (
                    <TextTranslate text="Following" />
                  ) : (
                    <TextTranslate text="Follow" />
                  )}
                </button>

                <button
                  className="sm:w-[180px] w-[150px] text-center rounded-lg font-gilroy_semibold text-base py-2 text-[var(--text-primary)] border border-[var(--border-color)] bg-[var(--modal-color)] hover:opacity-80 transition-all"
                  onClick={() => handleMessageOpen(allPosts)}
                >
                  <TextTranslate text="Message" />
                </button>
              </>
            )}
          </div>

          <div className="w-full flex justify-center max-w-[1050px]">
            <Highlight />
          </div>

          {/* Tabs Section - Fixed for Equal Column Distribution */}
          <div className="w-full max-w-[1050px] border-b border-[var(--border-color)]">
            <div className="grid grid-cols-3 w-full">
              <button
                onClick={() => setActiveTab("post")}
                className={`relative text-sm sm:text-base font-semibold py-3 transition-all flex items-center justify-center gap-1 ${
                  activeTab === "post" ? "text-custom" : "text-[var(--text-secondary)]"
                }`}
              >
                <TextTranslate text="Posts" />({allPosts?.total_posts || 0})
                {activeTab === "post" && (
                  <span className="absolute bottom-0 w-full h-[2px] bg-custom rounded-t-lg"></span>
                )}
              </button>

              <button
                onClick={() => setActiveTab("reel")}
                className={`relative text-sm sm:text-base font-semibold py-3 transition-all flex items-center justify-center gap-1 ${
                  activeTab === "reel" ? "text-custom" : "text-[var(--text-secondary)]"
                }`}
              >
                <TextTranslate text="Reels" />({allPosts?.total_reels || 0})
                {activeTab === "reel" && (
                  <span className="absolute bottom-0 w-full h-[2px] bg-custom rounded-t-lg"></span>
                )}
              </button>

              <button
                onClick={() => setActiveTab("tag")}
                className={`relative text-sm sm:text-base font-semibold py-3 transition-all flex items-center justify-center gap-1 ${
                  activeTab === "tag" ? "text-custom" : "text-[var(--text-secondary)]"
                }`}
              >
                <TextTranslate text="Tag" />({allPosts?.total_tags || 0})
                {activeTab === "tag" && (
                  <span className="absolute bottom-0 w-full h-[2px] bg-custom rounded-t-lg"></span>
                )}
              </button>
            </div>
          </div>

          {/* Content Area - Standardized Width */}
          <div className="w-full max-w-[1050px] min-h-[400px]">
            {activeTab === "post" && <Post />}
            {activeTab === "reel" && <Reel />}
            {activeTab === "tag" && <Tag />}
          </div>
        </div>
      )}

      {/* Popups & Modals */}
      {openFollower && <Followers onClose={() => setOpenFollower(false)} />}
      {openFollowing && <Following onClose={() => setOpenFollowing(false)} />}
      {openMyFollower && (
        <MyFollowers onClose={() => setOpenMyFollower(false)} />
      )}
      {openMyFollowing && (
        <MyFollowing onClose={() => setOpenMyFollowing(false)} />
      )}
      {editProfile && (
        <EditProfile
  isOpen={editProfile}
  onClose={() => openEditProfile(false)}
/>
      )}
    </>
  );
}

export default ProfilePage;
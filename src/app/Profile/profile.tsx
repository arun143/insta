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

  // const [post_count, setPostCount] = useState<number>(
  //   parseInt(Cookies.get("post_count") ?? "0", 10)
  // );
  // const [reel_count, setReelCount] = useState<number>(
  //   parseInt(Cookies.get("reel_count") ?? "0", 10)
  // );
  // const [tag_post_count, setTagPostCount] = useState<number>(
  //   parseInt(Cookies.get("tag_post_count") ?? "0", 10)
  // );

  // Poll for cookie changes every second
  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     const newPostCount = parseInt(Cookies.get("post_count") ?? "0", 10);
  //     const newReelCount = parseInt(Cookies.get("reel_count") ?? "0", 10);
  //     const newTagPostCount = parseInt(Cookies.get("tag_post_count") ?? "0", 10);

  //     if (post_count !== newPostCount) setPostCount(newPostCount);
  //     if (reel_count !== newReelCount) setReelCount(newReelCount);
  //     if (tag_post_count !== newTagPostCount) setTagPostCount(newTagPostCount);
  //   }, 1000); // Poll every second

  //   return () => clearInterval(interval);
  // }, [post_count, reel_count, tag_post_count]);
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
    setAllPosts((prev) => ({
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
      setAllPosts((prev) => ({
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
  if (isLoading) return;
  <div className="py-60 flex justify-center">
    <Image src="/assets/Loader.gif" alt="loader" height={50} width={50} />
  </div>;
  return (
    <>
      {!userId || userId === MyUserId ? (
        <div className="flex flex-col 2xl:items-center">
          <div className="relative sm:w-[990px]">
            {/* Cover Image */}
            <div className="relative sm:w-full sm:h-[300px] h-[220px]">
              {/* <!-- Image --> */}
              <img
                src="/assets/Profile_Background.png"
                className="absolute w-full h-full object-cover"
              />

              {/* <!-- Gradient Overlay --> */}
              <div className="absolute inset-0 h-28 ">
                <img
                  src="/assets/Profile_Shadow.png"
                  className="absolute inset-[-2]"
                />
                {/* <img src="/assets/ProfileBackground.png" className='absolute inset-[-2] '/> */}
              </div>
            </div>

            {/* Top-left Name Label */}
            <p className="absolute top-8 left-10   transform -translate-x-1/2 sm:translate-x-0 font-semibold font-gilroy_semibold text-base items-center">
              {user_profile?.first_name} {user_profile?.last_name}
            </p>

            {/* Profile Picture & Details */}
            <div className="absolute sm:bottom-5 bottom-[-50px] w-full flex flex-col items-center">
              {/* Followers - Profile - Following Row */}
              <div className="flex items-center justify-around w-full sm:px-24">
                {/* Followers (Left Side) */}
                <button
                  className="text-center"
                  onClick={() => setOpenMyFollower(true)}
                >
                  <p className="text-[#000000] font-gilroy_md font-semibold text-lg">
                    {user_profile?.followers}
                  </p>
                  <p className="text-[#000000] font-gilroy_md text-base font-semibold">
                    <TextTranslate text="Followers" />
                  </p>
                </button>

                {/* Profile Image (Centered) */}

                <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-lg">
                  {isLoading ? (
                    <>
                      <div className="w-28 h-28 rounded-full">
                        <RoundedShimmer />
                      </div>
                    </>
                  ) : (
                    <>
                      <img
                        src={user_profile?.profile_pic}
                        width={100}
                        height={100}
                        alt="profile"
                        className="rounded-full w-28 h-28"
                      />
                    </>
                  )}
                </div>

                {/* Following (Right Side) */}
                <button
                  className="text-center"
                  onClick={() => setOpenMyFollowing(true)}
                >
                  <p className="text-[#000000] font-gilroy_md font-semibold text-lg">
                    {/* {user_profile?.following} */}
                    {followingCount}
                  </p>
                  <p className="text-[#000000] font-gilroy_md text-base font-semibold">
                    <TextTranslate text="Following" />
                  </p>
                </button>
              </div>

              {/* Name Below Profile Picture */}
              <p className="sm:mt-4 font-semibold text-lg font-gilroy_semibold text-center">
                {user_profile?.username}
              </p>
            </div>
          </div>
          {/* Name & Bio */}
          <div className=" text-center mt-16 sm:mt-0">
            <p className="font-gilroy_regular text-base text-[#272727] sm:w-[400px]">
              {user_profile?.bio}
            </p>
          </div>

          {/* Following and Message button */}
          <div className=" py-5 flex justify-center">
            <button
              className="font-medium gradient-text-border rounded-lg py-2 font-gilroy_regular text-base text-custom"
              onClick={() => openEditProfile(true)}
            >
              <TextTranslate text="Edit Profile" />
            </button>
          </div>
          {/* Highlights */}
          <Highlight />

          {/* Post Reels Tag */}
          <div className="flex justify-around w-full sm:w-[990px] mt-5 border-b border-gray-300 relative">
            {/* Posts Tab */}
            <button
              onClick={() => setActiveTab("post")}
              className={`relative text-base font-semibold px-6 py-2 ${
                activeTab === "post" ? "text-custom" : "text-gray-500"
              }`}
            >
              <TextTranslate text="Posts" />({MyPostData?.post.length})
              {activeTab === "post" && (
                <span className="absolute left-1/2 -translate-x-1/2 bottom-1 w-20 h-[1px] bg-custom rounded-lg"></span>
              )}
            </button>

            {/* Reels Tab */}
            <button
              onClick={() => setActiveTab("reel")}
              className={`relative text-base font-semibold px-6 py-2 ${
                activeTab === "reel" ? "text-custom" : "text-gray-500"
              }`}
            >
              <TextTranslate text="Reels" />({MyReelData?.reels.length})
              {activeTab === "reel" && (
                <span className="absolute left-1/2 -translate-x-1/2 bottom-1 w-20 h-[1px] bg-custom rounded-lg"></span>
              )}
            </button>

            {/* Tag Tab */}
            <button
              onClick={() => setActiveTab("tag")}
              className={`relative text-base font-semibold px-6 py-2 ${
                activeTab === "tag" ? "text-custom" : "text-gray-500"
              }`}
            >
              <TextTranslate text="Tag" />({MyTagPost?.post.length})
              {activeTab === "tag" && (
                <span className="absolute left-1/2 -translate-x-1/2 bottom-1 w-20 h-[1px] bg-custom rounded-lg"></span>
              )}
            </button>
          </div>

          {/* Conditional Rendering Based on Active Tab */}
          <div className="sm:w-[990px]">
            {activeTab === "post" && <Post />}
            {activeTab === "reel" && <Reel />}
            {activeTab === "tag" && <Tag />}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center">
          <div className="relative w-full max-w-[990px] mx-auto">
            {/* Cover Image */}
            <div className="relative w-full sm:h-[300px] h-[220px] ">
              {/* <!-- Image --> */}
              <img
                src="/assets/Profile_Background.png"
                className="absolute w-full h-full object-cover"
              />

              {/* <!-- Gradient Overlay --> */}
              <div className="absolute inset-0 h-28">
                <img
                  src="/assets/Profile_Shadow.png"
                  className="absolute inset-[-2]"
                />
              </div>
            </div>

            {/* Top-left Name Label */}
            {Loading ? (
              <></>
            ) : (
              <>
                <p className="absolute sm:top-8 sm:left-10 top-[40%] left-1/2 transform -translate-x-1/2 sm:translate-x-0 font-semibold font-gilroy_semibold text-base items-center">
                  {allPosts?.first_name} {allPosts?.last_name}
                </p>
              </>
            )}

            <div>
              <button
                className="absolute top-8 right-10 "
                onClick={() => toggleReport(userId)}
              >
                <img src="/assets/dots.png" className="w-6 h-6" />
              </button>
              {openReport[userId] && (
                <div
                  ref={reportRef}
                  className="absolute right-3 top-6 z-10 bg-white shadow-md rounded-lg p-2 w-48"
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
              {/* Followers - Profile - Following Row */}
              <div className="flex items-center justify-around w-full sm:px-24">
                {/* Followers (Left Side) */}
                <button
                  className="text-center"
                  onClick={() => setOpenFollower(true)}
                >
                  {Loading ? (
                    <></>
                  ) : (
                    <>
                      <p className="text-[#000000] font-gilroy_md font-semibold text-lg">
                        {allPosts?.followers}
                      </p>
                    </>
                  )}

                  <p className="text-[#000000] font-gilroy_md text-base font-medium">
                    <TextTranslate text="Followers" />
                  </p>
                </button>

                {/* Profile Image (Centered) */}
                <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-lg">
                  {Loading ? (
                    <>
                      <div className="w-28 h-28 rounded-full">
                        <RoundedShimmer />
                      </div>
                    </>
                  ) : (
                    <>
                      <img
                        src={allPosts?.profile_pic}
                        width={100}
                        height={100}
                        alt="profile"
                        className="rounded-full w-28 h-28"
                      />
                    </>
                  )}
                </div>

                {/* Following (Right Side) */}
                <button
                  className="text-center"
                  onClick={() => setOpenFollowing(true)}
                >
                  {Loading ? (
                    <></>
                  ) : (
                    <>
                      <p className="text-[#000000] font-gilroy_md font-semibold text-lg">
                        {allPosts?.following}
                      </p>
                    </>
                  )}

                  <p className="text-[#000000] font-gilroy_md text-base font-medium">
                    <TextTranslate text="Following" />
                  </p>
                </button>
              </div>

              {/* Name Below Profile Picture */}
              {Loading ? (
                <></>
              ) : (
                <>
                  <p className="sm:mt-4 font-semibold text-lg font-gilroy_semibold text-center">
                    {allPosts?.username}
                  </p>
                </>
              )}
            </div>
          </div>
          {/* Name & Bio */}
          <div className=" text-center mt-16 sm:mt-0 w-[400]">
            {Loading ? (
              <></>
            ) : (
              <>
                <p className="font-gilroy_regular text-base text-[#272727] sm:w-[400px] w-[340px] text-center mx-auto">
                  {allPosts?.bio}
                </p>
              </>
            )}
          </div>

          {/* Following and Message button */}

          <div
            className={`flex sm:gap-6 gap-3 py-5 ${
              followedUsers[userId] ? "" : "text-[#FFFFFF]"
            }`}
          >
            {loading ? (
              <>
                <>
                  {/* Shimmer for Follow Button */}
                  <div className="sm:w-[180px] w-[170px] h-[42px] rounded-lg bg-gradient-to-r from-gray-300 via-gray-200 to-gray-300 animate-pulse"></div>

                  {/* Shimmer for Message Button */}
                  <div className="sm:w-[180px] w-[170px] h-[42px] rounded-lg bg-gradient-to-r from-gray-300 via-gray-200 to-gray-300 animate-pulse"></div>
                </>
              </>
            ) : (
              <>
                <button
                  className="gradient-text-border w-[207] rounded-lg font-gilroy_semibold text-base text-custom place-items-center"
                  onClick={() => handleFollowToggle()}
                >
                  <p>
                    {allPosts?.is_followers === "1" ? (
                      <>
                        <TextTranslate text="Following" />
                      </>
                    ) : (
                      <>
                        <TextTranslate text="Follow" />{" "}
                      </>
                    )}
                  </p>
                </button>

                <button
                  className="gradient-text-border sm:w-[180] w-[170] text-center rounded-lg font-gilroy_semibold text-base py-2 text-custom"
                  onClick={() => handleMessageOpen(allPosts)}
                >
                  <TextTranslate text="Message" />
                </button>
              </>
            )}
          </div>

          {/* Highlights */}
          <Highlight />

          {/* Post Reels Tag */}
          <div className="flex justify-around w-full sm:w-[990px] mt-5 border-b border-gray-300 relative">
            {/* Posts Tab */}
            <button
              onClick={() => setActiveTab("post")}
              className={`relative text-base font-semibold px-6 py-2 ${
                activeTab === "post" ? "text-custom" : "text-gray-500"
              }`}
            >
              <TextTranslate text="Posts" />({allPosts?.total_posts})
              {activeTab === "post" && (
                <span className="absolute left-1/2 -translate-x-1/2 bottom-1 w-20 h-[1px] bg-custom rounded-lg"></span>
              )}
            </button>

            {/* Reels Tab */}
            <button
              onClick={() => setActiveTab("reel")}
              className={`relative text-base font-semibold px-6 py-2 ${
                activeTab === "reel" ? "text-custom" : "text-gray-500"
              }`}
            >
              <TextTranslate text="Reels" />({allPosts?.total_reels})
              {activeTab === "reel" && (
                <span className="absolute left-1/2 -translate-x-1/2 bottom-1 w-20 h-[1px] bg-custom rounded-lg"></span>
              )}
            </button>

            {/* Tag Tab */}
            <button
              onClick={() => setActiveTab("tag")}
              className={`relative text-base font-semibold px-6 py-2 ${
                activeTab === "tag" ? "text-custom" : "text-gray-500"
              }`}
            >
              <TextTranslate text="Tag" />({allPosts?.total_tags})
              {activeTab === "tag" && (
                <span className="absolute left-1/2 -translate-x-1/2 bottom-1 w-20 h-[1px] bg-custom rounded-lg"></span>
              )}
            </button>
          </div>

          {/* Conditional Rendering Based on Active Tab */}
          <div className="sm::w-[990px]">
            {activeTab === "post" && <Post />}
            {activeTab === "reel" && <Reel />}
            {activeTab === "tag" && <Tag />}
          </div>
        </div>
      )}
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
          isOpen={() => openEditProfile(true)}
          onClose={() => openEditProfile(false)}
        />
      )}
    </>
  );
}

export default ProfilePage;

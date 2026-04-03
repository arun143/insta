"use client";
import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Logo from "../../../public/assets/logo.png";
import snapta from "../../../public/assets/snapta.png";
import Cookies from "js-cookie";
import { useRouter, usePathname } from "next/navigation";
import { useGetUserProfileDetailsQuery } from "../store/api/GetUserProfileDetails";
import { useGetUserNotificationCountQuery } from "../store/api/UserNotificationReadCount";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import AddPost from "./AddPost";
import Search from "../Search/Search";
import Notification from "../Notification/Notification";
import ShareStoryUsersList from "../Home/Story/ShareStoryUsersList";
import TaggedPeopleList from "./TaggedPeopleList";

import { showModal, hideModal } from "../store/Slice/modalSlice";
import { clearSelectedUser } from "../store/Slice/chatSlice";
import { clearNewUser } from "../store/Slice/NewUserChatSlice";
import { clearSelectedReelId } from "../store/Slice/selectedReelIdSlice";
import { clearUserId } from "../store/Slice/SetUserIdForChatOpen";
import { SetHideOptionNames } from "../store/Slice/hideOptionSlice";
import RoundedShimmer from "./RoundedShimmer";

const Sidebar = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const token = Cookies.get("Snapta_auth_token") || "";

  const { data: UserData, isLoading } = useGetUserProfileDetailsQuery({ token });
  const user_profile = UserData?.user_data;

  const { data: UserReadCount } = useGetUserNotificationCountQuery({ token });

  const hideOptionNames = useAppSelector((state) => state.hideOption.hideOptionNames);

  const isAddPostModalVisible = useAppSelector((state) => state.modals.AddPostModal);

  const openAddPostModal = () => dispatch(showModal("AddPostModal"));

  const handleRouteReset = useCallback(() => {
    dispatch(clearSelectedUser());
    dispatch(clearNewUser());
    dispatch(clearSelectedReelId());
    dispatch(clearUserId());
  }, [dispatch]);

  useEffect(() => {
    dispatch(
      SetHideOptionNames(
        pathname === "/Setting" || activeSection === "Search" || activeSection === "Notification"
      )
    );
  }, [pathname, activeSection, dispatch]);

  const handleButtonClick = (option: any) => {
    const isToggling = activeSection === option.name;

    if (option.name === "Search" || option.name === "Notification") {
      setActiveSection(isToggling ? null : option.name);
      dispatch(SetHideOptionNames(!isToggling));

      if (option.name === "Notification" && window.innerWidth <= 768) {
        router.push("/Notification");
      }

      return;
    }

    setActiveSection(null);
    dispatch(SetHideOptionNames(option.route === "/Setting"));

    if (option.onClick) {
      option.onClick();
    } else if (option.route) {
      if (pathname !== option.route) {
        router.push(option.route);
      }
    }

    handleRouteReset();
  };

const handleMyProfileRoute = () => {
  dispatch(clearUserId());

  if (user_profile?.username) {
    router.push(`/Profile/${user_profile.username}`);
  } else {
    router.push("/Profile"); // fallback
  }

  Cookies.remove("user_id");
  Cookies.remove("post_count");
  Cookies.remove("reel_count");
  Cookies.remove("tag_post_count");
};

  const options = [
    { name: "Home", src: "/assets/home.png", src1: "/assets/home1.png", route: "/Home" },
    { name: "Search", src: "/assets/search.png", src1: "/assets/search1.png" },
    { name: "Explore", src: "/assets/explore.png", src1: "/assets/explore1.png", route: "/Explore" },
    { name: "Add Post", src: "/assets/post.png", src1: "/assets/post1.png", onClick: openAddPostModal },
    {
      name: "Notification",
      src: "/assets/notification.png",
      src1: "/assets/notification1.png",
      number: UserReadCount?.unread_notification,
    },
    {
      name: "Message",
      src: "/assets/message.png",
      src1: "/assets/message1.png",
      number: UserReadCount?.unread_message,
      route: "/Message",
    },
    { name: "Reels", src: "/assets/reel.png", src1: "/assets/reel1.png", route: "/Reels" },
    { name: "Settings", src: "/assets/settings.png", src1: "/assets/settings1.png", route: "/Setting" },
  ];

  return (
    <div className={`hidden md:flex fixed min-h-screen rounded-[10px] shadow-lg flex-col justify-between transition-all duration-300 bg-white ${hideOptionNames ? "xl:w-[90px]" : "xl:w-[300px]"} md:w-[80px] xl:pr-3`}>
      <div className="flex flex-col gap-8">
        {/* Logo */}
        <div className="flex pt-8 gap-3 px-6">
          <Image src={Logo} alt="logo" className="w-10 h-10" />
          <Image
            src={snapta}
            alt="Snapta"
            width={80}
            height={32}
            className={`py-2 xl:block hidden ${hideOptionNames ? "xl:hidden" : "xl:block"}`}
          />
        </div>

        {/* Menu */}
        <div className="space-y-3">
          {options.map((option) => {
            const isActive =
              activeSection === option.name || (!activeSection && pathname === option.route);

            const isSearch = option.name === "Search";
            const isDesktopOnly = isSearch && "xl:block hidden";

            return (
              <div key={option.name} className={isSearch ? isDesktopOnly : ""}>
                <button
                  className={`xl:flex xl:items-center justify-between px-6 py-3 transition-all w-full ${isActive ? "xl:rounded-r-2xl text-custom bg-gradient-bg" : ""}`}
                  onClick={() => handleButtonClick(option)}
                >
                  <div className="flex gap-2 items-center">
                    <div className="relative">
                      <img
                        src={isActive ? option.src1 : option.src}
                        alt={option.name}
                        className="w-6 h-6 img-theme"
                      />
                      {option.name === "Notification" &&
                        Number(UserReadCount?.unread_notification) > 0 && (
                          <span className="absolute top-0.5 w-2 h-2 bg-red-600 rounded-full"></span>
                        )}
                    </div>
                    <span
                      className={`font-gilroy_md text-lg xl:block hidden ${hideOptionNames ? "xl:hidden" : "xl:block"}`}
                    >
                      {option.name}
                    </span>
                  </div>
                  {!hideOptionNames && option.number && (
                    <span className="text-[#B0B0B0] font-poppins text-sm hidden xl:block">
                      {option.number}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Profile */}
      {!hideOptionNames && (
        <div className="px-2 pr-0">
          <div className="flex justify-between items-center xl:rounded-[10px] rounded-full w-full xl:px-4 md:px-2 md:py-2 md:my-4 bg-transparent xl:bg-gradient-bg">
            <div className="flex gap-2 items-center">
              <div className="rounded-full w-10 h-10">
                {isLoading ? (
                  <RoundedShimmer />
                ) : (
                  <img
                    src={user_profile?.profile_pic}
                    alt="User Profile"
                    className="rounded-full w-10 h-10"
                  />
                )}
              </div>
              <button
                className="text-black font-poppins font-semibold text-sm hidden xl:block py-1"
                onClick={handleMyProfileRoute}
              >
                {user_profile?.username}
              </button>
            </div>
            <div className="w-6 h-6 xl:block hidden">
              <img src="/assets/arrowSidebar.png" alt="arrow" />
            </div>
          </div>
        </div>
      )}

      {/* Mobile Top Navigation Bar */}
{!["/Message", "/Reels", "/Explore"].includes(pathname) && (
  <div
    className={`md:hidden fixed top-0 w-full bg-[#FFFFFF] shadow-md z-50 ${
      activeSection === "Message" ? "hidden" : ""
    }`}
  >
    <div className="sm:hidden flex justify-between px-5 py-2">
      {/* Logo */}
      <div className="flex justify-center gap-2 items-center">
        <img src="/assets/logo.png" alt="logo" height={40} width={30} />
        <img src="/assets/snapta.png" alt="snapta" width={80} height={30} />
      </div>

      {/* Notification and Message */}
      <div className="flex gap-4">
        {options
          .filter((option) =>
            ["Notification", "Message"].includes(option.name)
          )
          .map((option) => {
            const isActive =
              pathname === option.route || activeSection === option.name;
            return (
              <button
                key={option.name}
                onClick={() => handleButtonClick(option)}
                className="flex flex-col items-center"
              >
                <div className="relative">
                  <img
                    src={isActive ? option.src1 : option.src}
                    alt={option.name}
                    className="w-6 h-6 img-theme"
                  />
                  {option.name === "Notification" &&
                    Number(UserReadCount?.unread_notification) > 0 && (
                      <span className="absolute top-0.5 w-2 h-2 bg-red-600 rounded-full"></span>
                    )}
                </div>
              </button>
            );
          })}
      </div>
    </div>
  </div>
)}

{/* Mobile Bottom Navigation */}
{!["/Message"].includes(pathname) && (
  <div
    className={`md:hidden fixed bottom-0 w-full bg-white shadow-md z-50 ${
      activeSection === "Message" ? "hidden" : ""
    }`}
  >
    <div className="flex justify-around items-center py-2">
      {options
        .filter((option) =>
          ["Home", "Reels", "Explore", "Settings"].includes(option.name)
        )
        .map((option) => {
          const isActive =
            pathname === option.route || activeSection === option.name;

          return (
            <button
              key={option.name}
              onClick={() => handleButtonClick(option)}
              className="flex flex-col items-center justify-center text-xs"
            >
              <img
                src={isActive ? option.src1 : option.src}
                alt={option.name}
                className="w-6 h-6"
              />
            </button>
          );
        })}

      {/* Profile Button */}
      <div
        className="rounded-full w-6 h-6 cursor-pointer"
        onClick={handleMyProfileRoute}
      >
        {isLoading ? (
          <RoundedShimmer />
        ) : (
          <img
            src={user_profile?.profile_pic}
            className="opacity-100 rounded-full w-6 h-6"
            alt="User Profile"
          />
        )}
      </div>
    </div>
  </div>
)}

{/* Dynamic Right Section Content (Search / Notification) */}
{activeSection && (
  <div
    className={`flex-1 p-4 overflow-y-auto scrollbar-hide ${
      hideOptionNames ? "2xl:ml-[90px]" : "xl:ml-[300px]"
    }`}
  >
    {activeSection === "Notification" && <Notification />}
    {activeSection === "Search" && (
      <div className="hidden xl:block">
        <Search />
      </div>
    )}
  </div>
)}

{/* Modals */}
{isAddPostModalVisible && <AddPost isOpen={true} onClose={close} />}
{isShareStoryModalVisible && <ShareStoryUsersList />}
{isTaggedPeopleModalVisible && <TaggedPeopleList />}

    </div>
  );
};

export default Sidebar;

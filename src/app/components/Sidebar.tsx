"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Logo from "../../../public/assets/logo.png";
import snapta from "../../../public/assets/snapta.png";
import Cookies from "js-cookie";
import { useGetUserProfileDetailsQuery } from "../store/api/GetUserProfileDetails";
import { useRouter, usePathname } from "next/navigation";
import AddPost from "./AddPost";
import Search from "../Search/Search";
import Notification from "../Notification/Notification";
import { clearSelectedUser } from "../store/Slice/chatSlice";
import { useAppDispatch } from "../hooks/hooks";
// All React Icons ================================
import { clearNewUser } from "../store/Slice/NewUserChatSlice";
import { showModal, hideModal } from "../store/Slice/modalSlice";
import { useAppSelector } from "../hooks/hooks";
import ShareStoryUsersList from "../Home/Story/ShareStoryUsersList";
import TaggedPeopleList from "./TaggedPeopleList";
import { useGetUserNotificationCountQuery } from "../store/api/UserNotificationReadCount";
import { clearSelectedReelId } from "../store/Slice/selectedReelIdSlice";
import RoundedShimmer from "./RoundedShimmer";
import { clearUserId } from "../store/Slice/SetUserIdForChatOpen";
import TextTranslate from "../utils/TextTranslate";
import {
  SetHideOptionNames,
  setActivePanel,
  clearActivePanel,
} from "../store/Slice/hideOptionSlice";
import {
  resetUnreadNotification,
  resetUnreadMessage,
  setUnreadNotification,
  setUnreadMessage,
} from "../store/Slice/notificationMessage";

function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [selectedButton, setSelectedButton] = useState(pathname);
  const [activeSection, setActiveSection] = useState(null);

  const hideOptionNames = useAppSelector(
    (state) => state.hideOption.hideOptionNames
  );

  const token = Cookies.get("Snapta_auth_token");
  const { data: UserData, isLoading } = useGetUserProfileDetailsQuery({
    token: token || "",
  });
  const user_profile = UserData?.user_data;

  const { data: UserReadCount, refetch } = useGetUserNotificationCountQuery({
    token: token || "",
  });

  const unreadNotificationCount = useAppSelector(
    (state) => state.count.unreadNotification
  );
  const unreadMessageCount = useAppSelector(
    (state) => state.count.unreadMessage
  );

  console.log("UserReadCount @#$%", UserReadCount?.unread_message);
  console.log("Active Section @#12", activeSection);

  useEffect(() => {
    const interval = setInterval(() => {
      refetch(); // refetch every 5 seconds
    }, 5000);

    return () => clearInterval(interval); // cleanup on unmount
  }, [refetch]);

  // To open close Add Post Modal
  const dispatch = useAppDispatch();

  const isAddPostModalVisible = useAppSelector(
    (state) => state.modals.AddPostModal
  );
  const isShareStoryModalVisible = useAppSelector(
    (state) => state.modals.ShareStory
  );
  const isTaggedPeopleModalVisible = useAppSelector(
    (state) => state.modals.TaggedPeopleList
  );

  const open = () => dispatch(showModal("AddPostModal"));
  const close = () => dispatch(hideModal("AddPostModal"));

  console.log("Post modal visible 12@#", isAddPostModalVisible);

  useEffect(() => {
    if (UserReadCount) {
      dispatch(setUnreadNotification(UserReadCount.unread_notification || 0));
      dispatch(setUnreadMessage(UserReadCount.unread_message || 0));
    }
  }, [UserReadCount, dispatch]);

  useEffect(() => {
    dispatch(
      SetHideOptionNames(
        pathname === "/Setting" ||
          activeSection === "Search" ||
          activeSection === "Notification"
      )
    );
  }, [pathname, activeSection, dispatch]);

  const handleButtonClick = (option: any) => {
    const isMobile = window.innerWidth <= 768;
    const isAlreadyOpen = activeSection === option.name;

    if (option.name === "Search" || option.name === "Notification") {
      if (isAlreadyOpen) {
        setActiveSection(null);
        dispatch(SetHideOptionNames(false));
        dispatch(clearActivePanel());
      } else {
        if (option.name === "Notification" && isMobile) {
          dispatch(resetUnreadNotification()); // ✅ Reset
          router.push("/Notification");
        } else {
          setActiveSection(option.name);
          dispatch(SetHideOptionNames(true));
          dispatch(setActivePanel(option.name));
          if (option.name === "Notification") {
            dispatch(resetUnreadNotification()); // ✅ Reset
          }
        }
      }
    } else if (option.name === "Message") {
      dispatch(resetUnreadMessage()); // ✅ Reset

      setActiveSection(null);
      dispatch(SetHideOptionNames(false));
      dispatch(clearActivePanel());

      if (option.route) {
        setSelectedButton(option.route);
        router.push(option.route);
      }
    } else {
      setActiveSection(null);
      dispatch(SetHideOptionNames(option.route === "/Setting"));
      dispatch(clearActivePanel());

      if (option.onClick) {
        option.onClick();
      } else if (option.route) {
        setSelectedButton(option.route);
        router.push(option.route);
      }
    }

    dispatch(clearSelectedUser());
    dispatch(clearNewUser());
    dispatch(clearSelectedReelId());
    dispatch(clearUserId());
  };

  const options = [
    {
      name: "Home",
      src: "/assets/home.png",
      src1: "/assets/home1.png",
      route: "/Home",
    },
    {
      name: "Search",
      src: "/assets/search.png",
      src1: "/assets/search1.png",
    },
    {
      name: "Explore",
      src: "/assets/explore.png",
      src1: "/assets/explore1.png",
      route: "/Explore",
    },
    {
      name: "Add Post",
      src: "/assets/post.png",
      src1: "/assets/post1.png",
      route: "",
      onClick: () => open(),
    },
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
    {
      name: "Reels",
      src: "/assets/reel.png",
      src1: "/assets/reel1.png",
      route: "/Reels",
    },
    {
      name: "Setting",
      src: "/assets/settings.png",
      src1: "/assets/settings1.png",
      route: "/Setting",
    },
  ];

  const handleMyProfileRoute = () => {
    dispatch(clearUserId());
    router.push("/Profile");
    Cookies.remove("user_id");
    Cookies.remove("post_count");
    Cookies.remove("reel_count");
    Cookies.remove("tag_post_count");
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <div
        className={`hidden md:flex fixed rounded-2xl shadow-lg flex-col justify-between min-h-screen transition-all duration-300 bg-[#FFFFFF]
          ${
            hideOptionNames ? "xl:w-[90px]" : "xl:w-[300px]"
          }  md:w-[80px]  xl:pr-3`}
      >
        <div className="flex flex-col gap-8">
          {/* Logo Section */}
          <div className="flex pt-8 gap-3 px-6">
            <Image
              src={Logo}
              alt="logo"
              className={`w-10 h-10 ${hideOptionNames ? "w-6 h-6" : ""}`}
            />
            <Image
              src={snapta}
              alt="Snapta"
              width={80}
              height={32}
              className={`py-2 xl:block hidden ${
                hideOptionNames ? "xl:hidden" : "xl:block"
              }`}
            />
          </div>
          {/* Menu Options */}
          <div className="space-y-3">
            {options.map((option) => {
              const isActive = activeSection
                ? activeSection === option.name // Only the manually toggled section should be active
                : selectedButton === option.route; // Otherwise, use current route

              // ⛔️ Hide Search on screens smaller than xl
              if (option.name === "Search") {
                return (
                  <div key={option.name} className="hidden xl:block">
                    <button
                      className={`xl:flex xl:items-center justify-between px-6 xl:px-6 py-3 transition-all duration-200 w-full 
            ${isActive ? "xl:rounded-r-2xl text-custom bg-gradient-bg " : ""}`}
                      onClick={() => handleButtonClick(option)}
                    >
                      <div className="flex gap-2">
                        <div className="relative">
                          <img
                            src={isActive ? option.src1 : option.src}
                            className="w-6 h-6"
                            alt={option.name}
                          />
                        </div>
                        <span
                          className={`font-gilroy_md text-lg xl:block hidden ${
                            hideOptionNames ? "xl:hidden" : "xl:block"
                          }`}
                        >
                          <TextTranslate text={option.name} />
                        </span>
                      </div>
                    </button>
                  </div>
                );
              }

              // 🟢 All other options
              return (
                <button
                  key={option.name}
                  className={`xl:flex xl:items-center justify-between px-6 xl:px-6 py-3 transition-all duration-200 w-full 
        ${isActive ? "xl:rounded-r-2xl text-custom bg-gradient-bg " : ""}`}
                  onClick={() => handleButtonClick(option)}
                >
                  <div className="flex gap-2">
                    <div className="relative">
                      <img
                        src={isActive ? option.src1 : option.src}
                        className="w-6 h-6"
                        alt={option.name}
                      />
                      {option.name === "Notification" &&
                        unreadNotificationCount > 0 && (
                          <span className="absolute top-0.5 w-2 h-2 bg-red-600 rounded-full"></span>
                        )}
                    </div>
                    <span
                      className={`font-gilroy_md text-lg xl:block hidden ${
                        hideOptionNames ? "xl:hidden" : "xl:block"
                      }`}
                    >
                      <TextTranslate text={option.name} />
                    </span>
                  </div>

                  {!hideOptionNames && (
                    <span className="text-custom rounded-full bg-gradient-bg px-1.5 font-poppins text-xs hidden xl:block">
                      {option.name === "Notification"
                        ? unreadNotificationCount
                        : option.name === "Message"
                        ? unreadMessageCount
                        : option.number}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {!hideOptionNames && (
          <div
            className="px-2 pr-0 cursor-pointer"
            onClick={handleMyProfileRoute}
          >
            <div className="flex justify-between items-center xl:rounded-2xl rounded-full w-full xl:px-4 md:px-2 md:py-2 md:my-4 bg-transparent xl:bg-gradient-bg">
              <div className="flex gap-2 items-center">
                <div className="rounded-full w-10 h-10">
                  {isLoading ? (
                    <>
                      <div className="w-10 h-10">
                        <RoundedShimmer />
                      </div>
                    </>
                  ) : (
                    <>
                      <img
                        src={user_profile?.profile_pic}
                        className="opacity-100 rounded-full w-10 h-10"
                        alt="User Profile"
                      />
                    </>
                  )}
                </div>
                <button
                  className="text-black font-poppins font-semibold text-sm opacity-100 hidden xl:block py-1"
                  onClick={handleMyProfileRoute}
                >
                  {user_profile?.username}
                </button>
              </div>
              <div className="w-6 h-6 xl:block hidden">
                <img src="/assets/arrowSidebar.png" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Top Navigation for Mobile */}
      {!["/Message", "/Reels", "/Explore"].includes(pathname) && (
        <div
          className={`md:hidden fixed top-0 w-full bg-[#FFFFFF] shadow-md z-50 ${
            activeSection === "Message" ? "hidden" : ""
          }`}
        >
          <div className=" sm:hidden flex justify-between px-5 py-2">
            {/* Logo */}
            <div className="flex justify-center gap-2 place-items-center">
              <img src="/assets/logo.png" alt="logo" height={40} width={30} />
              <img
                src="/assets/snapta.png"
                alt="snapta"
                width={80}
                height={30}
              />
            </div>

            {/* Notification and Message */}
            <div className="flex gap-4">
              {options
                .filter((option) =>
                  ["Notification", "Message"].includes(option.name)
                )
                .map((option) => {
                  const isActive =
                    selectedButton === option.route ||
                    activeSection === option.name;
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
                          className="w-6 h-6"
                        />
                        {option.name === "Notification" &&
                          unreadNotificationCount > 0 && (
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

      {/* Bottom Navigation for Mobile */}
      {!["/Message"].includes(pathname) && (
        <div
          className={`md:hidden fixed bottom-0 w-full bg-white shadow-md z-50 ${
            activeSection === "Message" ? "hidden" : ""
          }`}
        >
          <div className="flex justify-around items-center py-2">
            {options
              .filter((option) =>
                ["Home", "Reels", "Explore", "Setting"].includes(option.name)
              )
              .map((option) => {
                const isActive =
                  selectedButton === option.route ||
                  activeSection === option.name;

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

            <div
              className="rounded-full w-6 h-6 cursor-pointer"
              onClick={handleMyProfileRoute}
            >
              {isLoading ? (
                <>
                  <div className="w-6 h-6">
                    <RoundedShimmer />
                  </div>
                </>
              ) : (
                <>
                  <img
                    src={user_profile?.profile_pic}
                    className="opacity-100 rounded-full w-6 h-6"
                    alt="User Profile"
                  />
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {activeSection && (
        <div
          className={`flex-1 p-4 overflow-y-auto scrollbar-hide   ${
            hideOptionNames
              ? "2xl:ml-[90px] md:ml-[80px]"
              : "xl:ml-[300px] md:ml-[300px]"
          }`}
        >
          {activeSection === "Notification" && <Notification />}
          {activeSection === "Search" && <Search />}
        </div>
      )}

      {isAddPostModalVisible && <AddPost isOpen={true} onClose={close} />}

      {isShareStoryModalVisible && <ShareStoryUsersList />}

      {isTaggedPeopleModalVisible && <TaggedPeopleList />}
    </>
  );
}

export default Sidebar;

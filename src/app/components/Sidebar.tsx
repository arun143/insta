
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
import useApiPost from "../hooks/postData"; // Add this import
import { setReelId } from "../store/Slice/ReelIdSlice"; // Add this import
import { RxCross2 } from "react-icons/rx";

function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [selectedButton, setSelectedButton] = useState(pathname);
  const [activeSection, setActiveSection] = useState(null);

  const { postData } = useApiPost(); // Add this hook
  const [firstReelId, setFirstReelId] = useState<string | null>(null); // Add state
  useEffect(() => {
    const fetchFirstReelId = async () => {
      try {
        const response = await postData("/get_all_latest_reel_by_pagination", {
          per_page: 1,
          page_no: 1,
        });

        const firstReel = response?.rescent_post?.[0];
        if (firstReel?.post_id) {
          setFirstReelId(firstReel.post_id);

          // Optionally set it in Redux as well
          dispatch(
            setReelId({
              id: firstReel.post_id,
              share_count: firstReel.total_share || 0,
              username: firstReel.username,
              profile_pic: firstReel.profile_pic,
              user_id: firstReel.user_id,
            })
          );
        }
      } catch (error) {
        console.error("Failed to fetch first reel ID:", error);
      }
    };

    fetchFirstReelId();
  }, []);

  const hideOptionNames = useAppSelector(
    (state) => state.hideOption.hideOptionNames
  );
  const currentReelId = useAppSelector((state) => state.ReelId.id);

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

  // Find this block in your Sidebar.tsx and update it
  useEffect(() => {
    dispatch(SetHideOptionNames(false));
  }, [pathname, dispatch]);// Removed activeSection from dependencies

  const handleButtonClick = (option: any) => {
    setSelectedButton(option.route || option.name);
    const isMobile = window.innerWidth <= 768;
    const isAlreadyOpen = activeSection === option.name;

    // SEARCH / NOTIFICATION PANEL
    if (option.name === "Search" || option.name === "Notification") {
      if (isAlreadyOpen) {
        setActiveSection(null);
        dispatch(clearActivePanel());
      } else {
        if (option.name === "Notification" && isMobile) {
          dispatch(resetUnreadNotification());
          router.push("/Notification");
        } else {
          setActiveSection(option.name);
          dispatch(setActivePanel(option.name));

          if (option.name === "Notification") {
            dispatch(resetUnreadNotification());
          }
        }
      }
      return;
    }

    // ADD POST
    if (option.name === "Add Post") {
      option.onClick?.();
      return;
    }

    // CLOSE SEARCH PANEL WHEN NAVIGATING
    setActiveSection(null);
    dispatch(clearActivePanel());

    // ROUTE NAVIGATION
    // ROUTE NAVIGATION
    if (option.route) {

      // Special handling for Reels
      if (option.name === "Reels") {
        const reelId = currentReelId || firstReelId;

        // Navigate instantly first
        router.push(reelId ? `/Reels/${reelId}` : "/Reels");

        return;
      }

      router.push(option.route);
    }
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

  useEffect(() => {
    setSelectedButton(pathname);
  }, [pathname]);

  return (
    <>
      {/* Desktop Sidebar */}
      <div
        className={`hidden md:flex fixed left-0 top-0 h-screen z-[70] flex-col justify-between 
          transition-all duration-300 ease-in-out bg-[var(--bg-primary)] text-[var(--text-primary)] group
       w-[80px] hover:w-[270px]
          `}
      >
        {/* Logo Section - Fixed at Top */}
        <div className="flex gap-4 px-[22px] items-center h-[100px] flex-shrink-0">
          <div className="flex-shrink-0 flex items-center justify-center w-9">
            <Image
              src={Logo}
              alt="logo"
              width={30}
              height={30}
              className="object-contain "
            />
          </div>
          <div className={`transition-opacity duration-300 flex-shrink-0 
            ${hideOptionNames && !activeSection ? "hidden" : "opacity-0 group-hover:opacity-100 hidden xl:block"}
            ${activeSection ? "!block opacity-100" : ""}`}>
            <Image
              src={snapta}
              alt="Snapta"
              width={80}
              height={32}
              className="py-2"
            />
          </div>
        </div>

        {/* Menu Options - Centered/Scrollable if height is low */}
        <div className="flex-1 flex flex-col px-3 overflow-y-auto scrollbar-hide py-4">
          <div className="my-auto flex flex-col space-y-2">
            {options.map((option) => {
              const isActive =
                activeSection === option.name ||
                (option.route &&
                  selectedButton === option.route) ||
                (option.route === "/Reels" && pathname.startsWith("/Reels"));
              return (
                <button
                  key={option.name}
                  className="flex items-center gap-4 px-4 py-3 transition-all duration-200 w-full rounded-lg hover:bg-[var(--bg-secondary)] group/btn flex-shrink-0"
                  onClick={() => handleButtonClick(option)}
                >
                  <div className="relative flex-shrink-0 w-7 h-7 flex items-center justify-center">
                    <img
                      src={isActive ? option.src1 : option.src}
                      className={`w-6 h-6 object-contain transition-transform duration-200 group-hover/btn:scale-105
                        ${!isActive
                          ? "dark:invert dark:brightness-150 dark:grayscale dark:opacity-60 opacity-80 img-theme"
                          : "brightness-100 opacity-100 img-theme"
                        }`}
                      alt={option.name}
                    />
                    {option.name === "Notification" && unreadNotificationCount > 0 && (
                      <span className={`absolute top-0 right-0 w-2 h-2 bg-red-600 rounded-full border border-[var(--bg-primary)] `}></span>
                    )}
                  </div>

                  <span className={`font-gilroy_md text-[17px] whitespace-nowrap transition-opacity duration-300 flex-shrink-0
  ${hideOptionNames && !activeSection ? "hidden" : "opacity-0 group-hover:opacity-100 hidden xl:block"}
  ${activeSection ? "!block opacity-100" : ""}

  ${isActive
                      ? "text-[#6C47B7] dark:text-white "
                      : "text-gray-700 dark:text-[var(--text-secondary)]"
                    }`}>
                    <TextTranslate text={option.name} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Profile Section - Fixed at Bottom */}
        <div className="p-3 mb-4 flex-shrink-0" onClick={handleMyProfileRoute}>
          <div className="flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-[var(--bg-secondary)] transition-all w-full cursor-pointer group/profile">
            <div className="flex-shrink-0">
              <img
                src={user_profile?.profile_pic}
                className="w-7 h-7 rounded-full object-cover transition-transform duration-200 group-hover/profile:scale-105"
                alt="profile"
              />
            </div>
            <span className={`font-semibold text-[17px] truncate transition-opacity duration-300 flex-shrink-0
              ${hideOptionNames && !activeSection ? "hidden" : "opacity-0 group-hover:opacity-100 hidden xl:block"}
              ${activeSection ? "!block opacity-100" : ""}`}>
              {user_profile?.username}
            </span>
          </div>
        </div>
      </div>

      {/* Top Navigation for Mobile */}
      {!["/Message", "/Reels", "/Explore"].includes(pathname) && (
        <div
          className={`md:hidden fixed top-0 w-full bg-[var(--bg-primary)] shadow-md z-50 ${activeSection === "Message" ? "hidden" : ""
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
                    activeSection === option.name ||
                    selectedButton === option.route ||
                    (option.route === "/Reels" && pathname.startsWith("/Reels"));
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
          className={`md:hidden fixed bottom-0 w-full bg-[var(--bg-primary)] text-[var(--text-primary)] border-t border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)]  z-50 ${activeSection === "Message" ? "hidden" : ""
            }`}
        >
          <div className="flex justify-around items-center py-3 px-2">
            {options
              .filter((option) =>
                ["Home", "Reels", "Explore", "Setting"].includes(option.name)
              )
              .map((option) => {
                const isActive =
                  selectedButton === option.route ||
                  activeSection === option.name ||
                  (option.route === "/Reels" && pathname.startsWith("/Reels"));
                return (
                  <button
                    key={option.name}
                    onClick={() => handleButtonClick(option)}
                    className="flex flex-col items-center justify-center transition-transform active:scale-90"
                  >
                    <img
                      src={isActive ? option.src1 : option.src}
                      alt={option.name}
                      className={`w-6 h-6 object-contain transition-all duration-200 ${!isActive ? "dark:invert dark:brightness-200 opacity-100" : "brightness-100 opacity-100"
                        }`}
                    />
                  </button>
                );
              })}

            {/* Profile Section */}
            <div
              className="cursor-pointer transition-transform active:scale-90"
              onClick={handleMyProfileRoute}
            >
              {isLoading ? (
                <div className="w-7 h-7">
                  <RoundedShimmer />
                </div>
              ) : (
                <img
                  src={user_profile?.profile_pic}
                  className="rounded-full w-7 h-7 object-cover border border-transparent hover:border-[var(--text-primary)] transition-all   "
                  alt="User Profile"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Search / Notification Overlay - Fixed Overlay Mode */}
      <div
        className={`
    fixed top-0 left-0 h-screen 2xl:w-[450px] w-[380px]
    bg-[var(--bg-primary)]
    border-r border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] 
    /* z-100 ensures it opens ABOVE the sidebar icons as seen in your recording */
    z-[100] 
    transition-transform duration-300 ease-in-out
    ${activeSection ? "translate-x-0" : "-translate-x-full"}
  `}
      >
        <div className="flex flex-col h-full relative">
          {/* Header Section: Aligns the Title and Close Button on the same line */}
          <div className="flex justify-between items-center pt-6 px-6">
            <h2 className="text-[var(--text-primary)] font-gilroy_semibold font-semibold text-2xl">
              <TextTranslate text={activeSection || ""} />
            </h2>
            <button
              onClick={() => {
                setActiveSection(null);
                dispatch(clearActivePanel());
              }}
              className="relative group rounded-full transition-colors"
            >
              <RxCross2 className="text-[var(--text-primary)] text-2xl" />

              {/* Tooltip */}
              <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 
    bg-[var(--text-primary)] text-[var(--bg-primary)] text-xs px-2 py-1  
    opacity-0 group-hover:opacity-100 
    transition-all duration-200 whitespace-nowrap z-50">
                Close
              </span>
            </button>
          </div>

          {/* Content Area - Ensure Search component inside uses w-full instead of hardcoded px widths */}
          <div className="flex-1 overflow-y-auto scrollbar-hide px-6">
            {activeSection === "Notification" && <Notification />}
            {activeSection === "Search" && <Search />}
          </div>
        </div>
      </div>

      {/* Transparent Click-to-Close Backdrop: Prevents interaction with background content */}
      {activeSection && (
        <div
          className="fixed inset-0 z-[90] cursor-default"
          onClick={() => {
            setActiveSection(null);
            dispatch(clearActivePanel());
          }}
        />
      )}

      {/* Transparent Click-to-Close Backdrop */}
      {activeSection && (
        <div
          className="fixed inset-0  z-[90]"
          onClick={() => {
            setActiveSection(null);
            dispatch(SetHideOptionNames(false));
            dispatch(clearActivePanel());
          }}
        />
      )}
      {isAddPostModalVisible && <AddPost isOpen={true} onClose={close} />}

      {isShareStoryModalVisible && <ShareStoryUsersList />}

      {isTaggedPeopleModalVisible && <TaggedPeopleList />}
    </>
  );
}

export default Sidebar;

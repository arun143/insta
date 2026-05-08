"use client";
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Logo from "../../../public/assets/logo.png";
import snapta from "../../../public/assets/snapta.png";
import Cookies from "js-cookie";
import { useGetUserProfileDetailsQuery } from "../store/api/GetUserProfileDetails";
import { useRouter, usePathname } from "next/navigation";
import AddPostModal from "./AddPost";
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
import { openAddPostModal, closeAddPostModal } from "../store/Slice/AddPostSlice";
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
import useApiPost from "../hooks/postData";
import { setReelId } from "../store/Slice/ReelIdSlice";
import { RxCross2 } from "react-icons/rx";
import { LuImagePlus, LuVideo, LuFileText } from "react-icons/lu";

function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [selectedButton, setSelectedButton] = useState(pathname);
  const [activeSection, setActiveSection] = useState(null);
  const [showAddOptions, setShowAddOptions] = useState(false);
  const [postType, setPostType] = useState<"image" | "video" | "feed" | null>(null);
  const addOptionsRef = useRef<HTMLDivElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const [isMobile, setIsMobile] = useState(false);

  const { postData } = useApiPost();
  const [firstReelId, setFirstReelId] = useState<string | null>(null);

  // Check mobile screen
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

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

  // Close sub-options when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: any) => {
      if (
        addOptionsRef.current &&
        !addOptionsRef.current.contains(event.target) &&
        addButtonRef.current &&
        !addButtonRef.current.contains(event.target)
      ) {
        setShowAddOptions(false);
      }
    };

    if (showAddOptions) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [showAddOptions]);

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

  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 5000);

    return () => clearInterval(interval);
  }, [refetch]);

  const dispatch = useAppDispatch();

const isAddPostModalVisible = useAppSelector(
  (state) => state.addPost.isOpen
);
  const isShareStoryModalVisible = useAppSelector(
    (state) => state.modals.ShareStory
  );
  const isTaggedPeopleModalVisible = useAppSelector(
    (state) => state.modals.TaggedPeopleList
  );

 const open = (type: "image" | "video" | "feed") => {
  dispatch(openAddPostModal(type));
  setShowAddOptions(false);
};
// Either remove this function since it's not used
// Or update it to use the new slice
const close = () => {
  dispatch(closeAddPostModal());
};

  useEffect(() => {
    if (UserReadCount) {
      dispatch(setUnreadNotification(UserReadCount.unread_notification || 0));
      dispatch(setUnreadMessage(UserReadCount.unread_message || 0));
    }
  }, [UserReadCount, dispatch]);

  useEffect(() => {
    dispatch(SetHideOptionNames(false));
  }, [pathname, dispatch]);

  const handleButtonClick = (option: any) => {
    setSelectedButton(option.route || option.name);
    const isAlreadyOpen = activeSection === option.name;

    if (option.name === "Add Post") {
      setShowAddOptions(!showAddOptions);
      return;
    }

    setShowAddOptions(false);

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

    setActiveSection(null);
    dispatch(clearActivePanel());

    if (option.route) {
      if (option.name === "Reels") {
        const reelId = currentReelId || firstReelId;
        router.push(reelId ? `/Reels/${reelId}` : "/Reels");
        return;
      }
      router.push(option.route);
    }
  };

  useEffect(() => {
  if (activeSection) {
    document.body.style.overflow = "hidden";
  } else {
    document.body.style.overflow = "";
  }

  return () => {
    document.body.style.overflow = "";
  };
}, [activeSection]);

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

  useEffect(() => {
    setSelectedButton(pathname);
  }, [pathname]);

  return (
    <>
      {/* Background Blur Overlay - Only on desktop when sub-options are open */}
      {showAddOptions && !isMobile && (
        <div
          className="fixed inset-0 bg-black/10 backdrop-blur-sm transition-all duration-200"
          style={{ zIndex: 10000 }}
          onClick={() => setShowAddOptions(false)}
        />
      )}

      {/* Desktop Sidebar */}
      <div
        className={`hidden md:flex fixed left-0 top-0 h-screen flex-col justify-between 
          transition-all duration-200 ease-in-out bg-[var(--bg-primary)] text-[var(--text-primary)] group
          ${showAddOptions ? "w-[270px]" : "w-[80px] hover:w-[270px]"}`}
        style={{ 
          zIndex: showAddOptions ? 110000 : 50,
          position: "fixed"
        }}
      >
        <div className="flex gap-4 px-[22px] items-center h-[100px] flex-shrink-0">
          <div className="flex-shrink-0 flex items-center justify-center w-9">
            <Image src={Logo} alt="logo" width={30} height={30} className="object-contain" />
          </div>
        </div>

        <div className="flex-1 flex flex-col px-3 overflow-y-auto scrollbar-hide py-4">
          <div className="my-auto flex flex-col space-y-1">
            {options.map((option) => {
              const isActive =
                activeSection === option.name ||
                (option.route && selectedButton === option.route) ||
                (option.route === "/Reels" && pathname.startsWith("/Reels"));

              const shouldBeBlurred = showAddOptions && !isMobile && option.name !== "Add Post";
              const shouldBeClickable = showAddOptions && !isMobile && option.name !== "Add Post";

              return (
                <div key={option.name} className="relative">
                 <button
  ref={option.name === "Add Post" ? addButtonRef : null}
  className={`flex items-center gap-4 px-4 py-3 transition-all duration-150 w-full rounded-lg hover:bg-[var(--bg-secondary)] group/btn flex-shrink-0 
    ${option.name === "Add Post" && showAddOptions ? "bg-[var(--bg-secondary)]" : ""}
  `}
  onClick={() => handleButtonClick(option)}
  style={
    shouldBeClickable && !(option.name === "Add Post" && showAddOptions)
      ? { pointerEvents: "none", filter: "blur(2px)", opacity: 0.7 }
      : { position: "relative", zIndex: 100 }
  }
>
  <div className="relative flex-shrink-0 w-7 h-7 flex items-center justify-center">
    <img
      src={isActive ? option.src1 : option.src}
      className={`w-6 h-6 object-contain transition-transform duration-150 group-hover/btn:scale-105
        ${
          !isActive 
            ? "dark:invert dark:brightness-150 dark:grayscale dark:opacity-60 opacity-80 img-theme" 
            : "brightness-100 opacity-100" // Removed img-theme here
        }`}
      alt={option.name}
    />
    {option.name === "Notification" && unreadNotificationCount > 0 && (
      <span className="absolute top-0 right-0 w-2 h-2 bg-red-600 rounded-full border border-[var(--bg-primary)]"></span>
    )}
  </div>

  <span className={`font-gilroy_md text-[17px] whitespace-nowrap transition-opacity duration-150 flex-shrink-0
    ${(showAddOptions || activeSection) ? "!block opacity-100" : "opacity-0 group-hover:opacity-100 hidden xl:block"}
    ${
      isActive 
        ? "text-[#6C47B7]" // Removed dark:text-white to keep it purple in both modes
        : "text-gray-700 dark:text-gray-400"  // Removed dark:text-[var(--text-secondary)] to keep it gray in both modes
    }`}>
    <TextTranslate text={option.name} />
  </span>
</button>

                  {/* Add Post Sub-menu (Desktop) - Now with 3 options */}
                  {option.name === "Add Post" && showAddOptions && !isMobile && (
                    <div 
                      ref={addOptionsRef}
                      className="absolute left-0 top-14 w-[244px] bg-[var(--bg-primary)] rounded-[10px] shadow-2xl border border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] overflow-hidden"
                      style={{ 
                        zIndex: 1000000,
                        position: "absolute",
                        filter: "none",
                        pointerEvents: "auto"
                      }}
                    >
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          open("image");
                        }}
                        className="flex items-center justify-between w-full px-4 py-3 hover:bg-[var(--modal-color)] transition-colors border-b border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] group"
                      >
                        <span className="font-gilroy_md text-[16px] text-[var(--text-primary)]">
                          <TextTranslate text="Photo Post" />
                        </span>
                        <LuImagePlus className="text-2xl text-[var(--text-primary)] opacity-80" />
                      </button>
                      
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          open("video");
                        }}
                        className="flex items-center justify-between w-full px-4 py-3 hover:bg-[var(--modal-color)] transition-colors border-b border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] group"
                      >
                        <span className="font-gilroy_md text-[16px] text-[var(--text-primary)]">
                          <TextTranslate text="Video/Reel" />
                        </span>
                        <LuVideo className="text-2xl text-[var(--text-primary)] opacity-80" />
                      </button>

                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          open("feed");
                        }}
                        className="flex items-center justify-between w-full px-4 py-3 hover:bg-[var(--modal-color)] transition-colors group"
                      >
                        <span className="font-gilroy_md text-[16px] text-[var(--text-primary)]">
                          <TextTranslate text="Feed" />
                        </span>
                        <LuFileText className="text-2xl text-[var(--text-primary)] opacity-80" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Profile Section */}
        <div 
          className="p-3 mb-4 flex-shrink-0" 
          onClick={handleMyProfileRoute}
          style={
            showAddOptions && !isMobile
              ? { pointerEvents: "none", filter: "blur(2px)", opacity: 0.7 }
              : {}
          }
        >
          <div className="flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-[var(--bg-secondary)] transition-all w-full cursor-pointer group/profile">
            <div className="flex-shrink-0">
              <img src={user_profile?.profile_pic} className="w-7 h-7 rounded-full object-cover" alt="profile" />
            </div>
            <span className={`font-semibold text-[17px] truncate transition-opacity duration-150
              ${(showAddOptions || activeSection) ? "!block opacity-100" : "opacity-0 group-hover:opacity-100 hidden xl:block"}`}>
              {user_profile?.username}
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation with Sub-options */}
      {!["/Message"].includes(pathname) && (
        <div className="md:hidden fixed bottom-0 w-full bg-[var(--bg-primary)] text-[var(--text-primary)] border-t border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] z-50">
          <div className="flex justify-around items-center py-3 px-2 relative">
            {options
              .filter((option) => ["Home", "Reels", "Add Post", "Explore", "Setting"].includes(option.name))
              .map((option) => {
                const isActive = selectedButton === option.route || activeSection === option.name;
                return (
                  <div key={option.name} className="relative">
                    <button
                      onClick={() => handleButtonClick(option)}
                      className="flex flex-col items-center justify-center transition-transform active:scale-90"
                    >
                      <img
                        src={isActive ? option.src1 : option.src}
                        alt={option.name}
                        className={`w-6 h-6 object-contain transition-all duration-150 ${!isActive ? "dark:invert dark:brightness-200 opacity-100" : "brightness-100 opacity-100"}`}
                      />
                    </button>

                    {/* Add Post Sub-menu (Mobile) - Now with 3 options */}
                    {option.name === "Add Post" && showAddOptions && (
                      <div 
                        className="absolute bottom-[50px] left-1/2 -translate-x-1/2 w-[160px] bg-[var(--bg-primary)] rounded-xl shadow-xl border border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] overflow-hidden z-[999999] animate-in slide-in-from-bottom-2 fade-in duration-150"
                        style={{ filter: "none", pointerEvents: "auto" }}
                      >
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            open("image");
                          }} 
                          className="w-full px-5 py-3.5 text-sm font-gilroy_md border-b border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] active:bg-[var(--bg-secondary)] flex justify-between items-center"
                        >
                          <span className="text-[var(--text-primary)]"><TextTranslate text="Photo" /></span>
                          <LuImagePlus className="text-xl text-[var(--text-primary)]" />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            open("video");
                          }} 
                          className="w-full px-5 py-3.5 text-sm font-gilroy_md border-b border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] active:bg-[var(--bg-secondary)] flex justify-between items-center"
                        >
                          <span className="text-[var(--text-primary)]"><TextTranslate text="Video/Reel" /></span>
                          <LuVideo className="text-xl text-[var(--text-primary)]" />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            open("feed");
                          }} 
                          className="w-full px-5 py-3.5 text-sm font-gilroy_md active:bg-[var(--bg-secondary)] flex justify-between items-center"
                        >
                          <span className="text-[var(--text-primary)]"><TextTranslate text="Feed" /></span>
                          <LuFileText className="text-xl text-[var(--text-primary)]" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

            <div 
              className="cursor-pointer transition-transform active:scale-90" 
              onClick={handleMyProfileRoute}
            >
              {isLoading ? (
                <div className="w-7 h-7"><RoundedShimmer /></div>
              ) : (
                <img src={user_profile?.profile_pic} className="rounded-full w-7 h-7 object-cover border border-transparent" alt="User Profile" />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Top Navigation for Mobile (excluding Message page) */}
      {!["/Message", "/Reels"].includes(pathname) && (
        <div className={`md:hidden fixed top-0 w-full bg-[var(--bg-primary)] shadow-md z-50 ${activeSection === "Message" ? "hidden" : ""}`}>
          <div className="sm:hidden flex justify-between px-2 sm:px-5 py-2">
            <div className="flex justify-center gap-2 place-items-center">
              <img src="/assets/logo.png" alt="logo" height={40} width={30} />
              <img src="/assets/snapta.png" alt="snapta" width={80} height={30} />
            </div>
            <div className="flex gap-4">
              {options
                .filter((option) => ["Notification", "Message"].includes(option.name))
                .map((option) => {
                  const isActive = activeSection === option.name || selectedButton === option.route;
                  return (
                    <button key={option.name} onClick={() => handleButtonClick(option)} className="flex flex-col items-center">
                      <div className="relative">
                        <img src={isActive ? option.src1 : option.src} alt={option.name} className="w-6 h-6 img-theme" />
                        {option.name === "Notification" && unreadNotificationCount > 0 && (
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

      {/* Search / Notification Overlay */}
      <div 
        className={`fixed top-0 left-0 h-screen 2xl:w-[484px] w-[380px] bg-[var(--bg-primary)] border-r border-[var(--border-colordark)] z-[100] transition-transform duration-200 ease-in-out ${activeSection ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex flex-col h-full relative">
          <div className="flex justify-between items-center pt-6 px-6">
            <h2 className="text-[var(--text-primary)] font-gilroy_semibold font-semibold text-2xl">
              <TextTranslate text={activeSection || ""} />
            </h2>
            <button onClick={() => { setActiveSection(null); dispatch(clearActivePanel()); }} className="relative group rounded-full transition-colors">
              <RxCross2 className="text-[var(--text-primary)] text-2xl" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-hide px-6">
            {activeSection === "Notification" && <Notification />}
            {activeSection === "Search" && <Search />}
          </div>
        </div>
      </div>

     {/* Add Post Modal */}
{isAddPostModalVisible && <AddPostModal />}
      {isShareStoryModalVisible && <ShareStoryUsersList />}
      {isTaggedPeopleModalVisible && <TaggedPeopleList />}
    </>
  );
}

export default Sidebar;
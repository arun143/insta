"use client";
import React, { useState, useEffect } from "react";
import SavedBookmark from "./SavedBookmark";
import BlockContacts from "./BlockUsers";
import TermsConditions from "./TermsConditions";
import PrivacyPolicy from "./PrivacyPolicy";
import Delete from "./Delete";
import Logout from "./Logout";
import { useGetBlockedUserListQuery } from "../store/api/BlockedUserList";
import Cookies from "js-cookie";
import { useGetUserProfileDetailsQuery } from "../store/api/GetUserProfileDetails";
import { useGetBookmarkPostListQuery } from "../store/api/BookmarkPostList";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import Language from "./SelectLanguageModal";
import { showModal } from "../store/Slice/modalSlice";
import { useRouter } from "next/navigation";
import TextTranslate from "../utils/TextTranslate";
import { useTheme } from "./ThemeContext";
import { IoMoonOutline, IoSunnyOutline } from "react-icons/io5";

const Settings = () => {
  const [selectedOption, setSelectedOption] = useState("SavedBookmark");
  const [blockList, setIsBlockList] = useState(false);
  const [isDelete, setIsDelete] = useState(false);
  const [isLanguage, setIsLanguage] = useState(false);
  const [isLogout, setIsLogout] = useState(false);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  // Inside Settings.tsx
  useEffect(() => {
    const handleClose = () => setIsBlockList(false);
    window.addEventListener("closeBlockList", handleClose);
    return () => window.removeEventListener("closeBlockList", handleClose);
  }, []);

  const token = Cookies.get("Snapta_auth_token");
  const {
    data: BlockUserList,
    error,
    refetch,
  } = useGetBlockedUserListQuery({ token: token || "" });

  const hideOptionNames = useAppSelector((state) => state.hideOption.hideOptionNames)

  const {
    data: BookmarkUserList,
    error: bookmarkError,
    refetch: bookmarkRefetch,
  } = useGetBookmarkPostListQuery({ token: token || "" });

  const UserData = useGetUserProfileDetailsQuery({ token: token || "" });
  const user_profile = UserData?.data?.user_data;

  // const [isDetailScreen, setIsDetailScreen] = useState(false);
  const activePanel = useAppSelector((state) => state.hideOption.activePanel)

  const isLanguageModalVisible = useAppSelector((state) => state.modals.Language)

  const handleUsernameClick = (userId: string) => {
    router.push("/Profile");
  };
  useEffect(() => {
    const handleClose = () => setIsDelete(false);
    window.addEventListener("closeDeleteModal", handleClose);

    return () => window.removeEventListener("closeDeleteModal", handleClose);
  }, []);
  useEffect(() => {
    const handleClose = () => setIsLogout(false);

    window.addEventListener("closeLogoutModal", handleClose);

    return () => window.removeEventListener("closeLogoutModal", handleClose);
  }, []);
  return (
    <>
      {/* Container logic: 
          Uses dynamic padding to respect the main sidebar.
      */}
      <div className={`md:flex w-full 2xl:gap-24 h-screen overflow-x-hidden overflow-y-auto bg-[var(--bg-primary)] transition-all duration-300 `}>

        {/* Options Section: 
            md:w-[380px] and lg:w-[400px] are applied here. 
            'shrink-0' is vital to prevent the detail screen from squishing this panel.
        */}
        {activePanel !== "Notification" && activePanel !== "Search" &&
          <div
            className={`flex flex-col pb-10 xl:pb-0 justify-between min-h-screen bg-[var(--bg-primary)] border-r border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] shadow-lg ${selectedOption ? "hidden sm:block" : "block"}
              } w-full md:w-[300px] lg:w-[400px] shrink-0`}
          >
            <div className="w-full">
              <div className="text-center mb-6 ">
                <div className="relative h-[250px] w-full">
                  <div className="relative w-full sm:h-[300px] h-[250px]">
                    {/* Hide the background image in dark mode */}
                    <img
                      src="/assets/SettingsProfileBackground.png"
                      className="absolute w-full h-full object-cover img-theme dark:hidden"
                      alt="Profile Background"
                    />
                    {/* Hide the shadow container and image in dark mode */}
                    <div className="absolute inset-0 h-28 dark:hidden">
                      <img
                        src="/assets/SettingsShadowProfile.png"
                        className="absolute inset-0 img-theme"
                        alt=""
                      />
                    </div>
                  </div>
                  <div className="absolute sm:bottom-[-90px] bottom-[-80px] w-full flex flex-col items-center ">
                    <div className="w-32 h-32 bg-[var(--bg-primary)] rounded-full flex items-center justify-center shadow-lg border border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] overflow-hidden">
                      <img
                        src={user_profile?.profile_pic}
                        alt="profile"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="py-3 flex flex-col items-center">
                      <p className="font-semibold text-[var(--text-primary)] text-center cursor-pointer text-lg" onClick={() => handleUsernameClick(String(user_profile?.id))}>
                        {user_profile?.username}
                      </p>
                      <div className="flex bg-[var(--bg-secondary)] rounded-full place-items-center gap-1.5 px-3 py-1 mt-2 border border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_05%)]">
                        <img src="/assets/online.png" className="w-2.5 h-2.5" />
                        <p className="font-gilroy_md text-center text-xs text-[var(--text-primary)]">Online</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-24 lg:pt-26 ">
                <hr className="border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] border-opacity-30 w-full" />

                <button
                  className="flex items-center justify-between px-4 py-4 transition-all duration-200 w-full hover:bg-[var(--bg-secondary)] group"
                  onClick={() => {
                 setSelectedOption("SavedBookmark");
                  }}
                >
                  <div className="flex gap-3 items-center">
                    <img src="/assets/Bookmark.png" className="w-5 h-5 img-theme" />
                    <span className="text-[var(--text-primary)]     text-base font-gilroy_semibold">
                      <TextTranslate text="Saved Bookmark" />
                    </span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <span className="text-[var(--text-secondary)] font-gilroy_regular group-hover:text-[var(--text-primary)] text-sm">
                      {BookmarkUserList?.bookmark_post_list.length}
                    </span>
                    <img src="/assets/arrow-right.png" className="w-3 h-3 img-theme opacity-50 group-hover:opacity-100" />
                  </div>
                </button>

                <hr className="border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] border-opacity-30 w-full" />

                <button
                  className="flex items-center justify-between px-4 py-4 transition-all duration-200 w-full hover:bg-[var(--bg-secondary)] group"
                  onClick={() => setIsBlockList(true)}
                >
                  <div className="flex gap-3 items-center">
                    <img src="/assets/Block_Contacts.png" className="w-5 h-5 img-theme" />
                    <span className="text-[var(--text-primary)]     text-base font-gilroy_semibold">
                      <TextTranslate text="Block Contacts" />
                    </span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <span className="text-[var(--text-secondary)] font-gilroy_regular  group-hover:text-[var(--text-primary)] text-sm">
                      {BlockUserList?.user_blocklist.length}
                    </span>
                    <img src="/assets/arrow-right.png" className="w-3 h-3 img-theme opacity-50 group-hover:opacity-100" />
                  </div>
                </button>

                <hr className="border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] border-opacity-30 w-full" />

                <button
                  className="flex items-center justify-between px-4 py-4 transition-all duration-200 w-full hover:bg-[var(--bg-secondary)] group"
                  onClick={() => {
                    setSelectedOption("TermsConditions");
                    setIsDetailScreen(true);
                  }}
                >
                  <div className="flex gap-3 items-center">
                    <img src="/assets/T&C.png" className="w-5 h-5 img-theme" />
                    <span className="text-[var(--text-primary)]     text-base font-gilroy_semibold">
                      <TextTranslate text="Terms & Conditions" />
                    </span>
                  </div>
                  <img src="/assets/arrow-right.png" className="w-3 h-3 img-theme opacity-50 group-hover:opacity-100" />
                </button>

                <hr className="border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] border-opacity-30 w-full" />

                <button
                  className="flex items-center justify-between px-4 py-4 transition-all duration-200 w-full hover:bg-[var(--bg-secondary)] group"
                  onClick={() => {
                    setSelectedOption("PrivacyPolicy");
                    setIsDetailScreen(true);
                  }}
                >
                  <div className="flex gap-3 items-center">
                    <img src="/assets/Privacy_Policy.png" className="w-5 h-5 img-theme" />
                    <span className="text-[var(--text-primary)]     text-base font-gilroy_semibold">
                      <TextTranslate text="Privacy Policy" />
                    </span>
                  </div>
                  <img src="/assets/arrow-right.png" className="w-3 h-3 img-theme opacity-50 group-hover:opacity-100" />
                </button>

                <hr className="border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] border-opacity-30 w-full" />

                <button className="flex items-center justify-between px-4 py-4 transition-all duration-200 w-full hover:bg-[var(--bg-secondary)]"
                  onClick={() => dispatch(showModal("Language"))}>
                  <div className="flex gap-3 items-center">
                    <img src="/assets/language.png" className="w-5 h-5 img-theme" />
                    <span className="text-[var(--text-primary)]     text-base font-gilroy_semibold">
                      <TextTranslate text="Language" />
                    </span>
                  </div>
                </button>
                <hr className="border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] border-opacity-30 w-full" />

                <button
                  className="flex items-center justify-between px-4 py-4 transition-all duration-200 w-full hover:bg-[var(--bg-secondary)]"
                  onClick={toggleTheme}
                >
                  <div className="flex gap-3 items-center">
                    {theme === "dark" ? (
                      <IoMoonOutline className="w-5 h-5 text-[var(--text-primary)]" />
                    ) : (
                      <IoSunnyOutline className="w-5 h-5 text-[var(--text-primary)]" />
                    )}
                    <span className="text-[var(--text-primary)]     text-base font-gilroy_semibold">
                      Switch Appearance
                    </span>
                  </div>

                  <div className="relative">
                    <div
                      className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-300 ${theme === "dark" ? "bg-[var(--text-secondary)]" : "bg-[var(--border-color)]"
                        }`}
                    >
                      <div
                        className={`bg-[var(--bg-primary)] w-[18px] h-[18px] rounded-full shadow-md transform transition-transform duration-300 ${theme === "dark" ? "translate-x-5" : "translate-x-0"
                          }`}
                      />
                    </div>
                  </div>
                </button>

                <hr className="border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] border-opacity-30 w-full" />

                <button
                  className="flex items-center justify-between px-4 py-4 transition-all duration-200 w-full hover:bg-[var(--bg-secondary)]"
                  onClick={() => setIsLogout(true)}
                >
                  <div className="flex gap-3 items-center">
                    <img src="/assets/logout.png" className="w-5 h-5 " />
                    <span className="font-gilroy_semibold text-base text-[#FF2525]">
                      <TextTranslate text="Logout" />
                    </span>
                  </div>
                </button>



                <hr className="border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] border-opacity-30 w-full" />
              </div>
            </div>


            <div className="pb-6 sm:mt-10 flex justify-center">
              <button
                className="py-3 mt-5 rounded-xl text-white font-gilroy_md     text-base hover:opacity-90 w-[60%] bg-gradient-custom"
                onClick={() => setIsDelete(true)}
              >
                <TextTranslate text="Delete Account" />
              </button>
            </div>
          </div>
        }

        {/* Detail Content Section */}
        <div
          className={`mt-8 px-2 md:px-6 rounded-lg w-full flex justify-center overflow-y-auto ${selectedOption ? "block" : "hidden sm:block"}
            }`}
        >
          <div className="w-full flex justify-center">
            {selectedOption === "SavedBookmark" && (
              <SavedBookmark onBack={() => setSelectedOption("")} />
            )}
            {selectedOption === "TermsConditions" && (
              <TermsConditions onBack={() => setSelectedOption("")} />
            )}
            {selectedOption === "PrivacyPolicy" && (
              <PrivacyPolicy onBack={() => setSelectedOption("")} />
            )}
          </div>
        </div>
      </div>
      {blockList && <BlockContacts />}
      {isDelete && <Delete />}
      {isLogout && <Logout />}
      {isLanguageModalVisible && <Language />}
    </>
  );
};

export default Settings;
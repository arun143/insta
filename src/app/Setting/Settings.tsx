"use client";
import React, { useState } from "react";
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

const Settings = () => {
  const [selectedOption, setSelectedOption] = useState("SavedBookmark");
  const [blockList, setIsBlockList] = useState(false);
  const [isDelete, setIsDelete] = useState(false);
  const [isLanguage,setIsLanguage] = useState(false);
  const [isLogout, setIsLogout] = useState(false);
  const dispatch = useAppDispatch();
  const router = useRouter();

  const token = Cookies.get("Snapta_auth_token");
  const {
    data: BlockUserList,
    error,
    refetch,
  } = useGetBlockedUserListQuery({ token: token || "" });
  console.log("Blocked User 1111", BlockUserList?.user_blocklist);
  const hideOptionNames = useAppSelector((state) => state.hideOption.hideOptionNames)
  console.log("Oprion names #$@1",hideOptionNames)

  const {
    data: BookmarkUserList,
    error: bookmarkError,
    refetch: bookmarkRefetch,
  } = useGetBookmarkPostListQuery({ token: token || "" });

  const UserData = useGetUserProfileDetailsQuery({ token: token || "" });
  const user_profile = UserData?.data?.user_data;

  const [isDetailScreen, setIsDetailScreen] = useState(false);
  const activePanel = useAppSelector((state) => state.hideOption.activePanel)
  console.log("Active Panel @#$#14",activePanel)

  const isLanguageModalVisible = useAppSelector((state) => state.modals.Language)

  const handleUsernameClick = (userId: string) => {
      router.push("/Profile");
    };

  return (
    <>
      <div className="md:flex w-full 2xl:gap-24 h-screen overflow-x-hidden overflow-y-auto">
        {/* Sidebar */}
        {activePanel!== "Notification"  && activePanel!== "Search" &&
         <div
          className={`flex flex-col pb-10 xl:pb-0 justify-between min-h-screen bg-[#FFFFFF] shadow-lg ${
            isDetailScreen ? "hidden sm:block" : "block"
          }`}
        >
          <div className="max-w-md">
            <div className="text-center mb-6">
              <div className="relative h-[250px] lg:w-[400px] w-full">
                <div className="relative sm:w-full sm:h-[300px] h-[220px]">
                  {/* <!-- Cover Image --> */}
                  <img
                    src="/assets/SettingsProfileBackground.png"
                    className="absolute w-full h-full object-cover"
                  />

                  {/* <!-- Gradient Overlay --> */}
                  <div className="absolute inset-0 h-28">
                    <img
                      src="/assets/SettingsShadowProfile.png"
                      className="absolute inset-0"
                    />
                  </div>
                </div>
                <div className="absolute sm:bottom-[-100px] bottom-[-50px] w-full flex flex-col items-center">
                  {/* Rounded Profile */}
                  <div className="flex items-center justify-around w-full sm:px-24">
                    {/* Profile Image (Centered) */}
                    <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-lg">
                      <img
                        src={user_profile?.profile_pic}
                        width={100}
                        height={100}
                        alt="profile"
                        className="rounded-full w-[117] h-[117]"
                      />
                    </div>
                  </div>

                  {/* Name Below Profile Picture */}
                  <p className="sm:mt-4 font-semibold text-lg font-gilroy_semibold text-center cursor-pointer" onClick={() => handleUsernameClick(String(user_profile?.id))}>
                    {user_profile?.username}
                  </p>
                  <div className="flex bg-[#F6F6F6] rounded-xl background-blur place-items-center gap-1 px-3 py-0.5 mt-2">
                    <img src="/assets/online.png" className="w-2.5 h-2.5" />
                    <p className="font-gilroy_md text-center text-sm text-[#252525]">
                      Online
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-20">
              {/* Bookmark */}
              <hr className="bg-gradient-bg mx-4"></hr>
              <button
                className="flex xl:items-center justify-between px-8 transition-all duration-200 w-full"
                onClick={() => {
                  setSelectedOption("SavedBookmark");
                  setIsDetailScreen(true);
                }}
              >
                <div className="flex gap-3">
                  <img src="/assets/Bookmark.png" className="w-5 h-5" />
                  <span className=" text-[#000000] font-medium text-base font-gilroy_semibold">
                    <TextTranslate text="Saved Bookmark"/>
                  </span>
                </div>
                <div className="flex gap-1 place-items-center">
                  <span className="text-[#B0B0B0] font-gilroy_regular text-sm">
                    {BookmarkUserList?.bookmark_post_list.length}
                  </span>
                  <img src="/assets/arrow-right.png" className="w-3 h-3" />
                </div>
              </button>

              <hr className="bg-gradient-bg mx-4"></hr>
              {/* Dark Mode */}
              {/* <button className="flex items-center justify-between px-8 transition-all duration-200 w-full">
                <div className="flex gap-3">
                  <img src="/assets/Dark_Mode.png" className="w-5 h-5" />
                  <span className=" text-[#000000] font-medium text-base font-gilroy_semibold">
                    Dark Mode
                  </span>
                </div>
                <div className="flex gap-3">
                  Toggle Button
                  <label className="flex cursor-pointer select-none items-center">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={handleCheckboxChange}
                        className="sr-only"
                      />
                      <div className="block h-6 w-[46px] rounded-full border border-custom lg:text-base "></div>
                      <div className="dot absolute left-1 top-1 h-4 w-4 rounded-full bg-gradient-custom transition"></div>
                    </div>
                  </label>
                </div>
              </button>

              <hr className="bg-gradient-bg mx-4"></hr> */}
              {/* Block Contacts */}
              <button
                className="flex items-center justify-between px-8 transition-all duration-200 w-full"
                onClick={() => setIsBlockList(true)}
              >
                <div className="flex gap-3">
                  <img src="/assets/Block_Contacts.png" className="w-5 h-5" />
                  <span className=" text-[#000000] font-medium text-base font-gilroy_semibold">
                    <TextTranslate text="Block Contacts"/>
                  </span>
                </div>
                <div className="flex gap-1 place-items-center">
                  <span className="text-[#B0B0B0] font-gilroy_regular text-sm ">
                    {BlockUserList?.user_blocklist.length}
                  </span>
                  <img src="/assets/arrow-right.png" className="w-3 h-3" />
                </div>
              </button>

              <hr className="bg-gradient-bg mx-4"></hr>
              {/* Terms & Conditions */}
              <button
                className="flex items-center justify-between px-8 transition-all duration-200 w-full"
                onClick={() => {
                  setSelectedOption("TermsConditions");
                  setIsDetailScreen(true);
                }}
              >
                <div className="flex gap-3">
                  <img src="/assets/T&C.png" className="w-5 h-5" />
                  <span className=" text-[#000000] font-medium text-base font-gilroy_semibold">
                    <TextTranslate text="Terms & Conditions"/>
                  </span>
                </div>
                <div className="flex gap-3">
                  <img src="/assets/arrow-right.png" className="w-3 h-3" />
                </div>
              </button>

              <hr className="bg-gradient-bg mx-4"></hr>
              {/* Privacy Policy */}
              <button
                className="flex items-center justify-between px-8 transition-all duration-200 w-full"
                onClick={() => {
                  setSelectedOption("PrivacyPolicy");
                  setIsDetailScreen(true);
                }}
              >
                <div className="flex gap-3">
                  <img src="/assets/Privacy_Policy.png" className="w-5 h-5" />
                  <span className=" text-[#000000] font-medium text-base font-gilroy_semibold">
                    <TextTranslate text="Privacy Policy"/>
                  </span>
                </div>
                <div className="flex gap-3">
                  <img src="/assets/arrow-right.png" className="w-3 h-3" />
                </div>
              </button>

              <hr className="bg-gradient-bg mx-4 "></hr>

              {/* Language =============================== */}
              <button className="flex items-center justify-between px-8 transition-all duration-200 w-full"
                 onClick={() => dispatch(showModal("Language"))}>
                  <div className="flex gap-3">
                    <img src="/assets/language.png" className="w-5 h-5"/>
                    <span className="font-gilroy_semibold text-base text-[#000000]">
                      <TextTranslate text="Language"/>
                    </span>
                  </div>
              </button>

              <hr className="bg-gradient-bg mx-4 border-opacity-10"></hr>
              {/* Logout */}
              <button
                className="flex items-center justify-between px-8 transition-all duration-200 w-full"
                onClick={() => setIsLogout(true)}
              >
                <div className="flex gap-3">
                  <img src="/assets/logout.png" className="w-5 h-5" />
                  <span className="font-gilroy_semibold text-base text-[#FF2525]">
                    <TextTranslate text="Logout"/>
                  </span>
                </div>
              </button>

              <hr className="bg-gradient-bg mx-4 border-opacity-10"></hr>
            </div>
          </div>
          {/* Delete Account Button */}
          <div className="pb-6 flex justify-center ">
            <button
              className="py-3 mt-5 rounded-xl text-white font-gilroy_md font-medium text-base hover:opacity-90 w-[60%] bg-gradient-custom"
              // style={{ background: "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)"}}
              onClick={() => setIsDelete(true)}
            >
              <TextTranslate text="Delete Account"/>
            </button>
          </div>
        </div>
        }
        

        {/* Main Content Section (Centered Horizontally) */}

        <div
          className={`mt-8 md:p-6 rounded-lg place-items-center w-full overflow-y-auto ${
            isDetailScreen ? "block" : "hidden sm:block"
          }`}
        >
          {selectedOption === "SavedBookmark" && (
            <SavedBookmark onBack={() => setIsDetailScreen(false)} />
          )}
          {selectedOption === "TermsConditions" && (
            <TermsConditions onBack={() => setIsDetailScreen(false)} />
          )}
          {selectedOption === "PrivacyPolicy" && (
            <PrivacyPolicy onBack={() => setIsDetailScreen(false)} />
          )}
        </div>
      </div>
      {blockList && <BlockContacts onClose={() => setIsBlockList(false)} />}
      {isDelete && <Delete onClose={() => setIsDelete(false)} />}
      {isLogout && <Logout onClose={() => setIsLogout(false)} />}
      {isLanguageModalVisible && <Language />}
    </>
  );
};

export default Settings;

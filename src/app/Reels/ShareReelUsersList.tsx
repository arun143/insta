"use client";
import React, { useState, useMemo } from "react";
import { useGetMyAllFollowingQuery } from "../store/api/GetMyFollowing";
import Cookies from "js-cookie";
import Image from "next/image";
import { useRouter } from "next/navigation";
import NoPostGif from "../../../public/assets/NoPost.png";
import { hideModal } from "@/app/store/Slice/modalSlice";
import { useAppDispatch, useAppSelector } from "@/app/hooks/hooks";
import useApiPost from "@/app/hooks/postData";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
// import {User} from '../../types/SearchUserType'
import toast from "react-hot-toast";
import ShareReel from "./ShareReel";
import { ClipLoader } from "react-spinners";
import { incrementShareCount, setShareCount } from "../store/Slice/ReelIdSlice";
import { setUserId } from "../store/Slice/SetUserIdForChatOpen";
import { useGetAllUsersQuery } from "../store/api/AllUsersList";
import TextTranslate from "../utils/TextTranslate";
import { useTranslateText } from "../hooks/useTranslate";

function ShareReelUsersList({
  onShareSuccess,
}: {
  onShareSuccess: () => void;
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const token = Cookies.get("Snapta_auth_token");
  const {
    data: UsersData,
    refetch,
    isLoading,
  } = useGetAllUsersQuery({ token: token || "" }); //All User data

  const router = useRouter();
  const translate = useTranslateText();
  const [selectedUserId, setSelectedUserId] = useState("");
  const dispatch = useAppDispatch();
  const isShareReelOpen = useAppSelector((state) => state.modals.ShareReel);

  const handleUsernameClick = (userId: string) => {
    setSelectedUserId(userId);
    // Cookies.set("user_id", userId);
    dispatch(setUserId(userId));
    dispatch(hideModal("ShareReel"))
    router.push("/Profile");
  };

  function onClose() {
    dispatch(hideModal("ShareReel"));
  }

  // To share story
  const { postData, loading, error } = useApiPost();
  const ReelId = useAppSelector((state) => state.ReelId.id);
  console.log("Current Story @12", ReelId);
  const handleShareReel = (toUser: any) => {
    // Close and toast immediately
    onClose();
    toast.success("Reel Shared Successfully!");

    // Call API in background
    postData("/new_chat_api", {
      to_user: toUser,
      type: "reel",
      event_name: "message",
      reel_id: ReelId,
    })
      .then(() => {
        dispatch(incrementShareCount());
        onShareSuccess(); // optional callback
      })
      .catch((error) => {
        // Optional: handle errors, maybe show error toast
        console.error("Error sharing reel:", error);
      });
  };

  const shareReel = useAppSelector((state) => state.modals.ShareReel);
  console.log("Share story @@12", shareReel);
  // const TYPE =  currentStory?.type
  // console.log("Type @12345",TYPE)
  if (!isShareReelOpen) return null;

  const users: User[] = Array.isArray(UsersData?.tag_users)
    ? UsersData?.tag_users
    : [];
  const filteredUsers = useMemo(() => {
    return users.filter(
      (user) =>
        (user?.first_name + " " + user?.last_name || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        user?.username?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [users, searchTerm]);

  return (
    <>
      {/* <Dialog open={isShareReelOpen} onClose={onClose}>
        <DialogContent> */}

      {isShareReelOpen && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm z-[50]">
          <div className="relative bg-white py-6 rounded-xl shadow-lg sm:w-96 w-[300px] text-center max-h-[500] ">
            <button
              className="absolute text-sm top-2 right-2 text-[#1B191F]  rounded-full px-3 py-1"
              onClick={onClose}
            >
              ✕
            </button>
            <div className=" place-items-center mb-4">
              <p className=" font-semibold text-base text-center font-gilroy_semibold text-[#000000]">
                <TextTranslate text="Share Reel"/>
              </p>
              {/* <img src="/assets/AddPost_BottomVector.png" className="w-20" /> */}
              <img src="/assets/AddPost_BottomVector.png" className="w-20" />
            </div>
            {/* Search field */}
            {isLoading ? (
              <>
                <ClipLoader
                  loading={isLoading}
                  size={10}
                  data-testid="loader"
                  aria-label="Loading Spinner"
                  color="#452B7A"
                />
              </>
            ) : (
              <>
                {isLoading ? (
                  <>
                    <ClipLoader
                      loading={isLoading}
                      size={15}
                      data-testid="loader"
                      aria-label="Loading Spinner"
                      color="#452B7A"
                    />
                  </>
                ) : (
                  <>
                    {UsersData?.tag_users.length > 0 ? (
                      <>
                        {/* Search term */}
                        <div className="flex flex-col mt-4 px-4">
                          <div className="relative ">
                            <div className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 flex items-center">
                              <img
                                src="/assets/follower_search.png"
                                alt="Search"
                                className="w-5 h-5"
                              />
                            </div>

                            <input
                              type="text"
                              className="border border-gray-500 bg-[#000000] bg-opacity-[4%] border-opacity-[2%] rounded-lg w-full py-2 my-1 pl-12 placeholder:text-sm placeholder:text-[#A4A4A4]  focus:outline-none focus:ring-1 focus:ring-gray-600"
                              placeholder={translate("Search Here")}
                              value={searchTerm}
                              onChange={(e) => setSearchTerm(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="mt-4 px-4 max-h-[300px] overflow-y-auto">
                          {searchTerm ? (
                            // Searched users shown
                            <div className="mt-4 max-h-48 overflow-y-auto">
                              {isLoading ? (
                                <p className="text-gray-500 text-center">
                                  Loading...
                                </p>
                              ) : filteredUsers.length > 0 ? (
                                filteredUsers.map((user) => (
                                  <div
                                    // key={user.user_id}
                                    className="p-2 flex items-center justify-between cursor-pointer hover:bg-gray-100 rounded-md"
                                    onClick={() => {
                                      setSearchTerm(""); // Clear search after selecting a user
                                    }}
                                  >
                                    <div className="flex">
                                      <img
                                        src={
                                          user.profile_pic ||
                                          "/assets/default_user.png"
                                        }
                                        alt={user.first_name}
                                        className="w-10 h-10 rounded-full mr-3"
                                      />
                                      <div className="flex flex-col">
                                        <button
                                          onClick={() =>
                                            handleUsernameClick(
                                              user?.follow_user_id
                                            )
                                          }
                                        >
                                          <p className="text-left font-gilroy_semibold text-[#000000] text-sm font-semibold">
                                            {" "}
                                            {user.first_name} {user.last_name}
                                          </p>
                                          <p className="text-[#747474] font-gilroy_md text-sm text-left">
                                            {user.username}
                                          </p>
                                        </button>
                                      </div>
                                    </div>
                                    <button
                                      className={`rounded-xl border border-borderCustom bg-gradient-custom text-[#FFFFFF] font-gilroy_md text-xs hover:opacity-90 h-fit px-4 py-2`}
                                      onClick={() =>
                                        handleShareReel(user?.to_user)
                                      }
                                    >
                                      {loading ? (
                                        <>
                                          <ClipLoader
                                            loading={loading}
                                            color="#452B7A"
                                          />
                                        </>
                                      ) : (
                                        <><TextTranslate text="Send"/></>
                                      )}
                                    </button>
                                  </div>
                                ))
                              ) : (
                                // user not available
                                <p className="text-gray-500 text-center">
                                  <TextTranslate text="No users found"/>
                                </p>
                              )}
                            </div>
                          ) : (
                            // All users shown
                            <>
                              {UsersData?.tag_users.map((following) => (
                                <div className="flex justify-between items-center py-2 px-4 ">
                                  <div className="flex gap-3">
                                    <img
                                      src={following?.profile_pic}
                                      alt={"Profile Image"}
                                      className="profileimageborderocolor h-12 w-12 object-cover rounded-full"
                                      width={128}
                                      height={128}
                                    />

                                    <div className="py-1">
                                      <button
                                        onClick={() =>
                                          handleUsernameClick(
                                            following?.user_id
                                          )
                                        }
                                      >
                                        <p className="font-gilroy_semibold text-[#000000] text-sm font-semibold text-left">
                                          {following?.first_name}{" "}
                                          {following?.last_name}
                                        </p>
                                        <p className="text-[#747474] text-left font-gilroy_md text-sm">
                                          {following?.username}
                                        </p>
                                      </button>
                                    </div>
                                  </div>

                                  <button
                                    className={`rounded-xl border border-borderCustom bg-gradient-custom text-[#FFFFFF] font-gilroy_md text-xs hover:opacity-90 h-fit w-[70] py-2`}
                                    onClick={() =>
                                      handleShareReel(following?.user_id)
                                    }
                                  >
                                    <TextTranslate text="Send"/>
                                  </button>
                                </div>
                              ))}
                            </>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col justify-center items-center py-28">
                        <Image
                          src={NoPostGif}
                          alt="No posts available"
                          className="w-20 h-20"
                        />
                        <span className="text-[#000000] opacity-[59%] font-gilroy_md text-base">
                          <TextTranslate text="No users found"/>
                        </span>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default ShareReelUsersList;

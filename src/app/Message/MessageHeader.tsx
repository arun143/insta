"use client";
import React, { useEffect } from "react";
import { useAppSelector } from "../hooks/hooks";
import { useGetAllOnlineUserQuery } from "../store/api/OnlineUserList";
import Cookies from "js-cookie";
import RoundedShimmer from "../components/RoundedShimmer";
import { IoChevronBackOutline } from "react-icons/io5";
import { useAppDispatch } from "../hooks/hooks";
import { setUserId } from "../store/Slice/SetUserIdForChatOpen";
import { useRouter } from "next/navigation";

interface MessageHeaderProps {
  handleBack: () => void;
}

function MessageHeader({ handleBack }: MessageHeaderProps) {
  const selectedUser = useAppSelector((state) => state.chat.selectedUser);
  const token = Cookies.get("Snapta_auth_token");
  const {
    data: OnlineUserList,
    refetch: OnlineUserListRefetch,
    isLoading,
  } = useGetAllOnlineUserQuery({ token: token || "" });
  const OnlineUsers = OnlineUserList?.online_user;
  console.log("Online @@1234 #$", selectedUser?.second_id);
  console.log("User Id @#12 *&", OnlineUsers);
  const dispatch = useAppDispatch();

  const id = OnlineUsers?.some(
    (user) => user.user_id === Number(selectedUser?.second_id)
  );
  console.log("Id 2343 $%", id);
  const router = useRouter();
  const handleUsernameClick = (userId: string) => {
    // Cookies.set("user_id", userId);
    dispatch(setUserId(userId));

    router.push("/Profile");
  };

  useEffect(() => {
    const interval = setInterval(() => {
      OnlineUserListRefetch(); // refetch every 5 seconds
    }, 5000);

    return () => clearInterval(interval); // cleanup on unmount
  }, [OnlineUserListRefetch]);

  return (
    <>
      {/* Header */}
      {selectedUser ? (<>
       <div className="flex justify-between sm:px-6 px-4 py-4 border-b border-[var(--border-color)]">
        <div className="flex items-center sm:gap-4 gap-1">
          <button className="md:hidden text-xl mr-2 text-[var(--text-primary)] " onClick={handleBack}>
            <IoChevronBackOutline />
          </button>
          {isLoading ? (
            <>
              <div className="w-9 h-9">
                <RoundedShimmer />
              </div>
            </>
          ) : (
            <>
              <img
                src={selectedUser?.profile_pic}
                alt="profile"
                className="w-12 h-12 rounded-full border border-[var(--border-color)] object-cover"
              />
            </>
          )}

          <div>
            <h2
              className="font-semibold text-[var(--text-primary)] font-gilroy_medium cursor-pointer"
              onClick={() => handleUsernameClick(selectedUser?.second_id)}
            >
              {selectedUser?.first_name}
            </h2>
            <p
              className={`font-gilroy_md text-xs ${
                OnlineUsers?.some(
                  (user) => user.user_id === Number(selectedUser?.second_id)
                )
                  ? "text-green-600"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              {OnlineUsers?.some(
                (user) => user.user_id === Number(selectedUser?.second_id)
              )
                ? "Online"
                : "Offline"}
            </p>
          </div>
        </div>
      </div>
      </>) : (<></>)}
      
    </>
  );
}

export default MessageHeader;

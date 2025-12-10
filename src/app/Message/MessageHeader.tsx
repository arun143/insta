"use client";
import React, { useEffect } from "react";
import { useAppSelector } from "../hooks/hooks";
import { useGetAllOnlineUserQuery } from "../store/api/OnlineUserList";
import Cookies from "js-cookie";
import RoundedShimmer from "../components/RoundedShimmer";
import { IoArrowBackOutline } from "react-icons/io5";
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
       <div className="flex justify-between sm:px-6 px-4 py-4 border border-[#E5E7EB]">
        <div className="flex items-center sm:gap-4 gap-1">
          <button className="md:hidden text-xl mr-2 " onClick={handleBack}>
            <IoArrowBackOutline />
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
                className="w-9 h-9 rounded-full"
              />
            </>
          )}

          <div>
            <h2
              className="font-semibold text-[#000000] font-gilroy_bold cursor-pointer"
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
                  : "text-[#7D7D7D]"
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

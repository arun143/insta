// components/UserCard.tsx
"use client";
import React from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { User } from "../../types/SearchUserType";
import { useAppDispatch } from "@/app/hooks/hooks";
import { setUserId } from "@/app/store/Slice/SetUserIdForChatOpen";
import TextTranslate from "@/app/utils/TextTranslate";

interface UserCardProps {
  user: User;
  onFollow: (userId: string) => void;
  onClose: () => void;
}

const UserCard: React.FC<UserCardProps> = ({
  user,
  onFollow,
  onClose,
}) => {
  const router = useRouter();
  const dispatch = useAppDispatch()
  const handleUsernameClick = (userId: string) => {
    // Cookies.set("user_id", userId);
        dispatch(setUserId(userId))
    
    router.push("/Profile");
    onClose();
  };

  return (
    <div className="flex justify-between items-center py-2 px-4 hover:bg-gray-100 rounded-md">
      <div className="flex gap-3 items-center">
        <img
          src={user.profile_pic || "/assets/default_user.png"}
          alt={user.first_name || "User"}
          className="h-12 w-12 rounded-full object-cover profileimageborderocolor"
        />

        <div className="py-1 place-items-start">
          <button onClick={() => handleUsernameClick(user.follow_user_id)}>
            <h2 className="font-gilroy_semibold text-[#000000] text-sm font-semibold">
              {user.first_name}
            </h2>
          </button>
          <p className="text-[#747474] font-gilroy_md text-sm">
            {user.username}
          </p>
        </div>
      </div>

      {user.is_me === "0" && <button
        className={`rounded-xl font-gilroy_md border text-xs h-fit w-[80px] py-1.5 transition-all duration-300
          ${
            user.is_follow === "1"
              ? "text-[#000000] hover:opacity-90 border-borderCustom"
              : " text-[#FFFFFF] bg-transparent border bg-gradient-custom"
          }`}
        onClick={() => onFollow(user.follow_user_id)}
      >
        {user.is_follow === "1" ? <TextTranslate text="Following"/> : <TextTranslate text="Follow"/>}
      </button>}
      
    </div>
  );
};

export default UserCard;

"use client";
import React, { useEffect, useState, useMemo } from "react";
import Cookies from "js-cookie";
import { useGetMyAllFollowingQuery } from "../store/api/GetMyFollowing";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import { hideModal } from "../store/Slice/modalSlice";

function TaggedPeopleList() {
  const dispatch = useAppDispatch();
  const token = Cookies.get("Snapta_auth_token");

  const { data: MyFollowingData } = useGetMyAllFollowingQuery({
    token: token || "",
  });

  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  // Load selected users from localStorage on mount
  useEffect(() => {
    const storedUsers = JSON.parse(
      localStorage.getItem("selectedUsers") || "[]"
    );
    setSelectedUsers(storedUsers);
  }, []);

  // Filter to show only the selected user objects
  // const selectedUserDetails = MyFollowingData?.follower?.filter(user =>
  //   selectedUsers.includes(user.to_user)
  // ) || [];

  const selectedUserDetails = useMemo(() => {
    return (
      MyFollowingData?.follower?.filter((user) =>
        selectedUsers.includes(user.to_user)
      ) || []
    );
  }, [MyFollowingData, selectedUsers]);

  const handleRemoveUser = (userId: string) => {
    setSelectedUsers((prevUsers) => {
      const updated = prevUsers.filter((id) => id !== userId);
      localStorage.setItem("selectedUsers", JSON.stringify(updated));

      if(selectedUsers.length === 1)
      {
        dispatch(hideModal("TaggedPeopleList"))
    window.dispatchEvent(new Event("storage")); // Trigger manual update

      }
      return updated;
    });
  };

  

  const close = () => {
    dispatch(hideModal("TaggedPeopleList"));
    window.dispatchEvent(new Event("storage")); // Trigger manual update
  };

  const isTaggedPeopleModalVisible = useAppSelector(
    (state) => state.modals.TaggedPeopleList
  );
  if (!isTaggedPeopleModalVisible) return null;

  console.log("Selected Users @#$12", selectedUserDetails);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#000000] bg-opacity-50 z-[9999]">
      <div className="relative bg-white py-6 px-4 rounded-lg shadow-lg sm:w-96 w-80">
        <button
          onClick={close}
          className="absolute top-2 right-2 text-[#000000] rounded-full p-2"
        >
          ✕
        </button>

        <div className="flex flex-col items-center">
          <p className="font-medium text-sm text-center font-gilroy_semibold text-[#000000]">
            Tagged People
          </p>
          <img src="/assets/tag_vector.png" className="w-20 mt-1" />
        </div>

        {/* Tagged Users List */}
        <div className="mt-4 max-h-60 overflow-y-auto">
          {selectedUserDetails.length > 0 ? (
            selectedUserDetails.map((user) => (
              <div
                key={user.to_user}
                className="p-2 border-b border-gray-200 flex items-center justify-between cursor-pointer hover:bg-gray-100 rounded-md"
              >
                <div className="flex items-center">
                  <img
                    src={user.profile_pic || "/assets/default_user.png"}
                    alt="User"
                    className="w-10 h-10 rounded-full mr-3"
                  />
                  <div>
                    <h3 className="font-gilroy_semibold text-[#000000] text-sm font-semibold">
                      {user.first_name} {user.last_name}
                    </h3>
                    <p className="text-[#747474] font-gilroy_md text-sm">
                      {user.username}
                    </p>
                  </div>
                </div>
                <button
                  className="border border-custom text-[#452B7A] rounded-xl w-[70px] font-gilroy_md text-xs p-2"
                  onClick={() => handleRemoveUser(user.to_user)}
                >
                  Remove
                </button>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-sm text-center mt-2">
              No tagged people
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default TaggedPeopleList;

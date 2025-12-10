import React, { useState, useMemo } from "react";
import { useGetAllUsersQuery } from "../store/api/AllUsersList";
import Cookies from "js-cookie";
import { useGetMyAllFollowingQuery } from "../store/api/GetMyFollowing";
import TextTranslate from "../utils/TextTranslate";

interface User {
  to_user: string;
  first_name: string;
  last_name?: string;
  username: string;
  profile_pic?: string;
}

interface TagPeopleProps {
  isOpen: boolean;
  onClose: () => void;
}

const TagPeople: React.FC<TagPeopleProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const token = Cookies.get("Snapta_auth_token");
  const { data, isLoading } = useGetAllUsersQuery({ token: token || "" });
  const { data: MyFollowingData } = useGetMyAllFollowingQuery({
    token: token || "",
  });

  const allUsers: User[] = Array.isArray(MyFollowingData?.follower)
    ? MyFollowingData?.follower
    : [];

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);

  React.useEffect(() => {
    const storedUsers = localStorage.getItem("selectedUsers");
    if (storedUsers) {
      const selectedIds = JSON.parse(storedUsers) as string[];
      const selected = allUsers.filter((user) =>
        selectedIds.includes(user.to_user)
      );
      setSelectedUsers(selected);
    }
  }, [allUsers]);

  const isUserSelected = (userId: string) => {
    const stored = localStorage.getItem("selectedUsers");
    if (!stored) return false;
    const storedIds = JSON.parse(stored) as string[];
    return storedIds.includes(userId);
  };

  const displayedUsers = useMemo(() => {
    return allUsers.filter(
      (user) =>
        searchTerm.trim() === "" ||
        `${user.first_name} ${user.last_name || ""}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        user.username.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [allUsers, searchTerm]);

  // ✅ Select/deselect user

  const handleSelectUser = (user: User) => {
    const updatedUsers = [...selectedUsers, user];
    setSelectedUsers(updatedUsers);
    localStorage.setItem(
      "selectedUsers",
      JSON.stringify(updatedUsers.map((u) => u.to_user))
    );
  };

  const handleRemoveUser = (userId: string) => {
    const updated = selectedUsers.filter((user) => user.to_user !== userId);
    setSelectedUsers(updated);
    localStorage.setItem(
      "selectedUsers",
      JSON.stringify(updated.map((u) => u.to_user))
    );
  };

  const handleAddUsers = () => {
    const selectedUserIds = selectedUsers.map((user) => user.to_user);
    localStorage.setItem("selectedUsers", JSON.stringify(selectedUserIds));
    onClose();
    window.dispatchEvent(new Event("storage")); // Trigger manual update
  };

  console.log("Selected User Details @#12", selectedUsers);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 backdrop-blur-sm z-50">
      <div className="bg-white p-6 rounded-2xl shadow-xl sm:w-[450px] w-[300px] h-[640px] flex flex-col relative">
        {/* Close Button */}
        

        {/* Header */}
        <div className="flex flex-col items-center">
          <p className="font-medium text-sm text-center font-gilroy_semibold text-[#000000]">
            Tag Profile
          </p>
          <img src="/assets/BottomStroke.png" className="w-16 mt-1" />
        </div>

        {/* Search */}
        <div className="mt-4">
          <div className="relative">
            <div className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 flex items-center">
              <img
                src="/assets/tag_search.png"
                alt="Search"
                className="w-5 h-5"
              />
            </div>
            <input
              type="text"
              className="border border-gray-500 bg-[#00000005] border-opacity-10 rounded-lg w-full py-2 pl-12 placeholder:text-sm placeholder:text-[#0000004F] bg-white focus:outline-none focus:ring-1 focus:ring-gray-600"
              placeholder="Search for a User"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* User List */}
        <div className="mt-4 flex-grow overflow-y-auto">
          {isLoading ? (
            <p className="text-gray-500 text-center">Loading...</p>
          ) : displayedUsers.length > 0 ? (
            displayedUsers.map((user) => (
              <div
                key={user.to_user}
                className="flex justify-between items-center py-2 border-b border-gray-200"
              >
                <div className="flex gap-3">
                  <img
                    src={user?.profile_pic}
                    alt={"Profile Image"}
                    className="profileimageborderocolor h-12 w-12 object-cover rounded-full"
                  />
                  <div className="py-1">
                    <button>
                      <p className="font-gilroy_semibold text-[#000000] text-sm font-semibold text-left">
                        {user?.first_name} {user?.last_name}
                      </p>
                      <p className="text-[#747474] text-left font-gilroy_md text-sm">
                        {user?.username}
                      </p>
                    </button>
                  </div>
                </div>

                <button
                  onClick={() =>
                  isUserSelected(user.to_user)  
                      ? handleRemoveUser(user.to_user)
                      : handleSelectUser(user)
                  }
                  className={`rounded-xl font-gilroy_md text-xs w-[70px] p-2
              ${
                isUserSelected(user.to_user)
                  ? "border border-custom text-[#452B7A]"
                  : "bg-borderCustom text-[#FFFFFF]"
              }`}
                >
                  {isUserSelected(user.to_user)
                    ? "Remove"
                    : "Add"}
                </button>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center"><TextTranslate text="No users found"/></p>
          )}
        </div>

        {/* Fixed Submit Button */}
        <div className="pt-4 flex justify-center">
          <button
            onClick={handleAddUsers}
            className="py-3 rounded-2xl text-[#FFFFFF] w-[60%] text-sm font-gilroy_md hover:opacity-90 bg-gradient-custom"
            type="button"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default TagPeople;

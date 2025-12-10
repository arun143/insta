"use client";

import React, { useEffect, useRef, useState } from "react";
import useApiPost from "../hooks/postData";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import Image from "next/image";
import NoPostGif from "../../../public/assets/NoPost.png";
import { setUserId } from "../store/Slice/SetUserIdForChatOpen";
import { useAppDispatch } from "../hooks/hooks";
import { ClipLoader } from "react-spinners";
import { setHashtagId } from "../store/Slice/hashtagIdSlice";
import { RiHashtag } from "react-icons/ri";
import { usePathname } from "next/navigation";
import TextTranslate from "../utils/TextTranslate";
import { useTranslateText } from "../hooks/useTranslate";

function Search() {
  const { data, postData, loading } = useApiPost();
  const [text, setText] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false); // <-- Toggle state
  const router = useRouter();
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const inputRef = useRef(null);
  const translate = useTranslateText()

  useEffect(() => {
    const savedSearches = JSON.parse(
      localStorage.getItem("recentSearches") || "[]"
    );
    setRecentSearches(savedSearches);
  }, []);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (text.trim() === "") {
        setSearchResults([]);
      } else {
        if (text.startsWith("#")) {
          handleHashtagSearch();
        } else {
          handleSearch();
        }
      }
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [text]);

 const handleSearch = async () => {
  try {
    const response = await postData("/search_users_hashtags", { text });

    if (response?.response_code === "1") {
      const users = (response?.users || []).map((user) => ({
        ...user,
        type: "user",
      }));

      const hashtags = (response?.hashtags || []).map((tag) => ({
        ...tag,
        type: "hashtag",
      }));

      setSearchResults([...users, ...hashtags]);
    } else {
      setSearchResults([]);
    }
  } catch (error) {
    toast.error("Error fetching search results.");
  }
};

  const handleHashtagSearch = async () => {
    try {
      const response = await postData("/get_all_hashtag_pagination", {
        search: text,
      });
      if (response?.response_code === "1") {
        const hashtags = (response?.tag_users || []).map((tag) => ({
          ...tag,
          type: "hashtag",
        }));
        setSearchResults(hashtags);
      } else {
        setSearchResults([]);
      }
    } catch (error) {
      toast.error(data?.error || "Error fetching hashtag data");
    }
  };

  const handleUsernameClick = (user) => {
    dispatch(setUserId(user.id));
    router.push("/Profile");
    updateRecentSearch(user);
    resetSearch();
  };

  // const handleHashtagClick = (tag) => {
  //   dispatch(setHashtagId({ hashtagId: tag.id, hashtagName: tag.text }));
  //   router.push("/Hashtag");
  //   updateRecentSearch(tag);
  //   resetSearch();
  // };

  const handleHashtagClick = (tag) => {
  const cleanTagName = tag.text.replace(/^#/, ""); // remove leading #

  dispatch(setHashtagId({ 
    hashtagId: tag.id, 
    hashtagName: cleanTagName 
  }));
  
  router.push("/Hashtag");
  updateRecentSearch(tag);
  resetSearch();
};


  const updateRecentSearch = (item) => {
    const updated = [item, ...recentSearches.filter((s) => s.id !== item.id)];
    setRecentSearches(updated);
    localStorage.setItem("recentSearches", JSON.stringify(updated));
  };

  const handleClearAll = () => {
    setRecentSearches([]);
    localStorage.removeItem("recentSearches");
  };

  const handleRemoveRecent = (id) => {
    const updated = recentSearches.filter((item) => item.id !== id);
    setRecentSearches(updated);
    localStorage.setItem("recentSearches", JSON.stringify(updated));
  };

  const resetSearch = () => {
    setIsSearchOpen(false);
    setSearchResults([]);
    setText("");
  };

  return (
    <>
      <div className=" relative md:px-0 px-4">

        <div className="flex flex-col md:pt-4 pt-0">
          <div className="relative">
            {/* Left icon */}
            <div className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 flex items-center">
              <img
                src="/assets/tag_search.png"
                alt="Search"
                className="w-5 h-5"
              />
            </div>

            {/* Input */}
            <input
              ref={inputRef}
              type="text"
              placeholder={translate("Search for Username or Hashtag")}
              className="pl-12 pr-10 border w-full py-1.5 border-[#EEEEEE] placeholder:text-[#000000] placeholder:text-opacity-[31%] placeholder:text-sm rounded-lg bg-[#000000] bg-opacity-[2%] focus:outline-none focus:ring-1 focus:ring-gray-500"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onFocus={() => setIsSearchOpen(true)}
            />

            {/* Cancel button */}
            {isSearchOpen && (
              <button
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-[#777] text-sm"
                onClick={resetSearch}
              >
                <TextTranslate text="Cancel"/>
              </button>
            )}
          </div>
        </div>

        {/* Result list */}
        {isSearchOpen && (
          <div className="absolute md:px-0  z-50 border px-5 left-0 w-full bg-[#ffffff] shadow-lg rounded-lg max-h-[400px] overflow-y-auto">
            {searchResults.length > 0 ? (
              searchResults.map((item) =>
                item.type === "user" ? (
                  <div
                    key={`user-${item.id}`}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 cursor-pointer"
                    onClick={() => handleUsernameClick(item)}
                  >
                    <img
                      src={item.profile_pic || "/assets/ProfilePicRounded.png"}
                      alt="Profile"
                      className="h-10 w-10 object-cover rounded-full"
                    />
                    <div>
                      <p className="text-sm font-semibold text-black">
                        {item.first_name} {item.last_name}
                      </p>
                      <p className="text-sm text-gray-500">{item.username}</p>
                    </div>
                  </div>
                ) : (
                  <div
                    key={`hashtag-${item.id}`}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 cursor-pointer"
                    onClick={() => handleHashtagClick(item)}
                  >
                    <div className="rounded-full border p-2 border-gray-300">
                      <RiHashtag className="text-lg text-gray-600" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-black">
                        {item.text}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.total_hashtag_count} posts
                      </p>
                    </div>
                  </div>
                )
              )
            ) : loading ? (
              <div className="flex justify-center py-6">
                <ClipLoader color="#452B7A" size={18} />
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center px-4 pt-3 pb-1">
                  <h2 className="text-sm font-semibold text-black"><TextTranslate text="Recent"/></h2>
                  {recentSearches.length > 0 && (
                    <button
                      className="text-sm text-[#0779AA]"
                      onClick={handleClearAll}
                    >
                      <TextTranslate text="Clear all"/>
                    </button>
                  )}
                </div>
                {recentSearches.length > 0 ? (
                  recentSearches.map((item) => (
                    <div
                      key={`${item.type}-${item.id}`}
                      className="flex justify-between items-center gap-2 px-4 py-2 hover:bg-gray-50 cursor-pointer"
                    >
                      <div
                        className="flex gap-3 items-center"
                        onClick={() =>
                          item.type === "user"
                            ? handleUsernameClick(item)
                            : handleHashtagClick(item)
                        }
                      >
                        {item.type === "user" ? (
                          <img
                            src={
                              item.profile_pic ||
                              "/assets/ProfilePicRounded.png"
                            }
                            alt="Profile"
                            className="h-10 w-10 rounded-full"
                          />
                        ) : (
                          <div className="rounded-full border p-2 border-gray-300">
                            <RiHashtag className="text-lg text-gray-600" />
                          </div>
                        )}
                        <div className="flex flex-col">
                          <p className="text-sm font-semibold text-black">
                            {item.type === "user"
                              ? `${item.first_name} ${item.last_name}`
                              : `${item.text}`}
                          </p>
                          {item.type === "user" ? (
                            <p className="text-sm text-gray-500">
                              {item.username}
                            </p>
                          ) : (
                            <p className="text-xs text-gray-500">
                              {item.total_hashtag_count} posts
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveRecent(item.id)}
                        className="text-gray-400 hover:text-red-400"
                      >
                        <img
                          src="/assets/searchCrossIcon.png"
                          alt="Remove"
                          className="w-3 h-3"
                        />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-10">
                    <Image src={NoPostGif} alt="no post" className="w-10 h-10" />
                    <p className="text-sm text-gray-500 mt-2">
                      <TextTranslate text="No recent searches"/>
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}

export default Search;

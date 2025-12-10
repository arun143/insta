"use client";

import React, { useEffect, useState } from "react";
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
  const router = useRouter();
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const translate = useTranslateText();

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
          handleSearch();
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



  const handleUsernameClick = (user) => {
    dispatch(setUserId(user.id));
    router.push("/Profile");
    updateRecentSearch(user);
    setSearchResults([]);
    setText("");
  };

  const handleHashtagClick = (tag) => {
    dispatch(setHashtagId({ hashtagId: tag.id,  hashtagName: tag.text.replace(/^#/, ""),}));
    router.push("/Hashtag");
    updateRecentSearch(tag);
    setSearchResults([]);
    setText("");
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

  return (
    <>
      <div className="w-[350px]">
        <h2 className="text-[#000000] font-gilroy_semibold font-semibold text-lg pt-5">
          <TextTranslate text="Search"/>
        </h2>
        <div className="flex flex-col py-5">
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
              placeholder={translate("Search for Username or Hashtag")}
              className="pl-12 border w-full py-1.5 border-[#EEEEEE] placeholder:text-[#000000] placeholder:text-opacity-[31%] placeholder:text-sm rounded-lg bg-[#000000] bg-opacity-[2%] focus:outline-none focus:ring-1 focus:ring-gray-500"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
        </div>
      </div>

      

      {searchResults.length > 0 ? (
        searchResults.map((item) => {
          if (item.type === "user") {
            return (
              <div
                key={`user-${item.id}`}
                className="flex justify-between items-center py-2 border-b border-[#000000] border-opacity-[8%] w-[350px]"
              >
                <div className="flex gap-2">
                  <img
                    src={item.profile_pic || "/assets/ProfilePicRounded.png"}
                    alt="Profile"
                    className="h-12 w-12 object-cover rounded-full"
                  />
                  <div className="py-1">
                    <button onClick={() => handleUsernameClick(item)}>
                      <h2 className="font-gilroy_semibold font-semibold text-[#000000] text-sm">
                        {item.first_name} {item.last_name}
                      </h2>
                    </button>
                    <p className="font-gilroy_md text-[#747474] text-sm">
                      {item.username}
                    </p>
                  </div>
                </div>
              </div>
            );
          } else if (item.type === "hashtag") {
            return (
              <div
                key={`hashtag-${item.id}`}
                className="flex justify-between items-center py-2.5 border-b border-[#000000] border-opacity-[8%] w-[350px]"
              >
                <div className="flex gap-2 place-items-center">
                  <div className="rounded-full border border-[#4B5563] border-opacity-[40%] p-3">
                    <RiHashtag className="text-lg text-[#4B5563]" />
                  </div>
                  <div className="flex flex-col">
                    <button onClick={() => handleHashtagClick(item)}>
                      <p className="text-[#000000] font-semibold font-gilroy_semibold text-sm text-left">
                        {item.text}
                      </p>
                    </button>
                    <p className="font-gilroy_md text-[#747474] text-xs text-left">
                      {item.total_hashtag_count} posts
                    </p>
                  </div>
                </div>
              </div>
            );
          }
        })
      ) : loading ? (
        <div className="flex justify-center items-center">
          <ClipLoader color="#452B7A" size={15} />
        </div>
      ) : (
        <>
          <div className="flex justify-between items-center mb-2 w-[350px]">
            <h2 className="text-[#000000] font-semibold font-gilroy_md text-base">
              <TextTranslate text="Recent"/>
            </h2>
            {recentSearches.length > 0 && (
              <button
                className="text-[#0779AA] font-gilroy_md text-sm"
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
                className="flex justify-between items-center py-2.5 border-b border-[#000000] border-opacity-[8%] w-[350px]"
              >
                <div className="flex gap-2 place-items-center">
                  {item.type === "user" ? (
                    <>
                      <img
                        src={
                          item.profile_pic || "/assets/ProfilePicRounded.png"
                        }
                        alt="Profile"
                        className="h-12 w-12 object-cover rounded-full"
                      />
                      <div className="">
                        <button onClick={() => handleUsernameClick(item)}>
                          <h2 className="font-gilroy_semibold text-[#000000] text-sm font-semibold text-left">
                            {item.first_name} {item.last_name}
                          </h2>
                          <p className="font-gilroy_md text-[#747474] text-sm text-left">
                            {item.username}
                          </p>
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="rounded-full border border-[#4B5563] border-opacity-[40%] p-3">
                        <RiHashtag className="text-lg text-[#4B5563]" />
                      </div>
                      <div className="flex flex-col place-items-start">
                        <button onClick={() => handleHashtagClick(item)}>
                          <p className="text-[#000000] font-gilroy_md text-sm font-semibold">
                            {item.text}
                          </p>
                        </button>
                        <p className="font-gilroy_md text-[#747474] text-xs">
                          {item.total_hashtag_count} posts
                        </p>
                      </div>
                    </>
                  )}
                </div>
                <button onClick={() => handleRemoveRecent(item.id)}>
                  <img
                    src="/assets/searchCrossIcon.png"
                    alt="cross"
                    className="w-3 h-3"
                  />
                </button>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-20">
              <Image src={NoPostGif} alt="no post" className="w-12 h-12" />
              <p className="font-gilroy_regular text-sm text-[#777]">
                <TextTranslate text="No recent searches"/>
              </p>
            </div>
          )}
        </>
      )}
    </>
  );
}

export default Search;

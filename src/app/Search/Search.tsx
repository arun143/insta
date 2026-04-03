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
import { showErrorToast } from "../components/Toast/ErrorToast";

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
      showErrorToast("Error fetching search results.");
    }
  };

const handleUsernameClick = (user) => {
  if (!user?.username) {
    console.error("Username missing:", user);
    return;
  }
  router.push(`/Profile/${user.username}`);
  updateRecentSearch(user);
  setSearchResults([]);
  setText("");
};

const handleHashtagClick = (tag) => {
  const cleanTagName = tag.text.replace(/^#/, "");
  const encodedTagName = encodeURIComponent(cleanTagName);
  
  dispatch(setHashtagId({ 
    hashtagId: tag.id, 
    hashtagName: cleanTagName 
  }));
  
  router.push(`/Hashtag/${encodedTagName}`);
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
    <div className="w-full">
      <div className="w-full">

        <div className="flex flex-col py-5">
          <div className="relative">
            <div className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 flex items-center">
              <img
                src="/assets/tag_search.png"
                alt="Search"
                className="w-5 h-5 invert brightness-200 img-theme opacity-80"
              />
            </div>
            <input
              type="text"
              placeholder={translate("Search for Username or Hashtag")}
              className="
                pl-12 w-full py-1.5 rounded-lg transition-all duration-200 outline-none
                /* Base Background & Text */
                bg-[var(--bg-secondary)] text-[var(--text-primary)] 
                placeholder:text-[var(--text-secondary)] placeholder:text-opacity-30 placeholder:text-sm
                
                /* Perfected Border Logic */
                border border-[var(--border-color)] 
                dark:border-[color-mix(in_srgb,var(--border-color),black_30%)]
                
                /* Focus State - Fixed Blinking */
                focus:ring-1 
                focus:ring-inset 
                focus:ring-[var(--border-color)] 
                dark:focus:ring-[color-mix(in_srgb,var(--border-color),white_10%)]
                focus:border-transparent
              "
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
                onClick={() => handleUsernameClick(item)}
                key={`user-${item.id}`}
                className="flex justify-between items-center py-2 px-1 cursor-pointer border-opacity-40 w-full"
              >
                <div className="flex gap-2">
                  <img
                    src={item.profile_pic || "/assets/ProfilePicRounded.png"}
                    alt="Profile"
                    className="h-12 w-12 object-cover rounded-full border border-[var(--border-color)]"
                  />
                  <div className="py-1">
                    <button onClick={() => handleUsernameClick(item)}>
                      <h2 className="font-gilroy_semibold font-semibold text-[var(--text-primary)] text-sm text-left">
                        {item.first_name} {item.last_name}
                      </h2>
                    </button>
                    <p className="font-gilroy_md text-[var(--text-secondary)] text-sm text-left">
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
                className="flex justify-between items-center py-2.5 px-1 w-full"
              >
                <div className="flex gap-2 place-items-center">
                  <div className="rounded-full border border-[var(--border-color)] p-3 bg-[var(--bg-secondary)]">
                    <RiHashtag className="text-lg text-[var(--text-secondary)]" />
                  </div>
                  <div className="flex flex-col">
                    <button onClick={() => handleHashtagClick(item)}>
                      <p className="text-[var(--text-primary)] font-semibold font-gilroy_semibold text-sm text-left">
                        {item.text}
                      </p>
                    </button>
                    <p className="font-gilroy_md text-[var(--text-secondary)] text-xs text-left">
                      {item.total_hashtag_count} posts
                    </p>
                  </div>
                </div>
              </div>
            );
          }
        })
      ) : loading ? (
        <div className="flex justify-center items-center py-5">
          <ClipLoader color="var(--text-secondary)" size={15} />
        </div>
      ) : (
        <>
          <div className="flex justify-between items-center mb-2 w-full">
            <h2 className="text-[var(--text-primary)] font-semibold font-gilroy_md text-base">
              <TextTranslate text="Recent" />
            </h2>
            {recentSearches.length > 0 && (
              <button
                className="text-[#0779AA] font-gilroy_md text-sm hover:brightness-125"
                onClick={handleClearAll}
              >
                <TextTranslate text="Clear all" />
              </button>
            )}
          </div>
          {recentSearches.length > 0 ? (
            recentSearches.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                className="flex justify-between items-center py-2.5 w-full"
              >
                <div className="flex gap-2 place-items-center">
                  {item.type === "user" ? (
                    <>
                      <img
                        src={
                          item.profile_pic || "/assets/ProfilePicRounded.png"
                        }
                        alt="Profile"
                        className="h-12 w-12 object-cover rounded-full border border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)]"
                      />
                      <div className="">
                        <button onClick={() => handleUsernameClick(item)}>
                          <h2 className="font-gilroy_semibold text-[var(--text-primary)] text-sm font-semibold text-left">
                            {item.first_name} {item.last_name}
                          </h2>
                        </button>
                        <p className="font-gilroy_md text-[var(--text-secondary)] text-sm text-left">
                          {item.username}
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="rounded-full border border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] p-3 bg-[var(--bg-secondary)]">
                        <RiHashtag className="text-lg text-[var(--text-secondary)]" />
                      </div>
                      <div className="flex flex-col place-items-start">
                        <button onClick={() => handleHashtagClick(item)}>
                          <p className="text-[var(--text-primary)] font-gilroy_md text-sm font-semibold">
                            {item.text}
                          </p>
                        </button>
                        <p className="font-gilroy_md text-[var(--text-secondary)] text-xs">
                          {item.total_hashtag_count} posts
                        </p>
                      </div>
                    </>
                  )}
                </div>
                <button onClick={() => handleRemoveRecent(item.id)} className="opacity-60 hover:opacity-100 transition-opacity">
                  <img
                    src="/assets/searchCrossIcon.png"
                    alt="cross"
                    className="w-3 h-3 invert brightness-200 img-theme"
                  />
                </button>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-20">
              <Image src={NoPostGif} alt="no post" className="w-12 h-12 opacity-30 invert brightness-200 img-theme" />
              <p className="font-gilroy_regular text-sm text-[var(--text-secondary)] opacity-60">
                <TextTranslate text="No recent searches" />
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Search;
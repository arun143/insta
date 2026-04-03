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
  const [isSearchOpen, setIsSearchOpen] = useState(false);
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
    showErrorToast("Error fetching search results.");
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
    showErrorToast(data?.error || "Error fetching hashtag data");
  }
};

const handleUsernameClick = (user) => {
  if (!user?.username) {
    console.error("Username missing:", user);
    return;
  }
  router.push(`/Profile/${user.username}`);
  updateRecentSearch(user);
  resetSearch();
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
      <div className="relative md:px-4 px-4">

        <div className="flex flex-col  pt-8">
          <div className="relative">
            {/* Left icon - Themed with invert filter for visibility */}
            <div className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 flex items-center">
              <img
                src="/assets/tag_search.png"
                alt="Search"
                className="w-5 h-5 invert brightness-200 img-theme  "
              />
            </div>

            {/* Input - Themed with dark-mode deepening border */}
            <input
              ref={inputRef}
              type="text"
              placeholder={translate("Search for Username or Hashtag")}
              className="pl-12 pr-10 border w-full py-1.5  border-[var(--border-color)] dark:border-[color-mix(in_srgb,var(--border-color),white_07%)] placeholder:text-[var(--text-secondary)] placeholder:text-opacity-40 placeholder:text-sm rounded-lg bg-[var(--bg-secondary)] text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--text-secondary)]/30 transition-all"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onFocus={() => setIsSearchOpen(true)}
            />

            {/* Cancel button */}
            {isSearchOpen && (
              <button
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[var(--text-secondary)] text-xs font-medium hover:text-[var(--text-primary)] transition-colors"
                onClick={resetSearch}
              >
                <TextTranslate text="Cancel"/>
              </button>
            )}
          </div>
        </div>

        {/* Result list - Updated to Modal Color Surface */}
        {isSearchOpen && (
          <div className="absolute z-[60] border border-[var(--border-color)] left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] md:w-full md:left-0 md:translate-x-0 bg-[var(--modal-color)] shadow-xl rounded-xl mt-2 max-h-[400px] overflow-y-auto scrollbar-hide animate-in fade-in slide-in-from-top-2 duration-200">    {searchResults.length > 0 ? (
              searchResults.map((item) =>
                item.type === "user" ? (
                  <div
                    key={`user-${item.id}`}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] cursor-pointer transition-colors"
                    onClick={() => handleUsernameClick(item)}
                  >
                    <img
                      src={item.profile_pic || "/assets/ProfilePicRounded.png"}
                      alt="Profile"
                      className="h-10 w-10 object-cover rounded-full border border-[var(--border-color)]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {item.first_name} {item.last_name}
                      </p>
                      <p className="text-sm text-[var(--text-secondary)]">{item.username}</p>
                    </div>
                  </div>
                ) : (
                  <div
                    key={`hashtag-${item.id}`}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] cursor-pointer transition-colors"
                    onClick={() => handleHashtagClick(item)}
                  >
                    <div className="rounded-full border p-2 border-[var(--border-color)] bg-[var(--bg-secondary)]">
                      <RiHashtag className="text-lg text-[var(--text-secondary)]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {item.text}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {item.total_hashtag_count} posts
                      </p>
                    </div>
                  </div>
                )
              )
            ) : loading ? (
              <div className="flex justify-center py-6">
                <ClipLoader color="var(--text-secondary)" size={18} />
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center px-4 pt-3 pb-1">
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]"><TextTranslate text="Recent"/></h2>
                  {recentSearches.length > 0 && (
                    <button
                      className="text-sm text-[#0779AA] hover:brightness-125"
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
                      className="flex justify-between items-center gap-2 px-4 py-2 hover:bg-[color-mix(in_srgb,var(--text-primary),transparent_95%)] cursor-pointer transition-colors group"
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
                            className="h-10 w-10 rounded-full border border-[var(--border-color)]"
                          />
                        ) : (
                          <div className="rounded-full border p-2 border-[var(--border-color)] bg-[var(--bg-secondary)]">
                            <RiHashtag className="text-lg text-[var(--text-secondary)]" />
                          </div>
                        )}
                        <div className="flex flex-col">
                          <p className="text-sm font-semibold text-[var(--text-primary)]">
                            {item.type === "user"
                              ? `${item.first_name} ${item.last_name}`
                              : `${item.text}`}
                          </p>
                          {item.type === "user" ? (
                            <p className="text-sm text-[var(--text-secondary)]">
                              {item.username}
                            </p>
                          ) : (
                            <p className="text-xs text-[var(--text-secondary)]">
                              {item.total_hashtag_count} posts
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveRecent(item.id)}
                        className="p-2 opacity-40 hover:opacity-100 transition-opacity img-theme"
                      >
                        <img
                          src="/assets/searchCrossIcon.png"
                          alt="Remove"
                          className="w-3 h-3 invert brightness-200 img-theme"
                        />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-10">
                    <Image src={NoPostGif} alt="no post" className="w-10 h-10 opacity-20 invert brightness-200" />
                    <p className="text-sm text-[var(--text-secondary)] mt-2">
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
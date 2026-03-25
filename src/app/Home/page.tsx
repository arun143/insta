// Page.tsx

"use client";
import React, { useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Search from "../Home/AddReelPost/Search";
import Discover from "../Home/Discover/Discover";
import Trends from "../Home/Trends/Trends";
import Stories from "../Home/Story/Slider";
import { useAppSelector } from "../hooks/hooks";
import ShareStoryUsersList from "../Home/Story/ShareStoryUsersList";
import ViewMyStory from "../Home/Story/ViewMyStory";
import AddStory from "../Home/Story/AddMyStory";
import DeleteMyStory from "../Home/Story/DeleteMyStory";
import AddPost from "../components/AddPost";
import TaggedPeopleInPostList from "../Home/Post/TaggedPeopleInPostList";
import PostNew from "../Home/Post/PostNew";
import { useRouter, useSearchParams } from "next/navigation";
import axios from 'axios';
import Cookies from 'js-cookie';
import ReportPostSuccessModal from "../Home/Post/ReportPostSuccessModal"; // adjust path
import BlockModal from "../Reels/BlockModal";

function Page() {
  const isAddPostModalVisible = useAppSelector(
    (state) => state.modals.AddPostModal
  );
  const isShareStoryModalVisible = useAppSelector(
    (state) => state.modals.ShareStory
  );
  const isViewStoryModalVisible = useAppSelector(
    (state) => state.modals.ViewStory
  );
  const isAddStoryModalVisible = useAppSelector(
    (state) => state.modals.AddStory
  );
  const isDeleteMyStoryModalVisible = useAppSelector(
    (state) => state.modals.DeleteMyStory
  );
  const isTagPostModalVisible = useAppSelector(
    (state) => state.modals.PostTagPeople
  );

  const hideOptionNames = useAppSelector(
    (state) => state.hideOption.hideOptionNames
  );

  return (
    <>
      <div className="md:flex bg-[var(--bg-primary)] min-h-screen">
        <div className="left-0">
          <Sidebar />
        </div>

        {/* Right Section: Centering logic matching ref code */}
        <div
          className={`flex-1 flex flex-col items-center w-full bg-[var(--bg-primary)] transition-all duration-300 ${
            hideOptionNames ? "" : "sm:pl-[86px]"
          }`}
        >
          {/* Main Content Wrapper: Constraints for 2xl and large screens */}
          <div className="w-full 2xl:w-[90%] xl:w-[95%] lg:w-[95%] px-0 sm:px-4 py-4 space-y-4 flex flex-col items-center">
            
            {/* Stories Section */}
            <div className="w-full max-w-[1055px]">
              <Stories />
            </div>

            {/* Feed & Sidebar Grid */}
            <div className="flex flex-col lg:flex-row w-full max-w-[1055px] gap-8">
              
              {/* Left Content (Feed) */}
              <div className="w-full lg:w-[60%] xl:w-[65%] flex flex-col -mt-4 sm:-mt-0 ">
                <Search />
                <PostNew />
              </div>

              {/* Right Content (Discover/Trends) */}
              <div className="hidden lg:block lg:w-[40%] xl:w-[35%]">
                <div className="sticky top-4 space-y-4">
                  <Discover />
                  <Trends />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {isShareStoryModalVisible && <ShareStoryUsersList />}
      {isViewStoryModalVisible && <ViewMyStory />}
      {isAddStoryModalVisible && <AddStory />}
      {isDeleteMyStoryModalVisible && <DeleteMyStory />}
      {isAddPostModalVisible && (
        <AddPost
          isOpen={true}
          onClose={() => {}}
        />
      )}
      {isTagPostModalVisible && <TaggedPeopleInPostList />}
      <ReportPostSuccessModal />
      <BlockModal />
    </>
  );
}

export default Page;
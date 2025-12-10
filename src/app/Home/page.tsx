// Page.tsx

"use client";
import React,{useEffect} from "react";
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
import { useRouter,useSearchParams } from "next/navigation";
import axios from 'axios'
import Cookies from 'js-cookie';

function page() {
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

  const isLanguageModalVisible = useAppSelector((state) => state.modals.Language)

  const hideOptionNames = useAppSelector(
    (state) => state.hideOption.hideOptionNames
  );
  console.log("HideOption 12#", isLanguageModalVisible);
  
    
  return (
    <>
      <div className="">
        {/* Sections */}
        <div className="md:flex">
          <div className="left-0">
            <Sidebar />
          </div>

          {/* Right Section */}
          {/* <div className={`justify-center place-items-center lg:flex lg:flex-col gap-8 md:w-[100%] 2xl:w-full bg-[#F6F9FB] mx-auto ${hideOptionNames ? "" : "xl:pl-[300px]"}`}> */}
          <div
            className={`justify-center place-items-center lg:flex lg:flex-col gap-8 md:w-[100%] 2xl:w-full bg-[#F6F9FB] mx-auto ${
              hideOptionNames ? "" : "xl:pl-[300px]"
            }`}
          >
            <div className="2xl:max-w-[1000px] 2xl:w-[95%] xl:w-[80%] xl:max-w-[2000px] md:max-w-[650px] md:w-[100%] lg:max-w-[1500px] lg:w-[80%] lg:mx-4 md:mx-4 sm:mx-4 mx-0">
              <Stories />
            </div>
            <div className="lg:flex w-[100%] gap-8 sm:max-w-[960px] sm:w-[80%] 2xl:max-w-[1000px] 2xl:w-[95%] xl:w-[80%] xl:max-w-[2000px] md:w-[70%] lg:max-w-[1500px] lg:w-[80%]">
              {/* Left Content */}
              <div className="lg:flex lg:flex-col lg:w-[60%] md:pt-6 lg:pt-0 2xl:w-[65%] xl:w-[60%]">
                <Search />
                <PostNew />
              </div>

              {/* Right Content - Sticky Discover Trends */}
              <div className="lg:w-[50%] w-full xl:w-[50%] h-full">
                <div className="sticky top-4 space-y-4 lg:block hidden">
                  <Discover />
                  <Trends />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isShareStoryModalVisible && <ShareStoryUsersList />}
      {isViewStoryModalVisible && <ViewMyStory />}
      {isAddStoryModalVisible && <AddStory />}
      {isDeleteMyStoryModalVisible && <DeleteMyStory />}
      {isAddPostModalVisible && <AddPost isOpen={false} onClose={function (): void {
        throw new Error("Function not implemented.");
      } } />}
      {isTagPostModalVisible && <TaggedPeopleInPostList />}
    </>
  );
}

export default page;

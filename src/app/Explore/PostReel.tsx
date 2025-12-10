"use client";

import React, { useEffect, useState } from "react";
import { Skeleton } from "@mui/material";
import InfiniteScroll from "react-infinite-scroll-component";
import useApiPost from "../hooks/postData";
import PostDetail from "./Post_Detail";
import ReelDetail from "./Reel_Comment";
import Image from "next/image";
import SearchBox from "../Search/ExploreSearch";
import TextTranslate from "../utils/TextTranslate";

type ItemType = {
  id: string;
  type: "reel" | "image";
  src: string; // first image/video URL used for preview
  images?: string[]; // array of all images (for image type only)
};

const ReelImagePattern = () => {
  const [items, setItems] = useState<ItemType[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const { postData } = useApiPost();

  const [selectedVideo, setSelectedVideo] = useState<{
    postId: string;
    url: string;
  } | null>(null);
  const [selectedPost, setSelectedPost] = useState<{
    postId: string;
    images: string[];
  } | null>(null);

  const handleImageClick = (postId: string, images: string[]) => {
    setSelectedPost({ postId, images });
  };

  const handleVideoClick = (postId: string, url: string) => {
    setSelectedVideo({ postId, url });
  };

  useEffect(() => {
    fetchData(1, true);
  }, []);

  const fetchData = async (pageNo: number, initial = false) => {
    try {
      if (!initial) setIsFetchingMore(true);

      const response = await postData("/get_all_reels_datainshow", {
        page_no: pageNo,
      });

      const parsed: ItemType[] = (response.recent_content || [])
        .map((item: any) => {
          const allImages =
            item?.post_image?.map((img: any) => img.url).filter(Boolean) || [];

          if (item.post_type === "reel") {
            const src = allImages[0] || "";
            if (!src) return null;

            return {
              id: String(item.post_id),
              type: "reel",
              src,
            };
          } else {
            if (!allImages.length) return null;

            return {
              id: String(item.post_id),
              type: "image",
              src: allImages[0],
              images: allImages,
            };
          }
        })
        .filter(Boolean) as ItemType[];

      if (initial) {
        setItems(parsed);
      } else {
        setItems((prev) => [...prev, ...parsed]);
      }

      setHasMore(parsed.length > 0);
      setPage(pageNo + 1);
    } catch (error) {
      console.error("Fetching error:", error);
      setHasMore(false);
    } finally {
      if (initial) setIsInitialLoading(false);
      setIsFetchingMore(false);
    }
  };

  // Organize items into pattern
  const reels = items.filter((i) => i.type === "reel");
  const images = items.filter((i) => i.type === "image");
  let layout: { col1: ItemType[]; col2: ItemType[]; col3: ItemType[] } = {
    col1: [],
    col2: [],
    col3: [],
  };

  let colHeights = { col1: 0, col2: 0, col3: 0 };

  let reelIndex = 0; // index for reels array
  let totalRows = Math.ceil(items.length / 3); // approximate total rows

  for (let row = 1; row <= totalRows; row++) {
    if (row % 2 === 1) {
      // Odd row: Reel in col1
      if (reelIndex < reels.length) {
        layout.col1.push(reels[reelIndex]);
        colHeights.col1 += 600;
        reelIndex++;
      }
      // Images in col2 and col3
      ["col2", "col3"].forEach((col) => {
        if (images.length) {
          const img = images.shift()!;
          layout[col].push(img);
          colHeights[col] += 400;
        }
      });
    } else {
      // Even row: Reel in col3
      if (reelIndex < reels.length) {
        layout.col3.push(reels[reelIndex]);
        colHeights.col3 += 600;
        reelIndex++;
      }
      // Images in col1 and col2
      ["col1", "col2"].forEach((col) => {
        if (images.length) {
          const img = images.shift()!;
          layout[col].push(img);
          colHeights[col] += 400;
        }
      });
    }
  }

  // If any images left, fill the shortest column
  while (images.length) {
    const targetCol = Object.entries(colHeights).sort(
      (a, b) => a[1] - b[1]
    )[0][0] as keyof typeof layout;
    const img = images.shift()!;
    layout[targetCol].push(img);
    colHeights[targetCol] += 400;
  }

  const renderItem = (item: ItemType) => (
    <div
      key={item.id}
      className={`
    relative overflow-hidden rounded mb-1.5
    
    ${
      item.type === "reel"
        ? "sm:h-[500px]"
        : "sm:h-[300px] md:h-[350px] h-[calc(100vw/3)]"
    }
  `}
    >
      {item.type === "reel" ? (
        <>
          <video
            autoPlay
            muted
            loop
            src={item.src}
            className="w-full h-full object-cover rounded cursor-pointer"
            onClick={() => handleVideoClick(item.id, item.src)}
          />
          {/* Reel Icon Overlay */}
          <Image
            src="/assets/reel_icon.png"
            alt="reel_icon"
            height={24}
            width={24}
            className="absolute top-3 right-3 w-5 h-5 z-10"
          />
        </>
      ) : (
        <img
          src={item.src}
          alt="post"
          className="w-full h-full object-cover rounded cursor-pointer"
          onClick={() => handleImageClick(item.id, item.images || [item.src])}
        />
      )}
    </div>
  );

  const renderShimmerColumn = () => (
    <>
      {[...Array(3)].map((_, i) => (
        <Skeleton
          key={i}
          variant="rectangular"
          height={i % 2 === 0 ? 600 : 400}
          sx={{ borderRadius: 2, mb: 2 }}
        />
      ))}
    </>
  );

  return (
    <>
    {/* Search bar on mobile screen */}
    <div className="2xl:hidden block z-50">
      <SearchBox />
    </div>
      <h2 className="px-4 2xl:pt-8 pt-3 text-xl font-poppins font-semibold"><TextTranslate text="Explore"/></h2>
      <div className="p-4">
      {isInitialLoading ? (
  <div className="grid grid-cols-3 gap-1.5">
    <div>{renderShimmerColumn()}</div>
    <div>{renderShimmerColumn()}</div>
    <div>{renderShimmerColumn()}</div>
  </div>
) : items.length === 0 ? (
  <div className="flex flex-col items-center justify-center min-h-screen">
    <img src="/assets/NoPost.png" className="w-16 h-16" />
    <h2 className="text-lg font-semibold text-black">"<TextTranslate text="No Reels or Images"/>"</h2>
  </div>
) : (
  <InfiniteScroll
    dataLength={items.length}
    next={() => fetchData(page)}
    hasMore={hasMore}
    loader={null}
  >
    <div className="grid grid-cols-3 gap-1.5">
      <div>
        {layout.col1.map(renderItem)}
        {isFetchingMore && renderShimmerColumn()}
      </div>
      <div>
        {layout.col2.map(renderItem)}
        {isFetchingMore && renderShimmerColumn()}
      </div>
      <div>
        {layout.col3.map(renderItem)}
        {isFetchingMore && renderShimmerColumn()}
      </div>
    </div>
  </InfiniteScroll>
)}

      </div>

      {selectedPost && (
        <PostDetail
          imageSrc={selectedPost.images[0]}
          images={selectedPost.images}
          postId={selectedPost.postId}
          onClose={() => setSelectedPost(null)}
        />
      )}

      {/* Open Dialog for Selected Video */}
      {selectedVideo && (
        <ReelDetail
          videoSrc={selectedVideo.url}
          postId={selectedVideo.postId}
          onClose={() => setSelectedVideo(null)}
        />
      )}
    </>
  );
};

export default ReelImagePattern;

"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import { useGetAllHashtagQuery } from '../../store/api/getTrendingHashtag';
import Cookies from 'js-cookie';
import { setHashtagId } from '@/app/store/Slice/hashtagIdSlice';
import { useAppDispatch } from '@/app/hooks/hooks';
import TextTranslate from '@/app/utils/TextTranslate';

function Trends() {
  const token = Cookies.get("Snapta_auth_token");
  const { data: Trends, isLoading } = useGetAllHashtagQuery({ token: token || "" });
  const trends1 = Trends?.tag_users;

  const router = useRouter();
  const dispatch = useAppDispatch();

  function handleHashtagRoute(id: string, name: string) {
    dispatch(setHashtagId({ hashtagId: id, hashtagName: name }));
    router.push("/Hashtag");
  }

  return (
    <div
      className="rounded-2xl px-6 mx-2 sm:mx-0 py-2"
      style={{ boxShadow: '0px 1.22px 14.55px 0px rgba(0, 0, 0, 0.06)' }}
    >
      <h2 className="font-gilroy_bold text-lg font-bold text-[#000000]"><TextTranslate text='Trends for you'/></h2>
      <div className="pt-2">

        {isLoading ? (
          // 🔄 Shimmer Placeholder
          Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="flex gap-3 py-2 animate-pulse">
              <div className="w-4 h-4 bg-gray-300 rounded-full" />
              <div className="flex flex-col gap-1">
                <div className="w-40 h-2 bg-gray-300 rounded" />
                <div className="w-24 h-2 bg-gray-200 rounded" />
              </div>
            </div>
          ))
        ) : (
          trends1?.slice(0, 4).map((trend) => (
            <div key={trend.id} className="flex gap-3 py-1">
              <div className="content-center">
              </div>
              <div className="cursor-pointer" onClick={() => handleHashtagRoute(trend.id, trend.text)}>
                {/* <div className='flex gap-1 place-items-center'>
                <img src="/assets/hashtag.png" className="w-4 h-4" alt="hashtag icon" />

                </div> */}
                <button className="text-custom font-medium text-base font-gilroy_regular cursor-pointer">
                  #{trend.text}
                </button>
                
                <p className="text-[#747474] font-gilroy_md text-sm px-2.5">{trend.total_hashtag_count} Posts</p>
              </div>
            </div>
          ))
        )}

      </div>
    </div>
  );
}

export default Trends;

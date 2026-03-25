"use client"
import React, { useEffect } from 'react'
import { useGetMyAllTagPostQuery } from '../../store/api/GetAllMyTagPost'
import Cookies from 'js-cookie'
import SecondUserTaggedPost from './SecondUserTaggedPost'
import MyTaggedPost from './MyTaggedPost'
import { useAppSelector } from '@/app/hooks/hooks'

function TaggedPost() {
  const token = Cookies.get("Snapta_auth_token")
  const userId = useAppSelector((state) => state.userid.userId)
  
  // Fetch My Tagged Posts via RTK Query
  const { data: MyTagPost } = useGetMyAllTagPostQuery({ token: token || "" });

  // Update Tag Post Count Cookie whenever data changes
  useEffect(() => {
    if (MyTagPost?.post) {
      Cookies.set("tag_post_count", String(MyTagPost.post.length));
    }
  }, [MyTagPost]);

  return (
    <div className="w-full flex justify-center">
      {!userId ? (
        <MyTaggedPost />
      ) : (
        <SecondUserTaggedPost />
      )}
    </div>
  )
}

export default TaggedPost
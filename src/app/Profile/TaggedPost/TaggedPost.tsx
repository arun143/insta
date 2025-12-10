"use client"
import React,{ useEffect, useState } from 'react'
import { useGetMyAllTagPostQuery } from '../../store/api/GetAllMyTagPost'
import Cookies from 'js-cookie'
import useApiPost from '../../hooks/postData'
import SecondUserTaggedPost from './SecondUserTaggedPost'
import MyTaggedPost from './MyTaggedPost'
import { useAppSelector } from '@/app/hooks/hooks'

function TaggedPost() {
  const tags: any[] = []
  const token = Cookies.get("Snapta_auth_token")
  const {loading,data,error,postData} = useApiPost()
  const userId = useAppSelector((state) => state.userid.userId)
  const {data:MyTagPost} = useGetMyAllTagPostQuery({token:token || ""})
  const [allPosts, setAllPosts] = useState<{ url: string }[]>([]) // State for storing images
  const MyTagPostData = MyTagPost?.post
  
  const allTagPosts:{url:string}[] = [];
  MyTagPost?.post.forEach(post => {
    if(post.image && Array.isArray(post.image)){
      post.image.forEach(image => {
        if(image.type === "image") {
          allTagPosts.push({ url: image.url})
        }
      })
    }
  })

  useEffect(() => {
    Cookies.set("tag_post_count",data?.post.length || "0")
  })

   useEffect(() => {
      const handleUserProfile = async () => {
        try {
          const response = await postData("/second_user_tag_post_pagination", { to_user_id: userId }) // Fetch post data
          console.log("Response of Second user post", response)
  
          if (response?.post && Array.isArray(response.post)) {
            const images = response.post.flatMap((post) =>
              post.image
                ?.filter((img) => img.type === "image")
                .map((img) => ({ url: img.url })) || []
            )
            setAllPosts(images) // Update state with images
          }
        } catch (error) {
          console.error("Error fetching user posts:", error)
        }
      }
      handleUserProfile()
    }, [userId])
    console.log("Tag Post @@@@@@",allTagPosts)
    
  return (<>
  {!userId ? (<>
    <MyTaggedPost /> 
  </>) : 
  
  
  (<>
  <SecondUserTaggedPost/>
   </>) }
    
    </>)}

export default TaggedPost

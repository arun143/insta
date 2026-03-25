// components/ShimmerPost.tsx
import React from 'react'

const ShimmerPost = () => {
  return (
    <div className="grid grid-cols-3 sm:w-[1050px] pt-12 sm:pt-0 gap-0.5 animate-pulse">
      {Array(6).fill(0).map((_, index) => (
        <div key={index} className="aspect-square bg-gray-300 rounded" />
      ))}
    </div>
  )
}

export default ShimmerPost

"use client"

function Shimmer() 
{
    return(
        <>
        <div className="relative h-screen w-full flex sm:items-center sm:justify-center snap-start">
      <div className="relative h-[85vh] w-[100%] mx-2 sm:w-[45vw] max-w-[500px] rounded-md overflow-hidden bg-gray-400 animate-pulse shadow-xl">
        <div className="absolute bottom-14 left-2 flex gap-3 items-center">
          <div className="w-9 h-9 rounded-full bg-gray-200" />
          <div className="h-4 w-24 bg-gray-300 rounded" />
          <div className="h-4 w-16 bg-gray-300 rounded ml-5" />
        </div>
        <div className="absolute bottom-8 left-3 h-3 w-[300px] bg-gray-300 rounded" />
        <div className="absolute right-2 bottom-8 h-6 w-6 bg-gray-300 rounded-full" />
      </div>
    </div>
        </>
    )
}

export default Shimmer;

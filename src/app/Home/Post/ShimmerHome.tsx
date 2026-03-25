const ShimmerPost = () => {
  return (
    <div className="rounded-[10px] mt-5 py-4 sm:mx-0 md:rounded-[10px] shadow-md animate-pulse bg-gray-100">
      <div className="flex justify-between px-5 mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-full bg-gray-300" />
          <div className="w-24 h-5 bg-gray-200 rounded" />
        </div>
        <div className="w-10 h-5 bg-gray-200 rounded" />
      </div>
      <div className="w-full h-[500px] bg-gray-200 rounded-[10px]" />
    </div>
  );
};

export default ShimmerPost;
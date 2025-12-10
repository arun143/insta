"use client";
import React, { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Block from "../../../public/assets/Block.png";
import Unfollow from "../../../public/assets/Unfollow.png";
import Report from "../../../public/assets/Report.png";
import useApiPost from "@/app/hooks/postData";
import toast from "react-hot-toast";
import { useGetUserProfileDetailsQuery } from "../store/api/GetUserProfileDetails";
import Cookies from "js-cookie";
import { useGetMyAllFollowingQuery } from "../store/api/GetMyFollowing";
import { ClipLoader } from "react-spinners";

function ReportProfile({ userId, userName }) {
  const token = Cookies.get("Snapta_auth_token");
  const [confirmAction, setConfirmAction] = useState<string | null>(null);
  const [report, setReport] = useState<String | null>(null);
  const [unfollow, setUnfollow] = useState<String | null>(null);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { data: UserData, refetch } = useGetUserProfileDetailsQuery({
    token: token || "",
  });
  const { data: MyFollowingData, refetch: MyFollowingRefetch } =
    useGetMyAllFollowingQuery({ token: token || "" });
  const [followedUsers, setFollowedUsers] = useState<{
    [key: string]: boolean;
  }>({});
  const [isLoading, setIsLoading] = useState(false);

  const { data, loading, postData } = useApiPost();
  // import React, { useEffect, useState, useRef } from "react";
  useEffect(() => {
    if (MyFollowingData?.follower) {
      const followedUserIds = MyFollowingData.follower.reduce(
        (account, follow) => {
          account[follow.follow_user_id] = true; // Store as an object for quick lookup
          return account;
        },
        {} as { [key: string]: boolean }
      );

      setFollowedUsers(followedUserIds);
    }
  }, [MyFollowingData]);
  console.log("MY Following Data 1111", MyFollowingData);
  // Inside the component
  const dialogRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dialogRef.current && !dialogRef.current.contains(event.target)) {
        setConfirmAction(null);
        setUnfollow(null);
        setReport(null);
        setIsDialogOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleReport = () => {
    setIsLoading(true);
    setReport("report");
    try {
      const response = postData("/get_report_text", { type: "user" });
    } catch (error: any) {
    } finally {
      setIsLoading(false);
    }
  };
  const Report_Text = data?.all_report_text;
  console.log("Report Text 111", Report_Text);

  const handleConfirmReport = async () => {
    if (!selectedReportId) return;

    try {
      const response = await postData("/user_add_report", {
        to_user_id: userId,
        report_text_id: selectedReportId,
      });
      toast.success(response?.message);
    } catch (error) {
      toast.error("Failed to report.");
    }
    setIsDialogOpen(false);
    setReport(null);
  };

  const handleProfile = async () => {
    await postData("/second_user_profile", { to_user_id: userId });
  };

  const handleUnfollowUser = async () => {
    setUnfollow(null);
    try {
      const response = await postData("/follow", { to_user: userId });
      toast.success(response?.message);
      handleProfile();
      refetch();
      MyFollowingRefetch();
    } catch (error: any) {}
  };

  const handleBlockUser = async () => {
    setIsLoading(true);
    setConfirmAction(null);
    try {
      const response = await postData("/profile_blocked", {
        block_user_id: userId,
      });
      toast.success(response?.message);
    } catch (error: any) {
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="p-4 space-y-4">
        {/* Report */}
        <button
          className="flex gap-3 cursor-pointer"
          onClick={() => handleReport()}
        >
          <Image src={Report} alt="block" className="w-6 h-6" />
          <p className="text-[#FF2525] font-gilroy_semibold text-base">
            Report
          </p>
        </button>

        {/* Block */}
        <button
          className="flex gap-3 cursor-pointer"
          onClick={() => setConfirmAction("block")}
        >
          <Image src={Block} alt="block" className="w-6 h-6" />
          <p className="text-[#FF2525] font-gilroy_semibold text-base">Block</p>
        </button>

        {/* Unfollow */}
        {followedUsers[userId] && (
          <button
            className="flex gap-3 cursor-pointer"
            onClick={() => setUnfollow("unfollow")}
          >
            <Image src={Unfollow} alt="unfollow" className="w-6 h-6" />
            <p className="font-gilroy_md text-base text-[#000000]">Unfollow</p>
          </button>
        )}
      </div>

      {/* Confirmation Dialog */}
      {confirmAction && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black bg-opacity-50">
          <div
            ref={dialogRef}
            className="bg-white py-6 rounded-xl shadow-lg w-96 text-center"
          >
            <div className="items-center place-items-center justify-center mb-4">
              <p className=" font-semibold text-base text-center font-gilroy_semibold text-[#000000]">
                Block Profile
              </p>
              <img src="/assets/AddPost_BottomVector.png" className="w-20 " />
            </div>
            <p className="text-[#606060] font-gilroy_md text-center max-w-xs mx-auto">
              Are you sure you want to Block
            </p>
            <p className="text-center text-[#606060] ">{userName}</p>
            <div className="flex gap-6 mt-10 justify-center">
              <button
                className="px-10 py-2 rounded-xl text-[#3A3333] font-gilroy_regular border border-[#452B7A] "
                style={{
                  border:
                    "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)",
                }}
                onClick={() => setConfirmAction(null)}
              >
                Cancel
              </button>
              <button
                className="px-12 py-2 text-[#FFFFFF] font-gilroy_regular font-medium text-base rounded-xl"
                style={{
                  background:
                    "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)",
                }}
                onClick={() => {
                  console.log(
                    confirmAction === "block"
                      ? "User blocked"
                      : "User unfollowed"
                  );
                  handleBlockUser();
                }}
              >
                {isLoading ? (
                  <>
                    <ClipLoader loading={isLoading} color="#FFFFFF" />
                  </>
                ) : (
                  <>Block</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {unfollow && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black bg-opacity-50">
          <div
            ref={dialogRef}
            className="bg-white py-6 rounded-xl shadow-lg w-96 text-center"
          >
            <div className="items-center place-items-center justify-center mb-4">
              <p className=" font-semibold text-base text-center font-gilroy_semibold text-[#000000]">
                Unfollow Profile
              </p>
              <img src="/assets/AddPost_BottomVector.png" className="w-20 " />
            </div>
            <p className="text-[#606060] font-gilroy_md text-center max-w-xs mx-auto">
              Are you sure you want to Unfollow
            </p>
            <p className="text-center text-[#606060] ">{userName}?</p>
            <div className="flex gap-6 mt-10 justify-center">
              <button
                className="px-10 py-2 rounded-xl text-[#3A3333] font-gilroy_regular border border-[#452B7A] "
                style={{
                  border:
                    "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)",
                }}
                onClick={() => setUnfollow(null)}
              >
                {" "}
                Cancel
              </button>
              <button
                className="px-12 py-2 text-[#FFFFFF] font-gilroy_regular font-medium text-base rounded-xl"
                style={{
                  background:
                    "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)",
                }}
                onClick={() => {
                  console.log(
                    confirmAction === "block"
                      ? "User blocked"
                      : "User unfollowed"
                  );
                  handleUnfollowUser();
                }}
              >
                Unfollow
              </button>
            </div>
          </div>
        </div>
      )}

      {report && (
        <div className="fixed inset-0 flex items-center justify-center bg-[#FFFFFF] bg-opacity-[17%] backdrop-blur-sm z-50">
          <div
            ref={dialogRef}
            className="bg-white rounded-2xl shadow-xl sm:w-[450px] w-[350px] relative py-6"
          >
            <button
              onClick={() => setReport(null)}
              className="absolute top-2 right-2 text-[#000000] rounded-full p-2 hover:text-gray-800 transition"
            >
              ✕
            </button>
            <div className="flex flex-col items-center justify-center">
              <p className="font-semibold text-lg text-center font-gilroy_regular text-[#000000]">
                Report Profile
              </p>
              <img src="/assets/AddPost_BottomVector.png" className="w-24" />
            </div>
            <div className="mt-5">
              {isLoading ? (
                <>
                  <ClipLoader loading={isLoading} color="#452B7A" size={15} />
                </>
              ) : (
                <>
                  {Report_Text?.map((report, index) => (
                    <button
                      key={report.id}
                      className={`w-full py-3 font-gilroy_semibold text-[#3A3A3A] text-left px-12 focus:bg-gray-100 flex items-center gap-3 border-b border-[#EEEEEE] ${
                        index !== Report_Text.length - 1
                          ? "border-b border-[#EEEEEE]"
                          : ""
                      }`}
                      onClick={() => {
                        setSelectedReportId(report.id);
                        setIsDialogOpen(true); // Open confirmation dialog
                      }}
                    >
                      <span className="w-5 h-5 rounded-full border-2 border-gray-400 flex items-center justify-center ">
                        {selectedReportId === report.id && (
                          <span className="w-3 h-3 bg-gray-800 rounded-full"></span>
                        )}
                      </span>
                      {report.text}
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {isDialogOpen && (
        <div className="fixed z-50 inset-0 flex items-center justify-center bg-black bg-opacity-50 ">
          <div
            ref={dialogRef}
            className="bg-white py-6 rounded-xl shadow-lg w-96  text-center"
          >
            <div className="items-center place-items-center justify-center mb-4">
              <p className=" font-semibold text-base text-center font-gilroy_semibold text-[#000000]">
                Report Confirmation
              </p>
              <img src="/assets/AddPost_BottomVector.png" className="w-20 " />
            </div>
            <p className="text-center text-[#606060] max-w-xs mx-auto">
              Are you sure you want to report User?
            </p>
            <div className="flex gap-6 mt-10 justify-center">
              <button
                className="px-10 py-2 rounded-xl text-[#3A3333] font-gilroy_regular border border-[#452B7A] "
                style={{
                  border:
                    "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)",
                }}
                onClick={() => setIsDialogOpen(false)}
              >
                Cancel
              </button>
              <button
                className="px-12 py-2 text-[#FFFFFF] font-gilroy_regular font-medium text-base rounded-xl"
                style={{
                  background:
                    "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)",
                }}
                onClick={handleConfirmReport}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ReportProfile;

"use client";
import React, { useState } from "react";
import Image from "next/image";
import Report from "../../../../public/assets/Report.png";
import useApiPost from "@/app/hooks/postData";
import toast from "react-hot-toast";
import { ClipLoader } from "react-spinners";
import TextTranslate from "@/app/utils/TextTranslate";

function ReportPost({
  postId,
  postType,
  onClose,
}: {
  postId: string;
  postType: string;
  onClose: () => void;
}) {
  const [report, setReport] = useState<boolean>(false);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);

  const { data, postData, loading } = useApiPost();

  const handleReport = async () => {
    setIsLoading(true);
    try {
      setReport(true);
      await postData("/get_report_text", { type: postType }).catch((error) => {
        console.error("Error fetching report text:", error);
      });
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

  const Report_Text = data?.all_report_text || [];

  const handleConfirmReport = async () => {
    if (!selectedReportId) return;
    try {
      const response = await postData(
        postType === "image" ? "/post_add_report" : "/reel_add_report",
        {
          ...(postType === "image" ? { post_id: postId } : { reel_id: postId }),
          report_text_id: selectedReportId,
        }
      );
      toast.success(response?.message);
    } catch (error) {
      toast.error("Failed to report.");
    }
    closeDialog();
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setReport(false);
    setSelectedReportId(null);
    onClose();
  };

  return (
    <>
      <div className="p-2">
        <div className="flex gap-3 cursor-pointer" onClick={handleReport}>
          <Image src={Report} alt="report" className="w-6 h-6" />
          <p className="text-[#FF2525] font-gilroy_semibold text-base">
            <TextTranslate text="Report" />
          </p>
        </div>
      </div>

      {/* Report Selection Dialog */}
      {report && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 backdrop-blur-sm z-40">
          <div className="bg-white rounded-2xl shadow-xl sm:w-[450px] w-[350px] relative py-6">
            <button
              onClick={closeDialog}
              className="absolute top-2 right-2 text-[#000000] rounded-full p-2 hover:text-gray-800 transition"
            >
              ✕
            </button>
            <div className="flex flex-col items-center justify-center">
              <p className="font-semibold text-lg text-center font-gilroy_regular text-[#000000]">
                <TextTranslate text="Report Post" />
              </p>
              <img src="/assets/AddPost_BottomVector.png" className="w-24" />
            </div>
            <div className="mt-5">
              {isLoading ? (
                <>
                  <div className="place-items-center flex justify-center">
                    <ClipLoader size={15} color="#452B7A" loading={isLoading} />
                  </div>
                </>
              ) : (
                <>
                  {Report_Text.map((report: any) => (
                    <button
                      key={report.id}
                      className="w-full py-3 font-gilroy_semibold text-[#3A3A3A] text-left px-12 hover:bg-gray-100 flex items-center gap-3 border-b border-[#EEEEEE]"
                      onClick={() => {
                        setSelectedReportId(report.id);
                        setIsDialogOpen(true); // Open confirmation dialog
                      }}
                    >
                      <span className="w-5 h-5 rounded-full border-2 border-gray-400 flex items-center justify-center">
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

      {/* Confirmation Dialog (appears above the Report Selection) */}
      {isDialogOpen && (
        <div className="fixed z-50 inset-0 flex items-center justify-center bg-black bg-opacity-50 ">
          <div className="bg-white py-6 rounded-xl shadow-lg w-96  text-center">
            <div className="items-center place-items-center justify-center mb-4">
              <p className=" font-semibold text-base text-center font-gilroy_semibold text-[#000000]">
                <TextTranslate text="Report Confirmation" />
              </p>
              <img src="/assets/AddPost_BottomVector.png" className="w-20 " />
            </div>
            <p className="text-center text-[#606060] max-w-xs mx-auto">
              <TextTranslate text="Are you sure you want to report Post" /> ?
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
                <TextTranslate text="Cancel" />
              </button>
              <button
                className="w-[150] py-2 text-[#FFFFFF] font-gilroy_regular font-medium text-base rounded-xl"
                style={{
                  background:
                    "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)",
                }}
                onClick={handleConfirmReport}
              >
                {loading ? (
                  <>
                    <ClipLoader size={15} color="#FFFFFF" loading={loading} />
                  </>
                ) : (
                  <>
                    <TextTranslate text="Confirm" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ReportPost;

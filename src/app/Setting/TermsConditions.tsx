"use client";
import React from "react";
import { useGetPolicyQuery } from "../store/api/GetPrivacyPolicyTermsConditions";
import Cookies from "js-cookie";
import { ClipLoader } from "react-spinners";
import { MdOutlineArrowBackIos } from "react-icons/md";

interface Props {
  onBack: () => void;
}
const TermsConditions: React.FC<Props> = ({ onBack }) => {
  const token = Cookies.get("Snapta_auth_token");
  const { data, isLoading } = useGetPolicyQuery({ token: token || "" });
  const TermsConditions = data?.terms;

  const privacyPolicyHTML = TermsConditions;

  return (
    // <div className='py-6 px-4'>
    <div
      className="bg-[#ffffff] rounded-lg p-6 lg:w-[90%] 2xl:w-[70%] w-[95%] "
      style={{ boxShadow: "0px 1px 11.9px 0px #0000000F" }}
    >
      <div
        className="flex gap-2 lg:px-6 lg:pt-4 items-center cursor-pointer place-items-center"
        onClick={onBack}
      >
        <MdOutlineArrowBackIos className="lg:hidden" />

      </div>
      <h2 className="font-gilroy_semibold text-2xl font-semibold text-custom py-3">
        Terms and Condition
      </h2>
      {isLoading ? (
        <>
          <div className="flex justify-center place-items-center py-80">
            <ClipLoader
              loading={isLoading}
              size={20}
              data-testid="loader"
              aria-label="Loading Spinner"
              color="#452B7A"
            />
          </div>
        </>
      ) : (
        <>
          <div
            dangerouslySetInnerHTML={{ __html: privacyPolicyHTML || "" }}
            className="prose max-w-none"
          ></div>
        </>
      )}
    </div>
  );
};

export default TermsConditions;

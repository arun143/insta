"use client";
import React from "react";
import { useGetPolicyQuery } from "../store/api/GetPrivacyPolicyTermsConditions";
import Cookies from "js-cookie";
import { ClipLoader } from "react-spinners";
import { MdOutlineArrowBackIos } from "react-icons/md";

interface Props {
  onBack: () => void;
}
  const PrivacyPolicy: React.FC<Props> = ({ onBack }) => {
  
  const token = Cookies.get("Snapta_auth_token");
  const { data, isLoading } = useGetPolicyQuery({ token: token || "" });
  const PrivacyPolicy = data?.privacy_policy;

  const privacyPolicyHTML = PrivacyPolicy;
  return (
    <div
      className="bg-[#ffffff] rounded-lg sm:p-6 p-3 lg:w-[90%] 2xl:w-[70%] w-[95%]"
      style={{ boxShadow: "0px 1px 11.9px 0px #0000000F" }}
    >
      <div
        className="flex gap-2 lg:pt-4 pt-2 items-center cursor-pointer"
        onClick={onBack}
      >
        <MdOutlineArrowBackIos className="lg:hidden" />
        <h2 className="font-gilroy_semibold text-2xl py-3 font-semibold text-custom">
          Privacy Policy
        </h2>
      </div>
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
}

export default PrivacyPolicy;

"use client"
import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Logo from "../../../../public/assets/logo.png";
import snapta from "../../../../public/assets/snapta.png";
import toast from "react-hot-toast";
import { useAppSelector } from "@/app/hooks/hooks";
import { useRouter } from "next/navigation";
import { useSendOTPMutation } from "@/app/store/api/SendOTP";
import { useSendEmailOTPMutation } from "@/app/store/api/ResendEmailOTP";
import useApiPost from "@/app/hooks/postData";
import Cookies from "js-cookie";
import { useGetUserProfileDetailsQuery } from "@/app/store/api/GetUserProfileDetails";
import { ClipLoader } from "react-spinners";
import TextTranslate from "@/app/utils/TextTranslate";
import { showErrorToast } from "@/app/components/Toast/ErrorToast";
import { showSuccessToast } from "@/app/components/Toast/SuccessToast";

function OtpForm() {
  const [sendOTP] = useSendOTPMutation();
  const [sendEmailOTP] = useSendEmailOTPMutation();
  const [mobileEmail, setMobileEmail] = useState("");
  const { loading, error, data, postData } = useApiPost();
  const [timeLeft, setTimeLeft] = useState(120); // Start with 120 seconds (2 minutes)
  const [resendAvailable, setResendAvailable] = useState(false);

  const [otp, setOtp] = useState(["", "", "", ""]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const router = useRouter();

  const mobile = useAppSelector((state) => state.mobile.mobile);
  const country_code = useAppSelector((state) => state.mobile.country_code);
  const email = useAppSelector((state) => state.email.email);

  useEffect(() => {
    if (email === "") {
      setMobileEmail(`${country_code} ${mobile}`);
    } else {
      setMobileEmail(email);
    }
  }, [email, mobile, country_code]);

  const handleChange = (index: number, value: string) => {
    if (/^\d?$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      if (value && index < 3) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleBackspace = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleCheckOTP = async () => {
    const otpCode = otp.join(""); // Combine digits into a string
    let payload = {};
    let apiEndpoint = "";

    if (email == "") {
      if (otpCode.length !== 4) {
       showErrorToast("Please enter a valid 4-digit OTP.");
        return;
      }

      payload = { mobile: mobile, otp: otpCode, country_code: country_code };
      apiEndpoint = "/check_otp";
    }

    if (mobile == "") {
      if (otpCode.length !== 4) {
        showErrorToast("Please enter a valid 4-digit OTP.");
        return;
      }
      payload = { email: email, otp: otpCode };
      apiEndpoint = "/email_check_otp";
    }
    try {
      const response = await postData(apiEndpoint, payload);
      Cookies.set("Snapta_auth_token", response?.token);
      Cookies.set("USERID", response?.user_id);

      if (response?.response_code === "0") {
        showErrorToast("Not valid OTP");
      } else if (
        response?.first_name === "" &&
        response?.response_code === "1"
      ) {
        router.push("/Signup");
      } else {
        window.location.replace("/Home")
        showSuccessToast(response?.message);
      }
    } catch (error: any) {
      showErrorToast(error?.data?.message || "Failed to send OTP.");
      console.error("OTP Sending Error:", error);
    }
  };

  useEffect(() => {
    if (timeLeft === 0) {
      setResendAvailable(true);
      return;
    }

    const intervalId = setInterval(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [timeLeft]);

  const handleResendOTP = async () => {
    if (resendAvailable) {
      setResendAvailable(false);
      setTimeLeft(120);
      try {
        if (email === "") {
          await sendOTP({
            mobile: mobile,
            country_code: country_code,
          });
          showSuccessToast("OTP Resent Successfully!" , "Please check your inbox.");
        } else {
          await sendEmailOTP({ email: email });
          showSuccessToast("OTP Resent Successfully" , "Please check your inbox.");
        }
      } catch (error: any) {}
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  useEffect(() => {
    if (otp.every((digit) => digit !== "")) {
      handleCheckOTP();
    }
  }, [otp]);

  return (
    <div className="bg-[var(--bg-primary)] min-h-screen overflow-x-hidden">
      <div className="h-screen flex flex-col items-center justify-center px-4 relative">
        {/* Logo & Title - Responsive Positioning */}
        {/* <div className="w-full flex flex-col items-center justify-center -mb-4">
  <Image 
    src={snapta} 
    alt="snapta" 
    className="h-auto img-theme transition-all duration-300" 
    width={180} // Increased size to match reference
    height={50} 
    priority 
  />
</div> */}

        {/* Form Container */}
        <div className="flex justify-center w-full px-2 sm:px-4">
          <div className="flex flex-col justify-center relative w-full   sm:py-12 sm:px-12 py-10 px-6 rounded-[24px] h-fit">
            
            {/* Background Decorations - Hidden on small mobile to avoid overflow */}
            <Image
              src="/assets/LeftUpperCircle.png"
              alt="gradient"
              width={200}
              height={200}
              className="absolute left-[-40px] top-[-60px] sm:left-[-60px] sm:top-[-80px] -z-10 opacity-40 dark:opacity-10 pointer-events-none"
            />
            <Image
              src="/assets/TopRight.png"
              alt="gradient"
              width={250}
              height={200}
              className="absolute right-[-60px] top-[-60px] sm:right-[-100px] sm:top-[-80px] -z-10 opacity-40 dark:opacity-10 pointer-events-none"
            />

            {/* Text Content */}
            <h2 className="font-gilroy_semibold font-bold text-center pb-4 text-[16px] sm:text-[18px] text-[var(--text-primary)]">
              <TextTranslate text="Enter otp sent to your registered number"/>
            </h2>
            <div className="space-y-1 py-2 text-center">
              <p className="text-[var(--text-secondary)] text-[13px] sm:text-sm font-gilroy_md">
                <TextTranslate text="4 digit OTP has been sent to"/>
              </p>
              <h2 className="text-[var(--text-primary)] font-bold font-gilroy_semibold text-[14px] sm:text-base">
                {mobileEmail}
              </h2>
            </div>

            {/* OTP Input Fields - Responsive sizing */}
            <div className="flex gap-3 sm:gap-4 py-6 justify-center">
              {otp.map((value, index) => (
                <input
                  key={index}
                  ref={(el) => {inputRefs.current[index] = el}}
                  type="text"
                  value={value}
                  maxLength={1}
                  disabled={loading}
                  className={`border border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] bg-[var(--modal-color)] text-[var(--text-primary)] rounded-xl w-12 h-12 sm:w-14 sm:h-14 text-center text-xl font-medium font-gilroy_md focus:border-[#6C47B7] focus:ring-1 focus:ring-[#6C47B7] outline-none transition-all ${
                    loading ? "opacity-70 cursor-not-allowed" : ""
                  }`}
                  onChange={(e) => {
                    if (!loading) handleChange(index, e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (!loading) handleBackspace(index, e);
                  }}
                />
              ))}
            </div>

            {/* Resend Logic - Updated with brand colors #6C47B7 */}
            <div className="flex flex-col items-center gap-1 mt-2">
                <button
                className={`font-gilroy_md font-bold text-[13px] sm:text-sm transition-colors ${
                    timeLeft > 0 ? "text-[var(--text-secondary)] opacity-50 cursor-not-allowed" : "text-[#6C47B7] hover:text-[#341F60]"
                }`}
                onClick={handleResendOTP}
                disabled={timeLeft > 0}
                >
                <TextTranslate text="Resend OTP"/>
                </button>

                <p className="text-[var(--text-secondary)] font-gilroy_md text-[12px] sm:text-sm">
                 <span className="opacity-70"><TextTranslate text="Resend OTP in"/></span> <span className="text-[#6C47B7] font-bold">{formatTime(timeLeft)}</span>
                </p>
            </div>

            {/* Submit Button - Updated with brand color #6C47B7 */}
            <div className="flex justify-center mt-8">
              <button 
                onClick={handleCheckOTP}
                disabled={loading}
                className="py-2.5 lg:py-3 rounded-xl text-white font-bold w-full bg-[#6C47B7] hover:bg-[#341F60] transition-all active:scale-95 shadow-lg flex items-center justify-center"
              >
                {loading ? (
                  <ClipLoader color="#FFFFFF" size={20} />
                ) : (
                  <span className="text-[#FFFFFF]">
                    <TextTranslate text="Next"/>
                  </span>
                )}
              </button>
            </div>

            {/* Decoration */}
            <Image
              src="/assets/BottomLeft.png"
              alt="gradient"
              width={230}
              height={200}
              className="absolute left-[-60px] bottom-[-100px] sm:left-[-80px] sm:bottom-[-150px] -z-10 opacity-40 dark:opacity-10 pointer-events-none"
            />
          </div>
        </div>

        {/* Bottom Decoration Image */}
        <Image
          src="/assets/Group.png"
          alt="gradient"
          width={500}
          height={500}
          className="fixed right-0 bottom-0 sm:w-[120px] lg:w-[150px] opacity-20 sm:block hidden pointer-events-none"
        />
      </div>
    </div>
  );
}

export default OtpForm;
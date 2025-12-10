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
  });

  console.log("Mobile", mobile);
  console.log("country code 1111", country_code);
  console.log("Email", email);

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
        toast.error("Please enter a valid 4-digit OTP.");
        return;
      }

      payload = { mobile: mobile, otp: otpCode, country_code: country_code };
      apiEndpoint = "/check_otp";
    }

    if (mobile == "") {
      if (otpCode.length !== 4) {
        toast.error("Please enter a valid 4-digit OTP.");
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
        toast.error("Not valid OTP");
      } else if (
        response?.first_name === "" &&
        response?.response_code === "1"
      ) {
        router.push("/Signup");
      } else {
        // router.push("/Home");
        window.location.replace("/Home")
        toast.success(response?.message);
      }

      //route for signup/signin
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to send OTP.");
      console.error("OTP Sending Error:", error);
    } finally {
    }
  };

  // To handle Resend OTP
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
      // Call the API to resend OTP here
      try {
        if (email === "") {
          const response = await sendOTP({
            mobile: mobile,
            country_code: country_code,
          });
          toast.success("OTP Resent Successfully!");
        } else {
          const response = await sendEmailOTP({ email: email });
          toast.success("OTP Resent Successfully");
        }
      } catch (error: any) {
        // Handle resend error if needed
      } finally {
        // loading(false)
      }
      console.log("Resending OTP...");
    }
  };

  // Format timeLeft in MM:SS format
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  // **Trigger verification automatically when all 4 digits are entered**
  useEffect(() => {
    if (otp.every((digit) => digit !== "")) {
      handleCheckOTP();
    }
  }, [otp]);

  return (
    <div>
      <div className="h-screen flex flex-col items-center justify-center px-4 relative">
        {/* Logo & Title (Fixed to Top Right) */}
        <div className="absolute sm:right-0 sm:top-8 top-6 right-8 2xl:right-12 md:top-16 md:right-0 flex gap-3">
        <Image src={Logo} alt="logo" width={55} height={40} />
        <Image src={snapta} alt="snapta" className="h-auto py-2" width={120} height={40} />
        </div>

        {/* Ziogram */}
        {/* <div className="absolute sm:right-0 sm:top-8 top-6 right-8 2xl:right-12 md:top-16 md:right-0 flex gap-3">
          <img
            src="/assets/ZioGramLogo.png"
            alt="logo"
            width={55}
            height={40}
            className="w-[120px]"
          />
          <Image src={snapta} alt="snapta" className="h-auto py-2" width={120} height={40} />
        </div> */}

        {/* Form Container */}
        <div className="flex justify-center sm:py-32 py-20 sm:px-4">
          <div className="flex flex-col justify-center relative bg-white opacity-100 shadow-[9.3px_10.46px_64.96px_0px_rgba(0,0,0,0.2)] sm:py-16 sm:px-20 py-6 px-6 rounded-2xl h-fit max-w-lg 2xl:max-w-3xl">
            {/* Top Left Ellipse */}
            <Image
              src="/assets/LeftUpperCircle.png"
              alt="gradient"
              width={200}
              height={200}
              className="absolute left-[-60px] top-[-80px] -z-20"
            />

            {/* Top Right Ellipse */}
            <Image
              src="/assets/TopRight.png"
              alt="gradient"
              width={250}
              height={200}
              className="absolute sm:right-[-200px] sm:top-[-70px] right-[-100px] top-[-80px] -z-20"
            />

            {/* Sign in Text */}
            <h2 className=" font-poppins font-bold text-center pb-4">
              <TextTranslate text="Enter otp sent to your registered number"/>
              
            </h2>
            <div className="space-y-2 py-2">
              <p className="text-[#3A3A3A] text-sm text-center font-poppins ">
                <TextTranslate text="4 digit OTP has been sent to"/>
                
              </p>
              <h2 className="text-[#3A3333] font-bold font-poppins text-sm text-center">
                {mobileEmail}
              </h2>
            </div>

            <div className="flex md:gap-4 gap-5 py-3 justify-center">
              {otp.map((value, index) => (
                <input
                  key={index}
                  ref={(el) => {inputRefs.current[index] = el}}
                  type="text"
                  value={value}
                  maxLength={1}
                  disabled={loading}
                  className={`border border-[#D0D0D0] rounded-md w-14 h-14 text-center text-lg font-normal focus:outline-none focus:ring-1 focus:ring-[#452B7A] ${
                    loading ? "bg-gray-100 cursor-not-allowed" : ""
                  }`}
                  onChange={(e) => {
                    if (!loading) handleChange(index, e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (loading) {
                      e.preventDefault(); // Prevent all key actions including backspace
                      return;
                    }
                    handleBackspace(index, e);
                  }}
                />
              ))}
            </div>

            <button
              className={`font-poppins pl-48 text-[#452B7A] font-medium text-sm ${
                timeLeft > 0 ? "text-[#717171]" : "text-[#452B7A]"
              }`}
              onClick={handleResendOTP}
              disabled={timeLeft > 0}
            >
              <TextTranslate text="Resend OTP"/>
              
            </button>

            <p
              className={`${
                timeLeft > 0 ? "text-[#452B7A]" : "text-[#717171]"
              } font-poppins text-sm justify-center flex py-4`}
            >
              <TextTranslate text="Resend OTP"/> in {formatTime(timeLeft)}
            </p>

            <div className="flex justify-center">
              <button className="py-2 mt-4 rounded-lg text-white font-semibold font-poppins w-[70%] bg-gradient-custom">
                {/* //  style={{ background: "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)" }}> */}
                {loading ? (
                  <ClipLoader color="#FFFFFF" size={15} loading={loading} />
                ) : (
                  <button
                    className="text-[#FFFFFF] font-gilroy_md"
                    onClick={handleCheckOTP}
                  >
                    <TextTranslate text="Next"/>
                  </button>
                )}
              </button>
            </div>

            {/* Bottom Left Ellipse */}
            <Image
              src="/assets/BottomLeft.png"
              alt="gradient"
              width={230}
              height={200}
              className="absolute sm:left-[-80px] sm:bottom-[-170px] bottom-[-140px] left-[-80px] -z-20 "
            />
          </div>
        </div>

        {/* Bottom Image */}
        <Image
          src="/assets/Group.png"
          alt="gradient"
          width={500}
          height={500}
          className="fixed right-0 bottom-0 sm:w-[150px] xl:w-[100px] 2xl:w-[150px] sm:block hidden opacity-30"
        />
      </div>
    </div>
  );
}

export default OtpForm;

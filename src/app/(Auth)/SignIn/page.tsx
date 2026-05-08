"use client";
import React, { useState, useEffect } from "react";
import Left from "./LeftImage";
import OTPForm from "./OTPForm";
import Image from "next/image";
import Logo from "../../../../public/assets/logo.png";
import snapta from "../../../../public/assets/snapta.png";
import { FcGoogle } from "react-icons/fc";
import Signin from "./SigninForm";
import { useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import useApiPost from "@/app/hooks/postData";
import { useRouter, useSearchParams } from "next/navigation";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import TextTranslate from "@/app/utils/TextTranslate";
import { showSuccessToast } from "@/app/components/Toast/SuccessToast";

function Page() {
  const [showOTP, setShowOTP] = useState(false);
  const { data, error, postData } = useApiPost();
  const [selectedOption, setSelectedOption] = useState<"email" | "phone">(
    "email"
  );
  const IS_DEMO = false;
  
  const [demoValue, setDemoValue] = useState<{
    type: "email" | "phone";
    value: string;
  } | null>(null);

  const router = useRouter();

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const { access_token } = tokenResponse;
        const res = await axios.get(
          "https://www.googleapis.com/oauth2/v3/userinfo",
          {
            headers: { Authorization: `Bearer ${access_token}` },
          }
        );
        const email = res.data.email;
        const response = await postData("/social_login", {
          email: email,
          login_type: "google",
          platform_type: "Website",
          country: "India",
        });

        Cookies.set("Snapta_auth_token", response?.token);
        Cookies.set("USERID", response?.user?.id);
        if (response?.user?.firstname === "") {
          router.push("/Signup");
        } else {
          router.push("/Home");
          showSuccessToast("User login successful!", "Welcome back!");
        }
      } catch (error) {
        console.error("Google login failed", error);
      }
    },
    onError: (errorResponse) => {
      console.error("Login Failed:", errorResponse);
    },
  });

  return (
    <div className="h-screen w-full flex bg-[var(--bg-primary)] overflow-hidden">
      <div className="flex w-full h-full">
        {/* Left Section - Matches Sign In layout */}
        <div className="hidden lg:flex lg:w-[55%] xl:w-[58%] 2xl:w-[66%] h-full border-r border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_10%)] items-center justify-center bg-[var(--bg-primary)] relative">
          <div className="absolute bottom-0 left-0 w-[120px] md:w-[120px]  pointer-events-none z-50 opacity-70">
            <img 
              src="/assets/Design.svg" 
              alt="Design Bottom Left" 
              className="w-full h-auto rotate-180"
            />
          </div>

          {/* Content */}
          <div className="relative z-10 w-full h-full flex items-center justify-center">
            <Left />
          </div>
        </div>

        {/* Right Section */}
        {!showOTP ? (
          <div className="flex-1 h-full flex flex-col items-center justify-center px-6 sm:px-12 lg:px-10 xl:px-16 bg-[var(--bg-primary)] relative overflow-y-auto overflow-x-hidden">
         
            {/* Design.svg Top Right - Smaller */}
            <div className="absolute top-0 right-0 w-[120px] md:w-[120px] pointer-events-none z-0">
              <img
                src="/assets/Design.svg"
                alt="Design Top Right"
                className="w-full h-auto opacity-40"
              />
            </div>

            {/* Logo/Brand Header */}
            <div className="mb-5 relative z-10 lg:hidden">
              <Image
                src={snapta}
                alt="snapta"
                className="h-auto img-theme"
                width={180}
                height={50}
                priority
              />
            </div>

            {/* Form Logic */}
            <div className="w-full max-w-lg flex flex-col gap-2 xl:gap-4 max-h-[85vh] lg:max-h-none overflow-y-auto lg:overflow-visible custom-scrollbar">
              <Signin
                onSendOTP={() => setShowOTP(true)}
                selectedOption={selectedOption}
                setSelectedOption={setSelectedOption}
                demoValue={demoValue}
              />

              {/* OR Divider */}
              <div className="flex items-center w-full max-w-[300px] mx-auto my-1">
                <div className="flex-1 border-t border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_15%)] "></div>
                <p className="px-2 text-[16px] font-semibold text-[var(--text-secondary)]">OR</p>
                <div className="flex-1 border-t border-[var(--border-colordark)] dark:border-[color-mix(in_srgb,var(--border-color),white_15%)] "></div>
              </div>

              {/* Social Logins */}
              <button
                onClick={() => googleLogin()}
                className="rounded-full flex items-center justify-center gap-2 border border-[#C5C5C5] dark:border-[color-mix(in_srgb,var(--border-color),white_15%)] py-3 w-full text-[var(--text-primary)] font-semibold text-sm hover:underline transition-all"
              >
                <FcGoogle size={18} />
                <TextTranslate text="Continue with Google" />
              </button>
            </div>

            {/* Bottom Redirect Box */}
            <div className="w-full mt-6 text-center relative z-0">
              <p className="text-sm text-[var(--text-primary)]">
                <TextTranslate text="Don't have an account?" />{" "}
                <button
                  onClick={() => router.push("/Signup")}
                  className="text-[#673AB7] font-bold hover:underline"
                >
                  <TextTranslate text="Sign up" />
                </button>
              </p>
            </div>

            {/* Demo Credentials Box */}
                {IS_DEMO && (
                <>
                  {selectedOption === "email" ? (
                    <div className="bg-[#8963D7]/5 dark:bg-[#8963D7]/10 border border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_01%)] rounded-[10px] mt-7 w-full 2xl:max-w-lg max-w-lg">
                      <h2 className="text-[var(--text-primary)] font-poppins font-semibold px-4 pt-3 pb-1">
                        For Demo
                      </h2>
                      <hr className="border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_01%)] h-0.5 " />
                      <div
                        className="flex flex-col px-4 py-4 gap-2 cursor-pointer  transition-colors rounded-b-lg"
                        onClick={() =>
                          setDemoValue({
                            type: "email",
                            value: "snapta@demo.com",
                          })
                        }
                      >
                        <div className="flex justify-between">
                          <p className="font-poppins text-sm text-[var(--text-primary)]">
                            Email: snapta@demo.com
                          </p>
                          <img src="/assets/copy.png" className="w-5 h-5 img-theme hover:opacity-70 opacity-100" />
                        </div>
                        <p className="font-poppins text-sm text-[var(--text-secondary)]">OTP: 1234</p>
                      </div>
                    </div>
                  ) : (
                   <div className="bg-[#8963D7]/5 dark:bg-[#8963D7]/10 border border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_01%)] rounded-[10px] mt-7 w-full 2xl:max-w-lg max-w-lg">
                      <h2 className="text-[var(--text-primary)] font-poppins font-semibold px-4 pt-3 pb-1" >
                        For Demo
                      </h2>
                     <hr className="border-[var(--border-color)]  dark:border-[color-mix(in_srgb,var(--border-color),white_01%)] h-0.5 " />
                       <div
                        className="flex flex-col px-4 py-4 gap-2 cursor-pointer  transition-colors rounded-b-lg"
                        onClick={() =>
                          setDemoValue({ type: "phone", value: "14673974998" })
                        }
                      >
                        <div className="flex justify-between">
                          <p className="font-poppins text-sm text-[var(--text-primary)]">
                            Mobile Number: +1-4673974998
                          </p>
                          <img src="/assets/copy.png" className="w-5 h-5 img-theme hover:opacity-70 opacity-100" />
                        </div>
                        <p className="font-poppins text-sm text-[var(--text-primary)]">OTP: 1234</p>
                      </div>
                    </div>
                  )}
                </>
              )}
          </div>
        ) : (
          <div className="flex-1 h-full flex items-center justify-center relative z-10 px-6 sm:px-12 overflow-x-hidden">
             <div className="absolute top-0 right-0 w-[120px] md:w-[120px] pointer-events-none z-0">
              <img
                src="/assets/Design.svg"
                alt="Design Top Right"
                className="w-full h-auto opacity-40"
              />
            </div>
            <OTPForm />
          </div>
        )}
      </div>
    </div>
  );
}

export default Page;
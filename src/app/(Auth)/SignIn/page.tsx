"use client";
import React, { useState, useEffect } from "react";
import Left from "./LeftImage";
import OTPForm from "./OTPForm"; // Create this new component for OTP entry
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

function Page() {
  const [showOTP, setShowOTP] = useState(false); // Track OTP form visibility
  const [otp, setOtp] = useState(false);
  const { data, error, postData } = useApiPost();
  const [selectedOption, setSelectedOption] = useState<"email" | "phone">(
    "email"
  );
  const IS_DEMO = true;
  const [demoValue, setDemoValue] = useState<{
    type: "email" | "phone";
    value: string;
  } | null>(null);

  const router = useRouter();

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const { access_token } = tokenResponse;

        // Fetch user info from Google
        const res = await axios.get(
          "https://www.googleapis.com/oauth2/v3/userinfo",
          {
            headers: {
              Authorization: `Bearer ${access_token}`,
            },
          }
        );

        const email = res.data.email; // get email from response

        console.log("Google Email:", email);

        // Now call your API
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
          toast.success("User login successfull!");
        }
        // Handle success - maybe navigate, store token, etc.
      } catch (error) {
        console.error("Google login failed", error);
      }
    },
    onError: (errorResponse) => {
      console.error("Login Failed:", errorResponse);
    },
  });

  return (
    <>
      <div className="overflow-x-hidden overflow-y-hidden h-screen w-full flex">
        <div className="lg:grid xl:grid-cols-[50%,48%] lg:grid-cols-[50%,45%] w-full h-full xl:gap gap-4">
          {/* Left Section */}
          <Left />

          {/* Right Section Signin or OTP */}
          {!showOTP ? (
            <div className="h-screen flex flex-col items-center justify-center px-4 relative">
              {/* Logo & Title */}
              <div className="absolute sm:right-0 sm:top-8 top-6 right-8 2xl:right-12 md:top-16 md:right-0 lg:top-3 xl:top-16 flex gap-3">
                <Image src={Logo} alt="logo" width={55} height={40} />
                <Image
                  src={snapta}
                  alt="snapta"
                  className="h-auto py-2"
                  width={120}
                  height={40}
                />
              </div>

              {/* Form Container */}
              <div className="relative xl:mt-32 lg:mt-24 shadow-[9.3px_10.46px_64.96px_0px_rgba(0,0,0,0.2)] md:p-12 lg:p-4 xl:p-12 p-4 bg-[#FFFFFF] rounded-2xl w-full 2xl:max-w-lg max-w-lg">
                {/* Decorative Elements */}
                <Image
                  src="/assets/LeftUpperCircle.png"
                  alt="gradient"
                  width={200}
                  height={200}
                  className="absolute left-[-60px] top-[-80px] -z-20"
                />
                <Image
                  src="/assets/TopRight.png"
                  alt="gradient"
                  width={250}
                  height={200}
                  className="absolute sm:right-[-120px] sm:top-[-40px] lg:right-[-150px] xl:top-[-60px] top-[-80px] right-[-60px] md:top-[-80px] md:right-[-80px] lg:top-[-50px] -z-20"
                />

                {/* Sign in Text */}
                <div className="flex items-center justify-center">
                  <h2 className="text-2xl font-bold text-center font-sans">
                    <TextTranslate text="Welcome" />
                  </h2>
                  <img
                    src="/assets/Hello.png"
                    alt="hello"
                    className="w-6 h-6"
                  />
                </div>
                <h2 className="text-center text-lg py-1 lg:py-0 xl:py-1 font-normal font-sans">
                  <TextTranslate text="Hello welcome to Snapta" />
                </h2>

                {/* Signin form */}
                <Signin
                  onSendOTP={() => setShowOTP(true)}
                  selectedOption={selectedOption}
                  setSelectedOption={setSelectedOption}
                  demoValue={demoValue}
                />

                {/* Divider */}
                <div className="flex items-center justify-center py-6 lg:py-2 xl:py-6 w-full">
                  <div className="flex-grow border-t border-[#CECECE]"></div>
                  <h1 className="mx-4 text-lg text-[#CCCCCC]">
                    <TextTranslate text="OR" />
                  </h1>
                  <div className="flex-grow border-t border-[#CECECE]"></div>
                </div>

                {/* Sign in buttons */}
                <button
                  onClick={() => googleLogin()}
                  className="md:flex-1 xl:flex-1 w-full lg:flex-auto px-2 2xl:px-2 py-3 lg:px-0.5 flex items-center justify-center rounded-lg bg-white text-black border border-custom sm:gap-3 lg:gap-1 gap-1 xl:gap-2"
                >
                  <FcGoogle size={20} />
                  <span className="font-semibold text-sm font-sans text-[#000000]">
                    <TextTranslate text="Continue with Google" />
                  </span>
                </button>

                {/* Bottom Left Ellipse */}
                <Image
                  src="/assets/BottomLeft.png"
                  alt="gradient"
                  width={250}
                  height={200}
                  className="absolute left-[-80px] bottom-[-160px] -z-20"
                />
              </div>

              {/* Demo Phone ============================================================================= */}
              {IS_DEMO && (
                <>
                  {selectedOption === "email" ? (
                    <div className="bg-gradient-bg rounded-lg mt-4 w-full 2xl:max-w-lg max-w-lg">
                      <h2 className="text-[#000000] font-poppins font-semibold px-4 pt-3">
                        For Demo
                      </h2>
                      <hr className="bg-[#D8D8D8] h-0.5 mx-4" />
                      <div
                        className="flex flex-col px-4 py-4 gap-2 cursor-pointer"
                        onClick={() =>
                          setDemoValue({
                            type: "email",
                            value: "snapta@demo.com",
                          })
                        }
                      >
                        <div className="flex justify-between">
                          <p className="font-poppins text-sm">
                            Email: snapta@demo.com
                          </p>
                          <img src="/assets/copy.png" className="w-5 h-5" />
                        </div>
                        <p className="font-poppins text-sm">OTP: 1234</p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gradient-bg rounded-lg mt-4 w-full 2xl:max-w-lg max-w-lg">
                      <h2 className="text-[#000000] font-poppins font-semibold px-4 pt-3">
                        For Demo
                      </h2>
                      <hr className="bg-[#D8D8D8] h-0.5 mx-4" />
                      <div
                        className="flex flex-col px-4 py-4 gap-2 cursor-pointer"
                        onClick={() =>
                          setDemoValue({ type: "phone", value: "14673974998" })
                        }
                      >
                        <div className="flex justify-between">
                          <p className="font-poppins text-sm">
                            Mobile Number: +1-4673974998
                          </p>
                          <img src="/assets/copy.png" className="w-5 h-5" />
                        </div>
                        <p className="font-poppins text-sm">OTP: 1234</p>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Bottom Image */}
              <Image
                src="/assets/Group.png"
                alt="gradient"
                width={500}
                height={500}
                className="fixed right-0 bottom-0 sm:w-[150px] xl:w-[100px] 2xl:w-[150px] sm:block hidden opacity-30"
              />
            </div>
          ) : (
            <OTPForm />
          )}
        </div>
      </div>
    </>
  );
}

export default Page;

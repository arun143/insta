"use client";
import React, { useEffect, useState } from "react";
import "./style.css";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/high-res.css";
import toast from "react-hot-toast";
import { setUserMobile } from "@/app/store/Slice/MobileNumber";
import { useAppDispatch } from "@/app/hooks/hooks";
import useApiPost from "@/app/hooks/postData";
import { setUserEmail } from "@/app/store/Slice/Email";
import { ClipLoader } from "react-spinners";
import TextTranslate from "@/app/utils/TextTranslate";
import { useTranslateText } from "@/app/hooks/useTranslate";

function SigninForm({
  onSendOTP,
  selectedOption,
  setSelectedOption,
  demoValue,
}: {
  onSendOTP: () => void;
  selectedOption: "email" | "phone";
  setSelectedOption: React.Dispatch<React.SetStateAction<"email" | "phone">>;
  demoValue: { type: "email" | "phone"; value: string } | null;
}) {
  // function SigninForm({ onSendOTP }: { onSendOTP: () => void }) {
  const { loading, data, error, postData } = useApiPost();
  // const [selectedOption, setSelectedOption] = useState("email");
  const [inputValue, setInputValue] = useState(""); //to handle the input of email
  const [phoneNumber, setPhoneNumber] = useState<string>(""); //to handle the input of phone number
  const [countryName, setCountryName] = useState();
  const [selectedCountryDialCode, setSelectedCountryDialCode] =
    useState<string>("");

  const dispatch = useAppDispatch();
  const translate = useTranslateText();

  const handleInputChange = (
    value: string | React.ChangeEvent<HTMLInputElement>
  ) => {
    if (typeof value === "string") {
      setInputValue(value);
    } else {
      setInputValue(value.target.value);
    }
  };

  const [loading1, setLoading] = useState(false);
  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  console.log("Phone Number !!!123", phoneNumber);

  // send OTP

  const handleSendOTP = async (
    e:
      | React.MouseEvent<HTMLButtonElement>
      | React.KeyboardEvent<HTMLInputElement>
  ) => {
    e.preventDefault();

    let payload: any = {};
    let apiEndpoint = "";

    if (selectedOption === "phone") {
      if (!phoneNumber || !selectedCountryDialCode) {
        toast.error("Please enter a valid phone number.");
        return;
      }

      // Normalize input: remove all non-digit characters
      const digits = phoneNumber.replace(/\D/g, "");
      const dial = selectedCountryDialCode.replace("+", "");

      // Validate: does number start with dial code?
      if (!digits.startsWith(dial)) {
        toast.error("Phone number must start with the selected country code.");
        return;
      }

      const mobile = digits.slice(dial.length); // strip dial code

      if (mobile.length < 5 || !/^\d+$/.test(mobile)) {
        toast.error("Invalid phone number format.");
        return;
      }

      payload = {
        mobile,
        country_code: `+${dial}`,
        platform_type: "Website",
        country: countryName,
      };

      dispatch(setUserMobile({ mobile, country_code: `+${dial}` }));
      apiEndpoint = "/send_otp";
    }

    if (selectedOption === "email") {
      if (!inputValue) {
        toast.error("Please enter your email.");
        return;
      }

      if (!validateEmail(inputValue)) {
        toast.error("Invalid email format. Please enter a valid email.");
        return;
      }

      payload = {
        email: inputValue,
        platform_type: "Website",
        country: countryName,
      };

      dispatch(setUserEmail({ email: inputValue }));
      apiEndpoint = "/email_send_otp";
    }

    setLoading(true);
    try {
      const response = await postData(apiEndpoint, payload);
      toast.success(response?.message || "OTP sent successfully!");
      onSendOTP();
    } catch (error: any) {
      toast.error(error?.data?.message || "Something went wrong.");
      console.error("OTP Sending Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      e.key === "Enter" &&
      ((selectedOption === "phone" && phoneNumber) ||
        (selectedOption === "email" && inputValue))
    ) {
      e.preventDefault();
      handleSendOTP(e);
    }
  };

  console.log("Country Name 123#", countryName);

  useEffect(() => {
    if (demoValue?.type === "phone" && selectedOption === "phone") {
      // strip non-numerics
      const digits = demoValue.value.replace(/\D/g, "");
      setPhoneNumber(digits);

      // auto-detect dial code: take 1–3 leading digits up to match country list
      // For simplicity, assume 1-digit code here. You can expand this logic based on actual usage.
      const autoDial = digits.slice(0, 3); // try first 3
      // If the number length > 10, assume 1-digit country code
      const dial =
        digits.length > 10
          ? digits.slice(0, digits.length - 10)
          : digits.slice(0, 1);
      setSelectedCountryDialCode(`+${dial}`);
    }
  }, [demoValue, selectedOption]);

  useEffect(() => {
    if (demoValue?.type === "email" && selectedOption === "email") {
      setInputValue(demoValue.value);
    } else if (demoValue?.type === "phone" && selectedOption === "phone") {
      setPhoneNumber(demoValue.value);
    }
  }, [demoValue, selectedOption]);

  return (
    <div>
      <form className="w-full mt-6">
        <div className="border-b border-r border-l border-[#E9E9E9] rounded-lg">
          <div className="flex w-full border-b-2 border-custom">
            {/* Email Button */}
            <button
              className={`w-1/2 py-3 transition-all duration-300 font-sans sm:text-base text-sm  ${
                selectedOption === "email"
                  ? "text-white bg-gradient-custom rounded-t-lg"
                  : "text-custom rounded-t-lg border-t"
              }`}
              onClick={(e) => {
                e.preventDefault();
                setSelectedOption("email");
              }}
            >
              <TextTranslate text="Continue with Email" />
            </button>

            {/* Phone Button */}
            <button
              className={`w-1/2 py-3 transition-all duration-300 font-sans sm:text-base text-sm ${
                selectedOption === "phone"
                  ? "text-white bg-gradient-custom rounded-t-lg"
                  : "text-custom rounded-t-lg border-t"
              }`}
              onClick={(e) => {
                e.preventDefault();
                setSelectedOption("phone");
              }}
            >
              <TextTranslate text="Continue with Phone" />
            </button>
          </div>

          {/* Input Fields */}
          <div className="py-3">
            {selectedOption === "phone" ? (
              <PhoneInput
                placeholder={translate("Enter phone number")}
                country="in"
                value={phoneNumber}
                inputProps={{
                  autoComplete: "new-mobile",
                  autoCorrect: "off",
                  spellCheck: "false",
                }}
                onChange={(value, country: any) => {
                  const digitsOnly = value.replace(/\D/g, "");
                  setPhoneNumber(digitsOnly);
                  setCountryName(country?.name);
                  setSelectedCountryDialCode(country?.dialCode);
                }}
                onKeyDown={handleKeyDown}
                enableSearch
              />
            ) : (
              <input
                type="email"
                value={inputValue}
                onChange={handleInputChange}
                autoComplete="new-email"
                autoCorrect="off"
                spellCheck="false"
                placeholder={translate("Enter your Email")}
                className="w-full rounded-md border-none focus:ring-0 focus:outline-none px-4"
                onKeyDown={handleKeyDown}
              />
            )}
          </div>
        </div>
        {inputValue && !validateEmail(inputValue) && (
          <div className="flex gap-2">
            <img src="/assets/NotValid.png" className="w-4 h-4" />
            <p className="text-sm text-red-500">Not valid email format</p>
          </div>
        )}

        {/* Send OTP Button */}
        <div className="flex justify-center">
          <button
            className={`py-3 mt-4 rounded-lg bg-gradient-custom text-white font-semibold w-[55%] ${
              (selectedOption === "phone" && phoneNumber) ||
              (selectedOption === "email" && inputValue)
                ? "opacity-100"
                : "opacity-50 cursor-not-allowed"
            }`}
            disabled={
              (!phoneNumber && selectedOption === "phone") ||
              (!inputValue && selectedOption === "email") ||
              loading
            }
            onClick={(e) => {
              e.preventDefault();
              handleSendOTP(e);
            }}
          >
            {loading ? (
              <ClipLoader color="#FFFFFF" size={15} loading={loading} />
            ) : (
              <>
               <TextTranslate text="Send OTP"/>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
export default SigninForm;

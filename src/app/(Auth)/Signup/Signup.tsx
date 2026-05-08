"use client";
import React, { useState, useRef, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import DatePicker from "react-datepicker";
import "react-phone-input-2/lib/high-res.css";
import "../SignIn/style.css";
import useApiPost from "@/app/hooks/postData";
import toast from "react-hot-toast";
import { useGetUserProfileDetailsQuery } from "@/app/store/api/GetUserProfileDetails";
import Cookies from "js-cookie";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/high-res.css";
import "../SignIn/style.css";
import { ClipLoader } from "react-spinners";
import TextTranslate from "@/app/utils/TextTranslate";
import { useTranslateText } from "@/app/hooks/useTranslate";
import { showSuccessToast } from "@/app/components/Toast/SuccessToast";
import { showErrorToast } from "@/app/components/Toast/ErrorToast";

function Signup({ OnProfile }: { OnProfile: () => void }) {
  // const [startDate, setStartDate] = useState();
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);

  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [countryName, setCountryName] = useState();
  const { data, loading, postData } = useApiPost();
  const [usernameStatus, setUsernameStatus] = useState("");
  const [usernameVerified, setUsernameVerified] = useState(false);
  const token = Cookies.get("Snapta_auth_token");

  const user_profile = useGetUserProfileDetailsQuery(
    { token: token || "" },
    { skip: !token } // ✅ ADD THIS
  );
  const translate = useTranslateText();

  const user_profile_data = user_profile?.data?.user_data;
  console.log("Data of user 2222", user_profile_data);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    mobile: "",
    country_code: "",
    country: "",
    address: "",
    username: "",
    gender: "",
    dob: "",
    platform_type: "Website",
  });

  // Update formData when user_profile_data is available
  useEffect(() => {
    if (user_profile_data) {
      setFormData((prev) => ({
        ...prev,
        first_name: user_profile_data?.first_name || "",
        last_name: user_profile_data?.last_name || "",
        email: user_profile_data?.email || "",
        mobile: user_profile_data?.mobile || "",
        country_code: user_profile_data?.country_code || "",
        address: user_profile_data?.address || "",
        username: user_profile_data?.username || "",
        gender: user_profile_data?.gender || "",
        dob: user_profile_data?.dob || "",
        country: user_profile_data?.country || "",
      }));
    }
  }, [user_profile_data]);

  // Handle Input Change
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  // Handle Form Submission
  const [fullName, setFullName] = useState(
    `${formData.first_name} ${formData.last_name}`.trim()
  );
  const handleSubmit = async (e: React.FormEvent) => {
    if (
      !formData.username ||
      !formData.first_name
    ) {
      showErrorToast("Please enter all the required fields!", "Full Name and Username are required.");
      return;
    }

    try {
      const response = await postData("/user_profile", formData);
      showSuccessToast(response?.message || "Profile updated successfully!" , "Now Choose Avtar");
      OnProfile();
    } catch (error: any) {
      showErrorToast(
        error?.data?.message ||
        "Email already registered."," Please use a different email or sign in."
      );
      console.error("Profile Update Error:", error);
    }
  };

  // Extract country code and phone number correctly
  const countryCodeMatch = phoneNumber.match(/^(\d{0,15})$/);
  if (!countryCodeMatch) {
    // toast.error("Invalid phone number format.");
    // return;
  }

  console.log("Code 1234", countryCodeMatch);

  console.log("My Profile 1111", formData);

  const checkUsernameAvailability = async (username: string) => {
    if (!username) {
      setUsernameStatus("");
      setUsernameVerified(false);
      return;
    }
    try {
      const response = await postData("/username_check", { username });

      if (response?.message === "Username not already registered") {
        setUsernameStatus("");
        setUsernameVerified(true);
      } else {
        setUsernameStatus(" Username already taken");
        setUsernameVerified(false);
      }
    } catch (error) {
      setUsernameStatus(" Error checking username");
      setUsernameVerified(false);
    }
  };
  console.log("Mobile Number @@@", user_profile);

  return (
    <div className="max-h-[85vh] lg:max-h-[75vh] xl:max-h-[80vh] overflow-y-auto px-1 theme-scrollbar">
      {/* form data */}
      <form className="" onSubmit={handleSubmit}>
        <div className="space-y-3">
          {/* Fullname */}
          <div className="flex flex-col">
            <label className="text-[var(--text-primary)] font-gilroy_md text-sm">
              <TextTranslate text="Full Name" />
              <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              {/* <div className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 rounded-lg flex items-center justify-center bg-gradient-bg dark:bg-[var(--border-color)] h-[34px] w-[34px]">
                <img
                  src="/assets/profile2.png"
                  alt="User"
                  className="w-4 h-4 img-theme"
                />
              </div> */}

              {/* Input Field */}
              <input
                type="text"
                className="border border-[var(--border-colordark)] border-opacity-10 rounded-lg w-full h-[45px] my-1 px-3 placeholder:font-gilroy_regular placeholder:text-sm placeholder:text-[var(--text-primary)] placeholder:opacity-50 bg-[var(--modal-color)] focus:outline-none focus:ring-1 focus:ring-[#6C47B7]"
                placeholder={translate("Enter Full Name")}
                required
                value={fullName}
                autoComplete="new-password"
                autoCorrect="off"
                spellCheck="false"
                onChange={(e) => setFullName(e.target.value)}
                onBlur={() => {
                  const names = fullName.trim().split(/\s+/);
                  setFormData((prevData) => ({
                    ...prevData,
                    first_name: names[0] || "",
                    last_name: names.slice(1).join(" ") || "",
                  }));
                }}
              />
            </div>
          </div>

          {/* Username */}
          <div className="flex flex-col relative">
            <label className="text-[var(--text-primary)] font-gilroy_md text-sm">
              <TextTranslate text="Username" /><span className="text-red-600 text-sm">*</span>
            </label>
            <div className="relative">
              {/* <div className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 rounded-lg flex items-center justify-center bg-gradient-bg dark:bg-[var(--border-colordark)] h-[34px] w-[34px]">
                <img
                  src="/assets/profile2.png"
                  alt="User"
                  className="w-4 h-4 img-theme"
                />
              </div> */}
              <input
                type="text"
                className="border border-[var(--border-colordark)] border-opacity-10 rounded-lg w-full h-[45px] my-1 px-3  placeholder:font-gilroy_regular placeholder:text-sm placeholder:text-[var(--text-primary)] placeholder:opacity-50 bg-[var(--modal-color)] focus:outline-none focus:ring-1 focus:ring-[#6C47B7]"
                placeholder={translate("Enter Username")}
                required
                value={formData.username}
                autoComplete="off"
                autoCorrect="off"
                spellCheck="false"
                onChange={(e) => {
                  const username = e.target.value;
                  setFormData({ ...formData, username });
                  checkUsernameAvailability(username);
                }}
              />
            </div>
            {usernameVerified && (
              <img
                src="/assets/Verified.png"
                className="absolute right-3 top-[25px] transform translate-y-1/2 w-5 h-5"
                alt="Verified"
              />
            )}
          </div>
          {usernameStatus && <p className="text-[10px] text-red-500 mt-[-8px]">{usernameStatus}</p>}

          {/* Email */}
          <div className="flex flex-col">
            <label className="text-[var(--text-primary)] font-gilroy_md text-sm">
              <TextTranslate text="Email" /><span className="text-red-600">*</span>
            </label>
            <div className="relative">
              {/* <div className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 rounded-lg flex items-center justify-center bg-gradient-bg dark:bg-[var(--border-colordark)] h-[34px] w-[34px]">
                <img src="/assets/sms.png" alt="User" className="w-4 h-4 img-theme" />
              </div> */}

              {/* Input Field */}
              <input
                type="text"
                className="border border-[var(--border-colordark)] border-opacity-10 rounded-lg w-full h-[45px] my-1 px-3 placeholder:font-gilroy_regular placeholder:text-sm placeholder:text-[var(--text-primary)] placeholder:opacity-50 bg-[var(--modal-color)] focus:outline-none focus:ring-1 focus:ring-[#6C47B7]"
                placeholder={translate("Enter your Email")}
                required
                value={
                  !user_profile_data?.email
                    ? formData.email
                    : user_profile_data?.email
                }
                autoComplete="new-email"
                autoCorrect="off"
                spellCheck="false"
                disabled={!!user_profile_data?.email}
                onChange={(e) => {
                  setFormData((prevData) => ({
                    ...prevData,
                    email: e.target.value,
                  }));
                }}
              />

              {user_profile_data?.email && (
                <img
                  src="/assets/Verified.png"
                  alt="Verified"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5"
                />
              )}
            </div>
          </div>

          {/* Mobile Number */}
          <div className="flex flex-col">
            <label className="text-[var(--text-primary)] font-gilroy_md text-sm">
              <TextTranslate text="Mobile Number" /><span className="text-red-600">*</span>
            </label>
            {/* Added bg-[var(--modal-color)] here */}
            <div className="relative border border-[var(--border-colordark)] border-opacity-10 h-[45px] my-1 rounded-lg flex items-center bg-[var(--modal-color)]">

              <div className="w-full">
                <PhoneInput
                  placeholder={translate("Enter phone number")}
                  country="in"
                  value={
                    !user_profile_data?.mobile
                      ? `${formData.country_code} ${formData.mobile}`
                      : `${user_profile_data.country_code} ${user_profile_data.mobile}`
                  }
                  onChange={(value, country: any) => {
                    setPhoneNumber(value);
                    setCountryName(country?.name);
                  }}
                  /* Updated styles to ensure transparency and proper alignment */
                  containerClass="!bg-transparent"
                  inputClass="!w-full !h-[45px] !bg-transparent !border-none !text-[var(--text-primary)] !font-gilroy_regular !text-sm !pl-[70px]"
                  buttonClass="!bg-transparent !border-none !pl-0.5"
                  dropdownClass="!bg-[var(--modal-color)] text-black"
                />
              </div>

              {user_profile_data?.mobile && (
                <img
                  src="/assets/Verified.png"
                  alt="Verified"
                  className="absolute right-3 w-5 h-5 z-10 "
                />
              )}
            </div>
          </div>

          {/* Birthdate */}
          <div className="flex flex-col">
            <label className="text-[var(--text-primary)] font-gilroy_md text-sm ">
              <TextTranslate text="Date of Birth" />
            </label>
            <div className="relative">
              {/* <div className="absolute left-2 top-1/2 z-10 transform -translate-y-1/2 p-2 rounded-lg flex items-center justify-center bg-gradient-bg dark:bg-[var(--border-colordark)] h-[34px] w-[34px]">
      <img
        src="/assets/calendar.png"
        alt="Calendar Icon"
        className="w-4 h-4 img-theme"
      />
    </div> */}

              <DatePicker
                selected={startDate}
                onChange={(date) => {
                  if (date) {
                    setStartDate(date);
                    const formattedDate = date.toLocaleDateString("en-CA");
                    setFormData((prev) => ({
                      ...prev,
                      dob: formattedDate,
                    }));
                  }
                }}
                maxDate={new Date()}
                dateFormat="dd/MM/yyyy"
                placeholderText={translate("Enter Date Of Birth")}
                // Added !bg-[var(--modal-color)] and !text-[var(--text-primary)]
                className="custom-datepicker-input border border-[var(--border-colordark)] border-opacity-10 rounded-lg w-full h-[45px] my-1 pl-14 !bg-[var(--modal-color)] !text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#6C47B7]"
                renderCustomHeader={({ date, changeYear, changeMonth }) => (
                  <div className="flex items-center justify-between px-4 py-2  rounded-t-md">
                    <div className="flex items-center justify-center space-x-2 w-full">
                      <select
                        value={date.getMonth()}
                        onChange={({ target: { value } }) => changeMonth(Number(value))}
                        className="bg-transparent text-black p-1 rounded cursor-pointer outline-none"
                      >
                        {Array.from({ length: 12 }, (_, i) => (
                          <option key={i} value={i} className="bg-[#1a1a1a] text-white">
                            {new Date(0, i).toLocaleString("default", { month: "long" })}
                          </option>
                        ))}
                      </select>

                      <select
                        value={date.getFullYear()}
                        onChange={({ target: { value } }) => changeYear(Number(value))}
                        className="bg-transparent text-black p-1 rounded cursor-pointer outline-none"
                      >
                        {Array.from({ length: 100 }, (_, i) => {
                          const year = new Date().getFullYear() - i;
                          return (
                            <option key={year} value={year} className="bg-[#1a1a1a] text-white">
                              {year}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  </div>
                )}
              />
            </div>
          </div>

          {/* Gender Selection */}
          <div className="pb-2">
            <label className="text-[var(--text-primary)] font-gilroy_md text-sm">
              <TextTranslate text="Gender" />
            </label>
            <div className="flex space-x-6 mt-1">
              {["Male", "Female"].map((option) => (
                <label
                  key={option}
                  className="flex items-center cursor-pointer space-x-2"
                >
                  <input
                    type="radio"
                    name="gender"
                    value={option}
                    checked={formData.gender === option}
                    className="custom-radio w-4 h-4"
                    onChange={(e) => {
                      setFormData((prevData) => ({
                        ...prevData,
                        gender: e.target.value,
                      }));
                    }}
                  />
                  <span className="text-[var(--text-secondary)] text-sm">{option}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* SignUp Button */}
        <div className="flex justify-center">
          <button
            className="py-3 mt-4 rounded-full text-white font-semibold font-sans hover:opacity-90 w-full bg-[#341F60] transition-all"
            onClick={handleSubmit}
            type="button"
          >
            {loading ? (
              <ClipLoader loading={loading} size={15} color="#FFFFFF" />
            ) : (
              <TextTranslate text="Next" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Signup;
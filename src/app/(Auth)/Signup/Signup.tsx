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

function Signup({ OnProfile }: { OnProfile: () => void }) {
  // const [startDate, setStartDate] = useState();
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);

  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [countryName, setCountryName] = useState();
  const { data, loading, postData } = useApiPost();
  const [usernameStatus, setUsernameStatus] = useState("");
  const [usernameVerified, setUsernameVerified] = useState(false);
  const token = Cookies.get("Snapta_auth_token");
  const user_profile = useGetUserProfileDetailsQuery({ token: token || "" });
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
      toast.error("Please enter all the required fields!");
      return;
    }

    try {
      const response = await postData("/user_profile", formData);
      toast.success(response?.message || "Profile updated successfully!");
      OnProfile();
    } catch (error: any) {
      toast.error(
        error?.data?.message ||
          "Email already registered. Please enter another email id"
      );
      console.error("Profile Update Error:", error);
    }
  };

  // ====================================================
  // if (selectedOption === "phone") {
  //   if (!phoneNumber) {
  //     toast.error("Please enter a valid phone number.");
  //     return;
  //   }

  // Extract country code and phone number correctly
  const countryCodeMatch = phoneNumber.match(/^(\d{0,15})$/);
  if (!countryCodeMatch) {
    toast.error("Invalid phone number format.");
    return;
  }

  console.log("Code 1234", countryCodeMatch);

  //   if (mobile.length < 10) {
  //     toast.error("Invalid Phone Number");
  //     console.log("Phone @@@@",countryCodeMatch[2])
  //     return;
  //   }

  //   payload = { mobile: countryCodeMatch[2], country_code: country_code, platform_type:"Website",country:countryName }; // Assuming default country code
  //   dispatch(setUserMobile({mobile,country_code}))
  //   apiEndpoint = "/send_otp";
  // }

  // ======================================================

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
    <div>
      {/* form data */}
      <form className="" onSubmit={handleSubmit}>
        <div className="space-y-3">
          {/* Fullname */}
          <div className="flex flex-col">
            <label className="text-[#000000] font-gilroy_md text-sm">
              <TextTranslate text="Full Name" />
              <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <div
                className="absolute left-2 top-1/2 transform -translate-y-1/2 p-3 rounded-lg flex items-center justify-center bg-gradient-bg"
                // style={{background:' linear-gradient(213deg, rgba(108, 71, 183, 0.1) -27.59%, rgba(52, 31, 96, 0.1) 105.15%)'}}
              >
                <img
                  src="/assets/profile2.png"
                  alt="User"
                  className="w-5 h-5"
                />
                {/* <CiUser className='w-5 h-5 text-custom' /> */}
              </div>

              {/* Input Field */}
              <input
                type="text"
                className="border border-custom border-opacity-10 rounded-lg w-full py-4 my-1 pl-16 placeholder:font-gilroy_regular placeholder:text-sm placeholder:text-[#000000] placeholder:opacity-50 bg-white focus:outline-none focus:ring-1 focus:ring-custom"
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

          {/* Name */}
          <div className="flex flex-col relative">
            <label className="text-[#000000] font-gilroy_md text-sm">
              <TextTranslate text="Username"/><span className="text-red-600 text-sm">*</span>
            </label>
            <div className="relative">
              <div
                className="absolute left-2 top-1/2 transform -translate-y-1/2 p-3 rounded-lg flex items-center justify-center bg-gradient-bg"
                // style={{background:' linear-gradient(213deg, rgba(108, 71, 183, 0.1) -27.59%, rgba(52, 31, 96, 0.1) 105.15%)'}}
              >
                <img
                  src="/assets/profile2.png"
                  alt="User"
                  className="w-5 h-5"
                />
                {/* <CiUser className='w-5 h-5 text-custom' /> */}
              </div>
              <input
                type="text"
                className="border border-custom border-opacity-10 rounded-lg w-full py-4 my-1 pl-16 placeholder:font-gilroy_regular placeholder:text-sm placeholder:text-[#000000] placeholder:opacity-50 bg-white focus:outline-none focus:ring-1 focus:ring-custom"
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
                className="absolute right-3 2xl:top-10 top-10 w-6 h-6"
                alt="Verified"
              />
            )}
          </div>
          <p className="text-sm text-red-500">{usernameStatus}</p>

          {/* Email */}
          <div className="flex flex-col">
            <label className="text-[#000000] font-gilroy_md text-sm">
              <TextTranslate text="Email"/><span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <div
                className="absolute left-2 top-1/2 transform -translate-y-1/2 p-3 rounded-lg flex items-center justify-center bg-gradient-bg"
                // style={{background:' linear-gradient(213deg, rgba(108, 71, 183, 0.1) -27.59%, rgba(52, 31, 96, 0.1) 105.15%)'}}
              >
                <img src="/assets/sms.png" alt="User" className="w-5 h-5" />
                {/* <AiOutlineMail className='w-5 h-5 text-custom' /> */}
              </div>

              {/* Input Field */}
              <input
                type="text"
                className="border border-custom border-opacity-10 rounded-lg w-full py-4 my-1 pl-16 placeholder:font-gilroy_regular placeholder:text-sm placeholder:text-[#000000] placeholder:opacity-50 bg-white focus:outline-none focus:ring-1 focus:ring-custom"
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
                // value={formData.email}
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
                  src="/assets/Verified.png" // Replace with your actual verified tick image
                  alt="Verified"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5"
                />
              )}
            </div>
          </div>

          {/* Mobile Number */}
          <div className="flex flex-col">
            <label className="text-[#000000] font-gilroy_md text-sm">
              <TextTranslate text="Mobile Number"/><span className="text-red-600">*</span>
            </label>
            <div className="relative border border-custom border-opacity-10 py-4 my-1 rounded-lg">
              {/* Call Icon */}
              <div
                className="absolute left-2 top-1/2 transform -translate-y-1/2 p-3 rounded-lg flex items-center justify-center bg-gradient-bg"
                // style={{
                //   background:
                //     "linear-gradient(213deg, rgba(108, 71, 183, 0.1) -27.59%, rgba(52, 31, 96, 0.1) 105.15%)",
                // }}
              >
                <img
                  src="/assets/call.png"
                  alt="Call Icon"
                  className="w-5 h-5"
                />
                {/* <PiPhoneLight className='w-5 h-5 text-custom' /> */}
              </div>

              {/* Input Field */}
              {/* <input
      type="text"
      className="border border-custom border-opacity-10 rounded-lg w-full py-4 my-1 pl-16 pr-10 placeholder:font-gilroy_regular placeholder:text-sm placeholder:text-[#000000] placeholder:opacity-50 bg-white focus:outline-none focus:ring-1 focus:ring-custom"
      placeholder="Enter Mobile Number"
      required
      value={!user_profile_data?.mobile ? formData.mobile : user_profile_data?.mobile}
      disabled={!!user_profile_data?.mobile} 
      autoComplete="new-mobile"
      autoCorrect="off"
      spellCheck="false"
      onChange={(e) => {
        setFormData((prevData) => ({
          ...prevData,
          mobile: e.target.value,
        }));
      }}
    /> */}
              <div className="pl-16">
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
                  inputProps={{
                    autoComplete: "new-mobile",
                    autoCorrect: "off",
                    spellCheck: "false",
                  }}
                />
              </div>

              {/* Verified Tick Icon (Shown if mobile number is available) */}
              {user_profile_data?.mobile && (
                <img
                  src="/assets/Verified.png" // Replace with your actual verified tick image
                  alt="Verified"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5"
                />
              )}
            </div>
          </div>

          {/* Birthdate */}
          <div className="flex flex-col">
            <label className="text-[#000000] font-gilroy_md text-sm ">
              <TextTranslate text="Date of Birth"/>
            </label>
            <div className="relative">
              {/* Calendar Icon */}
              <div
                className="absolute left-2 top-1/2 z-10 transform -translate-y-1/2 p-3 rounded-lg flex items-center justify-center bg-gradient-bg"
                // style={{ background: "linear-gradient(213deg, rgba(108, 71, 183, 0.1) -27.59%, rgba(52, 31, 96, 0.1) 105.15%)",}}
              >
                <img
                  src="/assets/calendar.png"
                  alt="Calendar Icon"
                  className="w-5 h-5"
                />
                {/* <PiCalendarDotsLight className='w-5 h-5 text-custom'/> */}
              </div>

              {/* Hidden Input Field for DatePicker */}

              <DatePicker
                selected={startDate}
                onChange={(date) => {
                  if (date) {
                    setStartDate(date);

                    // Format date correctly
                    const formattedDate = date.toLocaleDateString("en-CA"); // YYYY-MM-DD format
                    setFormData((prev) => ({
                      ...prev,
                      dob: formattedDate,
                    }));
                    console.log("Selected Date:", formattedDate);
                  }
                }}
                maxDate={new Date()}
                dateFormat="dd/MM/yyyy"
                placeholderText={translate("Enter Date Of Birth")}
                className="custom-datepicker-input border border-custom border-opacity-10 rounded-lg w-full py-3 my-1 bg-white focus:outline-none focus:ring-1 focus:ring-custom"
                // Show month and year picker in header
                renderCustomHeader={({ date, changeYear, changeMonth }) => (
                  <div className="flex items-center justify-between px-4 py-2  text-black rounded-t-md">
                    <div className="flex items-center space-x-2">
                      {/* Month Selector */}
                      <select
                        value={date.getMonth()}
                        onChange={({ target: { value } }) =>
                          changeMonth(Number(value))
                        }
                        className=" text-[#000000] p-1 rounded cursor-pointer"
                      >
                        {Array.from({ length: 12 }, (_, i) => (
                          <option key={i} value={i}>
                            {new Date(0, i).toLocaleString("default", {
                              month: "long",
                            })}
                          </option>
                        ))}
                      </select>

                      {/* Year Selector */}
                      <select
                        value={date.getFullYear()}
                        onChange={({ target: { value } }) =>
                          changeYear(Number(value))
                        }
                        className=" text-[#000000] p-1 rounded cursor-pointer"
                      >
                        {Array.from({ length: 100 }, (_, i) => {
                          const year = new Date().getFullYear() - i;
                          return (
                            <option key={year} value={year}>
                              {year}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {/* <button
            onClick={increaseMonth}
            disabled={nextMonthButtonDisabled}
            className="text-black text-lg"
          >
            {">"}
          </button> */}
                  </div>
                )}
              />
            </div>
          </div>

          {/* Gender Selection */}
          <div>
            <label className="text-[#000000] font-gilroy_md text-sm">
              <TextTranslate text="Gender"/>
            </label>
            <div className="flex space-x-6">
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
                    className="custom-radio"
                    onChange={(e) => {
                      setFormData((prevData) => ({
                        ...prevData,
                        gender: e.target.value,
                      }));
                    }}
                  />
                  <span className="text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </form>

      {/* SignUp Button */}
      <div className="flex justify-center">
        <button
          className="py-3 mt-5 rounded-md text-white font-semibold font-sans hover:opacity-90 w-[50%] bg-gradient-custom"
          // style={{ background: "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)" }}
          onClick={handleSubmit}
          type="button"
        >
          {loading ? (
            <ClipLoader loading={loading} size={15} color="#FFFFFF" />
          ) : (
            <>
            <TextTranslate text="Next"/>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default Signup;

"use client";
import React, { useRef, useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import DatePicker from "react-datepicker";
import useApiPost from "../hooks/postData";
import { useGetUserProfileDetailsQuery } from "../store/api/GetUserProfileDetails";
import Cookies from "js-cookie";
import TextTranslate from "../utils/TextTranslate";
import { useTranslateText } from "../hooks/useTranslate";

function Edit_Profile({ isOpen, onClose }) {
  if (!isOpen) return null;
  const fileInputRef = useRef(null); // Reference to the file input
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const { data, loading, error, postData } = useApiPost();
  // const [startDate,setStartDate] = useState()
  const [startDate, setStartDate] = useState<Date | null>(null);
  const translate = useTranslateText()

  const token = Cookies.get("Snapta_auth_token");
  const { data: existingData, refetch } = useGetUserProfileDetailsQuery({
    token: token || "",
  });
  const user_profile = existingData?.user_data;

  const [formData, setFormData] = useState({
    bio: "",
    username: "",
    first_name: "",
    last_name: "",
    dob: "",
    profile_pic: imageFile,
    gender: "",
  });
  // const [fullName, setFullName] = useState(`${formData.first_name} ${formData.last_name}`.trim());
  const [fullName, setFullName] = useState(
    `${formData.first_name} ${formData.last_name}`.trim()
  );
  useEffect(() => {
    setFullName(`${formData.first_name} ${formData.last_name}`.trim());
  }, [formData.first_name, formData.last_name]);

  console.log("Full name @@@@", fullName);

  // Function to trigger file input
  const handleImageClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  useEffect(() => {
    if (user_profile) {
      setFormData({
        bio: user_profile.bio || "",
        username: user_profile.username || "",
        first_name: user_profile.first_name || "",
        last_name: user_profile.last_name || "",
        dob: user_profile.dob || "",
        profile_pic: user_profile.profile_pic || null,
        gender: user_profile.gender || "",
      });

      if (user_profile.dob) {
        const parsedDate = new Date(user_profile.dob);
        if (!isNaN(parsedDate.getTime())) {
          setStartDate(parsedDate);
        }
      }
    }
  }, [user_profile]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);

      // Create image preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditProfile = async () => {
    console.log("Submitting FormData:", formData); // Debugging

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("bio", formData.bio);
      formDataToSend.append("username", formData.username);
      formDataToSend.append("first_name", formData.first_name);
      formDataToSend.append("last_name", formData.last_name);
      formDataToSend.append("dob", formData.dob || ""); // Ensure dob is not undefined
      formDataToSend.append("gender", formData.gender);

      if (imageFile instanceof File) {
        formDataToSend.append("profile_pic", imageFile);
      }

      const response = await postData("/user_profile", formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      console.log("Profile updated:", response);
    } catch (error) {
      console.error("Error updating profile:", error);
    }

    onClose();
    refetch();
  };

  console.log("DATA 111 111", user_profile?.dob);
  console.log("Date of Birth 111 ", formData);

  return (
    <div className="fixed inset-0 flex items-center  justify-center backdrop-blur-sm bg-black bg-opacity-50 overflow-y-auto z-50">
      <div className="relative bg-white py-6 rounded-xl shadow-lg w-[500px] text-center p-10">
        <button
          className="absolute text-sm top-2 right-2 text-[#1B191F] pt-5 sm:pt-0 rounded-full px-3 py-1"
          onClick={onClose}
        >
          ✕
        </button>

        {/* Title */}
        <div className="place-items-center mb-4">
          <p className=" font-semibold text-base text-center font-gilroy_semibold text-[#000000]">
            <TextTranslate text="Edit Profile"/>
          </p>
          <img src="/assets/AddPost_BottomVector.png" className="w-20" />
        </div>
        {/* Profile Select */}
        <button
          className="flex justify-center items-center w-full py-4"
          onClick={handleImageClick}
        >
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageChange}
            ref={fileInputRef}
          />
          <div className="shadow-[9.3px_10.46px_64.96px_0px_rgba(0,0,0,0.2)] px-1 py-1 rounded-full border border-[#000000] border-opacity-50 border-backdrop-blur">
            <div className="relative w-28 h-28 flex justify-center items-center">
              {/* User Image */}
              <img
                src={imagePreview || user_profile?.profile_pic}
                alt="User"
                className="absolute inset-0 rounded-full m-auto w-[110] h-[110]"
              />
              <img
                src="/assets/ProfileAdd.png"
                className="absolute bottom-0 right-0 cursor-pointer w-7 h-7"
              />
            </div>
          </div>
        </button>
        <h2 className="font-gilroy_semibold font-semibold text-[#000000] text-base">
          <TextTranslate text="Change Profile"/>
        </h2>

        {/* Fields to edit */}
        <form className="">
          <div className="space-y-3">
            {/* Full Name */}
            <div className="flex flex-col">
              <label className="text-[#000000] font-gilroy_md text-sm text-left">
                <TextTranslate text="Full Name"/>
              </label>
              <div className="relative">
                <div
                  className="absolute left-2 top-1/2 transform -translate-y-1/2 p-3 rounded-lg flex items-center justify-center"
                  style={{
                    background:
                      " linear-gradient(213deg, rgba(108, 71, 183, 0.1) -27.59%, rgba(52, 31, 96, 0.1) 105.15%)",
                  }}
                >
                  <img
                    src="/assets/profile2.png"
                    alt="User"
                    className="w-5 h-5"
                  />
                </div>
                <input
                  type="text"
                  className="border border-[#452B7A] border-opacity-10 rounded-lg w-full py-4 my-1 pl-16 placeholder:font-gilroy_regular placeholder:text-sm placeholder:text-[#000000] placeholder:opacity-50 bg-white focus:outline-none focus:ring-1 focus:ring-[#452B7A]"
                  placeholder={translate("Enter Full Name")}
                  required
                  value={fullName}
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

            {/* UserName */}
            <div className="flex flex-col ">
              <label className="text-[#000000] font-gilroy_md text-left text-sm">
                <TextTranslate text="User Name"/>
              </label>
              <div className="relative">
                <div
                  className="absolute left-2 top-1/2 transform -translate-y-1/2 p-3 rounded-lg flex items-center justify-center"
                  style={{
                    background:
                      " linear-gradient(213deg, rgba(108, 71, 183, 0.1) -27.59%, rgba(52, 31, 96, 0.1) 105.15%)",
                  }}
                >
                  <img
                    src="/assets/profile2.png"
                    alt="User"
                    className="w-5 h-5"
                  />
                </div>
                {/* Input Field */}
                <input
                  type="text"
                  className="border border-[#452B7A] border-opacity-10 rounded-lg w-full py-4 my-1 pl-16 placeholder:font-gilroy_regular placeholder:text-sm placeholder:text-[#000000] placeholder:opacity-50 bg-white focus:outline-none focus:ring-1 focus:ring-[#452B7A]"
                  placeholder={translate("Enter Username")}
                  readOnly
                  value={user_profile?.username}
                />
              </div>
            </div>

            {/* Bio */}
            <div className="flex flex-col">
              <label className="text-[#000000] font-gilroy_md text-left text-sm">
                <TextTranslate text="Bio"/>
              </label>
              <div className="relative">
                {/* Input Field */}
                <textarea
                  className="border border-[#452B7A] border-opacity-10 rounded-lg w-full py-4 my-1 pl-6 resize-none min-h-[90px] placeholder:font-gilroy_regular placeholder:text-sm placeholder:text-[#000000] placeholder:opacity-50 bg-white focus:outline-none focus:ring-1 focus:ring-[#452B7A]"
                  placeholder={translate("Bio")}
                  onChange={(e) =>
                    setFormData({ ...formData, bio: e.target.value })
                  }
                  value={formData.bio}
                />
              </div>
            </div>

            {/* Birthdate */}
            <div className="flex flex-col">
              <label className="text-[#000000] font-gilroy_md text-sm text-left">
                <TextTranslate text="Date Of Birth"/>
              </label>
              {/* Hidden Input Field for DatePicker */}
              <div className="relative">
                <div
                  className="absolute left-2 top-1/2 z-10 transform -translate-y-1/2 p-3 rounded-lg flex items-center justify-center"
                  style={{
                    background:
                      "linear-gradient(213deg, rgba(108, 71, 183, 0.1) -27.59%, rgba(52, 31, 96, 0.1) 105.15%)",
                  }}
                >
                  <img
                    src="/assets/calendar.png"
                    alt="Calendar Icon"
                    className="w-5 h-5"
                  />
                </div>
                <DatePicker
                  selected={startDate}
                  onChange={(date) => {
                    if (date) {
                      setStartDate(date);
                      // Convert to "YYYY-MM-DD" format before updating formData
                      const formattedDate = date.toISOString().split("T")[0];
                      setFormData((prev) => ({ ...prev, dob: formattedDate }));
                    }
                  }}
                  dateFormat="dd/MM/yyyy"
                  placeholderText={translate("Enter Date Of Birth")}
                  className="custom-datepicker-input border border-[#452B7A] placeholder:text-[#000000] border-opacity-10 rounded-lg w-full py-3 my-1 bg-white focus:outline-none focus:ring-1 focus:ring-[#452B7A]"
                />
              </div>
            </div>

            {/* Gender Selection */}
            <div className="flex flex-col">
              <label className="text-[#000000] font-gilroy_md text-base text-left">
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
                      value={option.toLowerCase()}
                      checked={formData.gender === option.toLowerCase()}
                      className="custom-radio"
                      onChange={(e) =>
                        setFormData({ ...formData, gender: e.target.value })
                      }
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
            className="py-3 mt-5 rounded-md text-white font-semibold font-sans hover:opacity-90 w-[50%]"
            style={{
              background:
                "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)",
            }}
            onClick={handleEditProfile}
            type="button"
          >
            {loading ? (
              <img
                src="/assets/Loader.gif"
                alt="Loading..."
                className="w-6 h-6 mx-auto"
              />
            ) : (
              <>
              <TextTranslate text="Add"/>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Edit_Profile;

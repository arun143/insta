"use client";
import React, { useRef, useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import DatePicker from "react-datepicker";
import useApiPost from "../hooks/postData";
import { useGetUserProfileDetailsQuery } from "../store/api/GetUserProfileDetails";
import Cookies from "js-cookie";
import TextTranslate from "../utils/TextTranslate";
import { useTranslateText } from "../hooks/useTranslate";
import { IoCloseOutline } from "react-icons/io5";

function Edit_Profile({ isOpen, onClose }) {
  if (!isOpen) return null;
  const fileInputRef = useRef(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const { data, loading, error, postData } = useApiPost();
  const [startDate, setStartDate] = useState<Date | null>(null);
  const translate = useTranslateText();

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
    profile_pic: null,
    gender: "",
  });

  const [fullName, setFullName] = useState("");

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
      setFullName(`${user_profile.first_name || ""} ${user_profile.last_name || ""}`.trim());

      if (user_profile.dob) {
        const parsedDate = new Date(user_profile.dob);
        if (!isNaN(parsedDate.getTime())) {
          setStartDate(parsedDate);
        }
      }
    }
  }, [user_profile]);

  const handleImageClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditProfile = async () => {
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("bio", formData.bio);
      formDataToSend.append("username", formData.username);
      formDataToSend.append("first_name", formData.first_name);
      formDataToSend.append("last_name", formData.last_name);
      formDataToSend.append("dob", formData.dob || "");
      formDataToSend.append("gender", formData.gender);

      if (imageFile instanceof File) {
        formDataToSend.append("profile_pic", imageFile);
      }
      
      const response = await postData("/user_profile", formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      console.log("Profile updated:", response);
      
      // Force global update
      window.dispatchEvent(new Event("profileUpdated"));
      
      refetch();
      onClose();
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/60 z-[100] ">
      <div className="relative bg-[var(--modal-color)] border border-[var(--border-color)] pt-6 pb-2 rounded-3xl shadow-2xl w-full max-w-[450px] md:max-w-[500px] animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto custom-scrollbar">
        
       

        {/* Header */}
        <div className="relative border-b border-[var(--border-color)] py-2 -mt-6 flex items-center justify-center">
                 <button 
                  onClick={onClose}
                   className="absolute left-4 text-[var(--text-primary)] hover:opacity-70 "
                 >
                   <IoCloseOutline size={32} strokeWidth={1} />
                 </button>
                 
                 <h2 className="text-[var(--text-primary)] font-medium text-[17px] mt-1">
                   Report
                 </h2>
               </div>

        {/* Profile Pic Selection */}
        <div className="flex flex-col items-center mb-6 mt-4">
          <div 
            className="relative cursor-pointer group"
            onClick={handleImageClick}
          >
            <div className="w-28 h-28 rounded-full border border-[#6C47B7]  overflow-hidden transition-transform active:scale-95">
              <img
                src={imagePreview || user_profile?.profile_pic || "/assets/default-user.png"}
                alt="Profile"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div className="absolute bottom-1 right-1 bg-[#6C47B7]  rounded-full border border-[var(--modal-color)] shadow-lg">
              <img src="/assets/ProfileAdd.png" className="w-4 h-4 invert" alt="add" />
            </div>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
              ref={fileInputRef}
            />
          </div>
          <button 
             onClick={handleImageClick}
             className="mt-2 text-[var(--text-primary)] font-gilroy_semibold text-sm hover:underline"
          >
            <TextTranslate text="Change Profile Photo"/>
          </button>
        </div>

        {/* Form Fields */}
        <form className="px-4 space-y-4">
          {/* Full Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[var(--text-primary)] font-gilroy_md text-sm ml-1">
              <TextTranslate text="Full Name"/>
            </label>
            <div className="relative">
              {/* <div className="absolute left-3 top-1/2 -translate-y-1/2 bg-[#6C47B7]/10 p-2 rounded-lg">
                <img src="/assets/profile2.png" className="w-4 h-4 img-theme" alt="user" />
              </div> */}
              <input
                type="text"
                className="w-full bg-transparent border border-[var(--border-color)] rounded-xl py-3.5 px-3 pr-4 text-[var(--text-primary)] font-gilroy_md text-sm focus:border-[#6C47B7] outline-none transition-all placeholder:text-[var(--text-secondary)]/50"
                placeholder={translate("Enter Full Name")}
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  const names = e.target.value.trim().split(/\s+/);
                  setFormData(prev => ({
                    ...prev,
                    first_name: names[0] || "",
                    last_name: names.slice(1).join(" ") || "",
                  }));
                }}
              />
            </div>
          </div>

        {/* User Name (Read Only) */}
<div className="flex flex-col gap-1.5">
  <label className="text-[var(--text-primary)] font-gilroy_md text-sm ml-1 ">
    <TextTranslate text="User Name"/>
  </label>
  <div className="relative">
    {/* <div className="absolute left-3 top-1/2 -translate-y-1/2 bg-[#6C47B7]/10 p-2 rounded-lg">
      <img src="/assets/profile2.png" className="w-4 h-4 img-theme" alt="user" />
    </div> */}
    <input
      type="text"
     className="w-full bg-transparent border border-[var(--border-color)] rounded-xl py-3.5 px-3 pr-4 text-[var(--text-primary)] font-gilroy_md text-sm focus:border-[#6C47B7] outline-none transition-all placeholder:text-[var(--text-secondary)]/50"
                 value={user_profile?.username}
      readOnly
    />
  </div>
</div>

          {/* Bio */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[var(--text-primary)] font-gilroy_md text-sm ml-1">
              <TextTranslate text="Bio"/>
            </label>
            <textarea
              className="w-full bg-transparent border border-[var(--border-color)] rounded-xl py-3 px-4 text-[var(--text-primary)] font-gilroy_md text-sm focus:border-[#6C47B7] outline-none transition-all resize-none h-24 placeholder:text-[var(--text-secondary)]/50"
              placeholder={translate("Write a short bio...")}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            />
          </div>

          {/* Birthdate */}
<div className="flex flex-col gap-1.5">
  <label className="text-[var(--text-primary)] font-gilroy_md text-sm ml-1">
    <TextTranslate text="Date Of Birth" />
  </label>

  <div className="relative edit-profile-datepicker">
    
    {/* Icon */}
    {/* <div className="absolute left-3 top-1/2 -translate-y-1/2 bg-[#6C47B7]/10 p-2 rounded-lg z-10 pointer-events-none">
      <img src="/assets/calendar.png" className="w-4 h-4 img-theme" alt="date" />
    </div> */}

    <DatePicker
      selected={startDate}
      onChange={(date) => {
        if (date) {
          setStartDate(date);
          const formattedDate = date.toISOString().split("T")[0];
          setFormData(prev => ({ ...prev, dob: formattedDate }));
        }
      }}
      dateFormat="dd/MM/yyyy"
      placeholderText={translate("Select Date")}
     className="w-full bg-transparent rounded-xl 
py-3.5 pl-12 pr-4 text-[var(--text-primary)] 
font-gilroy_md text-sm outline-none transition-all"
 calendarClassName="custom-datepicker"
      popperClassName="custom-datepicker-popper"
    />
  </div>
</div>

          {/* Gender */}
          <div className="flex flex-col gap-2">
            <label className="text-[var(--text-primary)] font-gilroy_md text-sm ml-1">
              <TextTranslate text="Gender"/>
            </label>
            <div className="flex gap-6 ml-1">
              {["Male", "Female"].map((option) => (
                <label key={option} className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="radio"
                    name="gender"
                    value={option.toLowerCase()}
                    checked={formData.gender === option.toLowerCase()}
                    className="w-4 h-4 accent-[#6C47B7] cursor-pointer"
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  />
                  <span className="text-[var(--text-secondary)] font-gilroy_md text-sm group-hover:text-[var(--text-primary)]">
                    {option}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Action Button */}
          <button
            className="w-full py-2.5  bg-[#341F60] hover:bg-[#6C47B7] text-white font-gilroy_bold rounded-xl text-base shadow-lg hover:shadow-[#6C47B7]/20 transition-all active:scale-[0.98] flex justify-center items-center disabled:opacity-50"
            onClick={handleEditProfile}
            type="button"
            disabled={loading}
          >
            {loading ? (
              <img src="/assets/Loader.gif" alt="..." className="w-6 h-6 invert" />
            ) : (
              <TextTranslate text="Save Changes"/>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Edit_Profile;
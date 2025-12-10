"use client";
import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Logo from "../../../../public/assets/logo.png";
import snapta from "../../../../public/assets/snapta.png";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { updateProfileImage } from "@/app/store/Slice/UserProfileImage";
import { useAppDispatch } from "../../hooks/hooks";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import useApiPost from "@/app/hooks/postData";
import { AllAvtar } from "../../types/Avatar_Image";
import { ClipLoader } from "react-spinners";
import RoundedShimmer from "@/app/components/RoundedShimmer";
import TextTranslate from "@/app/utils/TextTranslate";

function Profile() {
  const [selectedAvatar, setSelectedAvatar] = useState("");
  const token = Cookies.get("Snapta_auth_token");
  const [uploadedImage, setUploadedImage] = useState("");
  // const [data,setData] = useState([]);
  const [data, setData] = useState<AllAvtar[]>([]);

  const { loading, postData } = useApiPost();
  // const fileInputRef = useRef(null); // Reference to the file input
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    profile_pic: "",
    avtar_id: "",
  });

  // Function to handle avatar selection
  const handleAvatarClick = (
    avatarSrc: string,
    avatarId: React.SetStateAction<string>
  ) => {
    setSelectedAvatar(avatarId);
    setUploadedImage(""); // Reset uploaded image when selecting an avatar
    dispatch(updateProfileImage(avatarSrc)); // Update Redux state
  };

  // Function to trigger file input
  const handleImageClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Function to remove uploaded image
  const handleRemoveImage = () => {
    setUploadedImage("");
    // setProfileImage(data.length > 0 ? data[0].image : "/assets/Image1.png"); // Reset to first avatar
    setSelectedAvatar(data.length > 0 ? data[0].id : ""); // Reset to first avatar ID
    Cookies.remove("selectedProfile"); // Remove the uploaded file name from cookies
    setImagePreview(null);
  };

  // const dispatch = useDispatch();
  const profileImage = useSelector(
    (state: RootState) => state.profile.profileImage
  );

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

      // Reset avatar selection when an image is uploaded
      setSelectedAvatar("");
    }
  };

  // Fetch avatar images from API
  const [IsLoading, setIsLoading] = useState(false);
  useEffect(() => {
    const fetchAvatars = async () => {
      setIsLoading(true);
      try {
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/get_avtar_image`
        );

        if (response?.data?.all_avtar) {
          setData(response.data.all_avtar);
          if (response.data.all_avtar.length > 0) {
            // setProfileImage(response.data.all_avtar[0].image);
            setSelectedAvatar(response.data.all_avtar[0].id);
          }
        } else {
          toast.error("Failed to fetch avatars.");
        }
      } catch (error) {
        console.error("Error fetching avatars:", error);
        toast.error("Error fetching avatars.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchAvatars();
  }, []);
  const [isLoading, setLoading] = useState(false);
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    setLoading(true);
    e.preventDefault();

    const formDataToSend = new FormData();

    if (imageFile instanceof File) {
      formDataToSend.append("profile_pic", imageFile); // If user uploaded an image
    } else if (selectedAvatar) {
      formDataToSend.append("avtar_id", selectedAvatar); // If user selected an avatar
    } else {
      toast.error("Please select an avatar or upload an image.");
      return;
    }

    try {
      let response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/user_profile`,
        {
          method: "POST",
          body: formDataToSend,
          headers: {
            Authorization: `Bearer ${token}`, // ✅ Passing token in the header
          },
        }
      );
      const responseData = await response.json();
      router.push("/Home");
    } catch (error) {
      console.error("Upload Error:", error);
    } finally {
      setLoading(false);
    }
  };
  console.log("Profile Image", imageFile);

  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    scrollRef.current?.scrollBy({ left: -100, behavior: "smooth" });
  };

  const scrollRight = () => {
    scrollRef.current?.scrollBy({ left: 100, behavior: "smooth" });
  };

  return (
    <div className="">
      {/* Logo & Title */}
      <div className="pt-10 place-items-end">
        <div className="flex gap-3">
          <Image src={Logo} alt="logo" width={55} height={40} />
          <Image
            src={snapta}
            alt="snapta"
            className="h-auto py-2"
            width={120}
            height={40}
          />
        </div>
      </div>
      {/* Select Image div */}
      <div className="flex justify-center xl:items-center sm:px-4 2xl:px-5 2xl:font-sm xl:py-5">
        <div className="flex flex-col justify-center opacity-100 place-content-center relative bg-white px-8 py-6 m-4 shadow-[9.3px_10.46px_64.96px_0px_rgba(0,0,0,0.2)] w-full max-w-lg rounded-2xl h-fit">
          {/* Top Left Gradient */}
          <Image
            src="/assets/LeftUpperCircle.png"
            alt="gradient"
            width={200}
            height={200}
            className="absolute left-[-80px] top-10 -z-10"
          />

          {/* Top Right Ellipse */}
          <Image
            src="/assets/TopRight.png"
            alt="gradient"
            width={200}
            height={200}
            className="absolute 2xl:right-[-150px] 2xl:top-[-10px] top-[-60px] right-[-100px] -z-20"
          />

          {/* Select Avatar div */}
          <div>
            <h2 className="text-center font-poppins text-base font-bold">
              {" "}
              <TextTranslate text="Pick your Avatar or select a photo"/>
              
            </h2>

            {/* Profile Circle */}
            <div className="flex justify-center items-center w-full py-4">
              <div className="shadow-[9.3px_10.46px_64.96px_0px_rgba(0,0,0,0.2)] px-1 py-1 rounded-full">
                <div className="relative w-24 h-24 flex justify-center items-center">
                  {/* Border */}
                  <img
                    src="/assets/Border.png"
                    alt="Dotted border"
                    className="absolute inset-0 w-full h-full"
                  />

                  {/* User Image */}
                  {IsLoading ? (
                    <>
                      <div className="w-20 h-20 rounded-full">
                        <RoundedShimmer />
                      </div>
                    </>
                  ) : (
                    <>
                      <img
                        src={
                          (imagePreview ||
                            data.find((a) => a.id === selectedAvatar)?.image ||
                            profileImage) as string | undefined
                        }
                        alt="User"
                        className="absolute inset-0 rounded-full m-auto h-20 w-20"
                      />
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Choose Avatar */}
            <div className="border border-[#EFEFEF] rounded-lg px-4 py-2">
              <h2 className="text-left font-semibold font-poppins text-base">
                <TextTranslate text="Choose Avatar"/>
                
              </h2>

              <div className="relative py-4">
                {/* Left Arrow */}
                <button
                  className="absolute -left-8 top-1/2 -translate-y-1/2 z-10 bg-white shadow-md p-2 rounded-full"
                  onClick={scrollLeft}
                >
                  <img
                    src="/assets/arrow-left.png"
                    className="w-4 h-4"
                    alt="Left"
                  />
                </button>

                {/* Avatar Scroll Area */}
                <div
                  ref={scrollRef}
                  className="flex gap-4 overflow-x-auto no-scrollbar px-8"
                >
                  {data.map((avatar) => (
                    <div
                      key={avatar.id}
                      onClick={() => handleAvatarClick(avatar.image, avatar.id)}
                      className={`relative cursor-pointer flex-shrink-0 flex justify-center items-center ${
                        selectedAvatar === avatar.id
                          ? "border-2 border-[#6C47B7] rounded-full p-1"
                          : ""
                      }`}
                    >
                      {selectedAvatar === avatar.id && (
                        <img
                          src="/assets/RightClick.png"
                          className="absolute -bottom-[-2px] -right-[-2px] w-5 h-5"
                        />
                      )}
                      {IsLoading ? (
                        <>
                          <div className="w-20 h-20 rounded-full">
                            <RoundedShimmer />
                          </div>
                        </>
                      ) : (
                        <>
                          <img
                            src={avatar.image}
                            alt="Avatar"
                            className="w-20 h-20 rounded-full"
                          />
                        </>
                      )}
                    </div>
                  ))}
                </div>

                {/* Right Arrow */}
                <button
                  className="absolute -right-8 top-1/2 -translate-y-1/2 z-10 bg-white shadow-md p-2 rounded-full"
                  onClick={scrollRight}
                >
                  <img
                    src="/assets/arrow-right.png"
                    className="w-4 h-4"
                    alt="Right"
                  />
                </button>
              </div>
            </div>

            {/* Divider */}
            <div className="flex items-center justify-center py-4 w-full">
              <div className="flex-grow border-t border-[#6C47B7]"></div>
              <h1 className="mx-4 text-lg font-poppins text-[#000000] font-base">
                <TextTranslate text="OR"/>
                
              </h1>
              <div className="flex-grow border-t border-[#6C47B7]"></div>
            </div>

            {/* Choose photo image */}
            <div className="border border-gray-200 rounded-lg px-4 py-2">
              <h2 className="text-left font-semibold"><TextTranslate text="Choose From"/></h2>

              {imagePreview ? (
                <div className="relative">
                  <div className="flex justify-center items-center w-full py-2">
                    <div className="shadow-md px-1 py-1 rounded-full">
                      <div className="relative w-24 h-24 flex justify-center items-center">
                        <img
                          src="/assets/Border.png"
                          alt="Border"
                          className="absolute inset-0 w-full h-full"
                        />
                        <img
                          src="/assets/cross.png"
                          className="absolute bottom-16 right-0 cursor-pointer"
                          onClick={handleRemoveImage}
                        />
                        <img
                          src={imagePreview}
                          alt="Uploaded"
                          className="inset-0 rounded-full m-auto h-20 w-20"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="items-center w-full place-items-center h-full pb-4">
                  <div
                    className="flex justify-center"
                    onClick={handleImageClick}
                  >
                    <img
                      src="/assets/photo.png"
                      alt="Upload photo"
                      className="h-[80px]"
                    />
                  </div>
                  <label className="block cursor-pointer text-gray-600 pt-3 text-lg">
                    <TextTranslate text="Add Image"/>
                    
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageChange}
                      ref={fileInputRef}
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Submit button */}
            <div className="flex justify-center">
              <button
                className="py-3 mt-6 rounded-md text-white font-semibold font-sans hover:opacity-90 w-[50%]"
                style={{
                  background:
                    "linear-gradient(213deg, #6C47B7 -27.59%, #341F60 105.15%)",
                }}
                onClick={handleSubmit}
              >
                {isLoading ? (
                  <>
                    <ClipLoader color="#FFFFFF" size={15} loading={isLoading} />
                  </>
                ) : (
                  <><TextTranslate text="Submit"/> </>
                )}
              </button>
            </div>
          </div>

          {/* Bottom Left Ellipse */}
          <Image
            src="/assets/BottomLeft.png"
            alt="gradient"
            width={200}
            height={200}
            className="absolute left-[-100px] bottom-[-80px] -z-20 "
          />
        </div>
      </div>

      {/* Bottom Image */}
      <Image
        src="/assets/Group.png"
        alt="gradient"
        width={500}
        height={500}
        className="fixed right-0 bottom-0 sm:w-[150px] xl:w-[100px] 2xl:w-[100px] sm:block hidden opacity-30"
      />
    </div>
  );
}
export default Profile;

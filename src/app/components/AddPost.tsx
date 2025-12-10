"use client";
import React, { useState, useRef, useEffect } from "react";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import { useGetAllUsersQuery } from "../store/api/AllUsersList";
import TagPeople from "./TagPeople";
import { useGetAllPostReelsQuery } from "../store/api/GetAllPostReel";
import { IoMdPhotos } from "react-icons/io";
import { hideModal, showModal } from "../store/Slice/modalSlice";
import { useAppDispatch } from "../hooks/hooks";
import { useGetMyAllFollowingQuery } from "../store/api/GetMyFollowing";
import { ClipLoader } from "react-spinners";
import { useGetHashtagListQuery } from "../store/api/GetHashtagList";
import TaggedPeopleList from "./TaggedPeopleList";
import { useAppSelector } from "../hooks/hooks";
import TextTranslate from "../utils/TextTranslate";
import { useTranslateText } from "../hooks/useTranslate";

interface FormDataType {
  text: string;
  location: string;
  post_type: string;
  post_image: File[];
  post_video: File[];
  post_video_thumbnail: File[];
  tag_users: string;
}


function Modal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null; // Don't render if modal is closed
  const token = Cookies.get("Snapta_auth_token");
  const [tagPeopleOpen, setIsTagPeopleOpen] = useState(false); //to handle tag people dialog open
  const [taggedPeopleOpen, setIsTaggedPeopleOpen] = useState(false); //to handle open tagged list
  // const [selectedUsers, setSelectedUsers] = useState([]);
  const [imagePreview, setImagePreview] = useState<string[]>([]);

  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [uploadedVideos, setUploadedVideos] = useState<File[]>([]);
  const [videoThumbnails, setVideoThumbnails] = useState<(string | File)[]>([]);
  const { data: postData1, refetch } = useGetAllPostReelsQuery({
    token: token || "",
  });
  const translate = useTranslateText();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const locationInputRef = useRef(null);

  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [formData, setFormData] = useState<FormDataType>({
    text: "",
    location: "",
    post_type: "",
    post_image: [],
    post_video: [],
    post_video_thumbnail: [],
    tag_users: "",
  });

  //   To get all users list
  const response = useGetAllUsersQuery({
    token: token || "",
  });

  // To close modal
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  function close() {
    dispatch(hideModal("AddPostModal"));
    localStorage.removeItem("selectedUsers");
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;

    if (files && files.length > 0) {
      const fileArray: File[] = Array.from(files);
      let hasImage = false;
      let hasVideo = false;

      const imageFiles: File[] = [];
      const videoFiles: File[] = [];
      const generatedThumbnails: File[] = [];

      for (const file of fileArray) {
        if (file.type.startsWith("image")) {
          imageFiles.push(file);
          hasImage = true;
        } else if (file.type.startsWith("video")) {
          videoFiles.push(file);
          hasVideo = true;
          try {
            const thumbnailFile = await generateThumbnail(file);
            generatedThumbnails.push(thumbnailFile);
          } catch (error) {
            console.error("Thumbnail generation error:", error);
          }
        }
      }

      setUploadedImages((prev) => [...prev, ...imageFiles]);
      setUploadedVideos((prev) => [...prev, ...videoFiles]);
      setVideoThumbnails((prev) => [...prev, ...generatedThumbnails]);

      setFormData((prev) => ({
        ...prev,
        post_image: [...prev.post_image, ...imageFiles],
        post_video: [...prev.post_video, ...videoFiles],
        post_type: hasVideo && !hasImage ? "reel" : "image",
        post_video_thumbnail: [
          ...prev.post_video_thumbnail,
          ...generatedThumbnails,
        ],
      }));
    }
  };

  const generateThumbnail = (videoFile: File) => {
    return new Promise<File>((resolve, reject) => {
      const video = document.createElement("video");
      video.src = URL.createObjectURL(videoFile);
      video.crossOrigin = "anonymous";
      video.muted = true;
      video.play();

      video.onloadeddata = () => {
        video.currentTime = 2; // Capture frame at 2 seconds
      };

      video.onseeked = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 200; // Adjust thumbnail size
        canvas.height = 200;
        const ctx = canvas.getContext("2d");

        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          canvas.toBlob((blob) => {
            if (blob) {
              const thumbnailFile = new File(
                [blob],
                `thumbnail_${videoFile.name}.jpg`,
                { type: "image/jpeg" }
              );
              const thumbnailUrl = URL.createObjectURL(thumbnailFile);
              console.log("thumbnail", thumbnailUrl);
              resolve(thumbnailFile);
            } else {
              reject(new Error("Failed to generate thumbnail"));
            }
          }, "image/jpeg");
        } else {
          reject(new Error("Canvas rendering context not supported"));
        }
      };
    });
  };

  useEffect(() => {
    // Load Google Maps API
    const loadGoogleMapsScript = () => {
      const script = document.createElement("script");
      script.src =
        "https://maps.googleapis.com/maps/api/js?key=AIzaSyAMZ4GbRFYSevy7tMaiH5s0JmMBBXc0qBA&libraries=places";
      script.async = true;
      script.defer = true;
      script.onload = () => initializeAutocomplete();
      document.head.appendChild(script);
    };

    const initializeAutocomplete = () => {
      if (locationInputRef.current) {
        const autocomplete = new window.google.maps.places.Autocomplete(
          locationInputRef.current,
          { types: ["geocode"] }
        );

        autocomplete.addListener("place_changed", () => {
          const place = autocomplete.getPlace();
          if (place.geometry) {
            const { lat, lng } = place.geometry.location;
            const selected = {
              name: place.formatted_address,
              lat: lat(),
              lng: lng(),
            };
            handleLocationSelect(selected); // ✅ Use the correct value here
          }
        });
      }

      // Initialize the map
      const googleMap = new window.google.maps.Map(mapRef.current, {
        center: { lat: 0, lng: 0 },
        zoom: 2,
      });
      setMap(googleMap);
    };

    loadGoogleMapsScript();
  }, []);

  const handleLocationSelect = (selectedLocation: any) => {
    setSelectedLocation(selectedLocation); // Update local state
    setFormData((prev) => ({
      ...prev,
      location: selectedLocation.name,
    }));
  };

  // Map selected user IDs to actual user data
  const { data: MyFollowingData } = useGetMyAllFollowingQuery({
    token: token || "",
  });
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const selectedUserIds = selectedUsers.join(",");

  useEffect(() => {
    const handleStorageChange = () => {
      const storedUsers = JSON.parse(
        localStorage.getItem("selectedUsers") || "[]"
      );
      setSelectedUsers(storedUsers);
    };

    handleStorageChange(); // Load initially

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const selectedUserDetails =
    MyFollowingData?.follower?.filter((user) =>
      selectedUsers.includes(user.to_user)
    ) || [];

  const displayTagPeople =
    selectedUserDetails.length === 1
      ? selectedUserDetails[0]?.first_name
      : `${selectedUserDetails.length} people`;

  const Selected = JSON.parse(localStorage.getItem("selectedUsers") || "[]");
  const totalDigits = Selected.join("").length;

  console.log("Form Data: @#12", totalDigits);
  console.log("Image Preview", imagePreview);
  console.log("IDS", selectedUserIds);
  console.log("LLLLLLLLLLLLLL", formData.text);

  console.log("iMAGES", uploadedImages);
  console.log("videos", uploadedVideos);
  console.log("Post type", formData);

  function open() {
    dispatch(showModal("TaggedPeopleList"));
  }

  const isTaggedPeopleModalVisible = useAppSelector(
    (state) => state.modals.TaggedPeopleList
  );

  console.log("Tagged people @#14", isTaggedPeopleModalVisible);

  const { data: HashtagWords } = useGetHashtagListQuery({ token: token || "" });
  const HashtagWordList = HashtagWords?.hashtags;

  const [showList, setShowList] = useState(false);
  const [filteredList, setFilteredList] = useState<string[]>([]);

  const [text, setText] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [hashtagStart, setHashtagStart] = useState<number | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const caretPos = e.target.selectionStart;
    setText(value);

    const lastHashIndex = value.lastIndexOf("#", caretPos - 1);
    const afterHash = value.slice(lastHashIndex + 1, caretPos);

    if (
      lastHashIndex !== -1 &&
      /^[\w]{0,20}$/.test(afterHash) && // Accepts alphanumerics
      (lastHashIndex === 0 || /\s/.test(value[lastHashIndex - 1]))
    ) {
      const filtered =
        HashtagWordList?.filter((tag) =>
          tag.toLowerCase().startsWith(afterHash.toLowerCase())
        ) || [];
      setFilteredList(filtered);
      setShowList(true);
      setHashtagStart(lastHashIndex);
      setActiveIndex(0);
    } else {
      setShowList(false);
      setHashtagStart(null);
    }
  };

  const addHashtag = (tag: string) => {
    if (hashtagStart === null || textareaRef.current === null) return;

    const before = text.slice(0, hashtagStart);
    const after = text.slice(textareaRef.current.selectionStart);
    const updatedText = `${before}#${tag} ${after}`;
    setText(updatedText);
    setShowList(false);

    // Move caret to after inserted tag
    requestAnimationFrame(() => {
      const newCaretPos = before.length + tag.length + 2;
      textareaRef.current!.focus();
      textareaRef.current!.setSelectionRange(newCaretPos, newCaretPos);
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!showList) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filteredList.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev === 0 ? filteredList.length - 1 : prev - 1
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      addHashtag(filteredList[activeIndex]);
    } else if (e.key === "Escape") {
      setShowList(false);
    }
  };

  // const [postSuccess,onPostSuccess] = useState(true);
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formDataToSend = new FormData();
    formDataToSend.append("text", text);
    formDataToSend.append("location", formData.location);
    formDataToSend.append("post_type", formData.post_type);
    formDataToSend.append("tag_users", selectedUserIds);

    uploadedImages.forEach((file) =>
      formDataToSend.append("post_image[]", file)
    );
    uploadedVideos.forEach((file) =>
      formDataToSend.append("post_video[]", file)
    );
    videoThumbnails.forEach((file) =>
      formDataToSend.append("post_video_thumbnail[]", file)
    );

    try {
      setLoading(true);
      let response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/add_post`,
        {
          method: "POST",
          body: formDataToSend,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const responseData = await response.json();
      onClose();
      refetch();
      toast.success(responseData?.message);
    } catch (error) {
      console.error("Upload Error:", error);
    } finally {
      onClose();
      refetch();
      setLoading(false);
      localStorage.removeItem("selectedUsers");
    }
  };

  console.log("FormData #$@ 12", formData);

  return (
    <>
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-[49%] backdrop-blur-sm z-50">
        <div className="bg-white sm:p-6 p-2 rounded-2xl shadow-xl sm:w-[450px] w-[350px] relative">
          <button
            onClick={close}
            className="absolute top-2 right-2 text-[#000000] rounded-full p-2 hover:text-gray-800 transition"
          >
            ✕
          </button>
          <div className="place-items-center mb-4">
            <p className=" font-medium text-sm text-center font-gilroy_semibold text-[#000000]">
              <TextTranslate text="Add Post/ Reel"/>
              
            </p>
            <img
              src="/assets/AddPost_BottomVector.png"
              className="w-20 flex items-center justify-center"
            />
          </div>

          <form>
            {/* Write a caption */}
            <div className="relative w-full mt-4">
              <textarea
                ref={textareaRef}
                value={text}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                rows={5}
                className="w-full border border-gray-300 rounded-md p-2 bg-white focus:outline-none focus:ring-1 focus:ring-[#452B7A] text-sm font-gilroy_regular"
                placeholder={translate("Write a caption")}
              />

              {showList && filteredList?.length > 0 && (
                <ul className="absolute z-10 bg-white border border-gray-300 rounded-md mt-1 max-h-80 overflow-auto w-full">
                  {filteredList.map((tag, index) => (
                    <li
                      key={tag}
                      onClick={() => addHashtag(tag)}
                      className={`px-4 py-2 cursor-pointer ${
                        index === activeIndex
                          ? "bg-gray-200"
                          : "hover:bg-gray-100"
                      }`}
                    >
                      #{tag}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Location */}
            <div className="flex flex-col mt-4">
              <label className="text-[#000000] font-gilroy_md text-sm">
                <TextTranslate text="Location"/>
              </label>

              <div className="flex items-center sm:gap-2 gap-1 relative">
                <div className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 rounded-lg flex items-center justify-center">
                  <img
                    src="/assets/tag_location.png"
                    alt="User"
                    className="w-5 h-5"
                  />
                </div>
                <input
                  type="text"
                  placeholder={translate("Search Location")}
                  ref={locationInputRef}
                  // onChange={handleLocationSelect}
                  className="border border-[#452B7A] border-opacity-10 rounded-lg w-full py-2 my-1 pl-12 placeholder:font-gilroy_regular placeholder:text-sm placeholder:text-[#000000] placeholder:opacity-50 bg-white focus:outline-none focus:ring-1 focus:ring-[#452B7A]"
                />
              </div>
            </div>

            {/* Tag People Section */}
            <div className="flex flex-col mt-4">
              <label className="text-[#000000] font-gilroy_md text-sm">
                <TextTranslate text="Tag People"/>
              </label>
              <div className="relative flex items-center">
                {/* User Icon */}
                <div className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 rounded-lg flex items-center justify-center">
                  <img
                    src="/assets/tag_profile.png"
                    alt="user"
                    className="w-5 h-5"
                  />
                </div>

                {/* Input Field (Click to Open TagPeople Modal) */}
                <input
                  type="text"
                  className="border border-[#452B7A] border-opacity-10 rounded-lg placeholder:font-gilroy_regular placeholder:text-sm placeholder:text-[#000000] placeholder:opacity-50 w-full py-2 my-1 pl-12 pr-20 bg-white focus:outline-none focus:ring-1 focus:ring-[#452B7A] cursor-pointer"
                  placeholder={translate("Tag people")}
                  onClick={() => setIsTagPeopleOpen(true)}
                />
                {/* Display Tagged People Count (Clickable) */}
                {selectedUsers.length > 0 && (
                  <div
                    className="absolute right-3 text-sm text-[#452B7A] font-gilroy_semibold cursor-pointer"
                    onClick={open}
                  >
                    {/* {totalDigits > 0 ? (<>{totalDigits} people</>) : (<></>)} */}
                    {displayTagPeople}
                  </div>
                )}
              </div>
            </div>

            {/* Upload Image */}
            <div
              className="border rounded-lg cursor-pointer mt-4 relative w-full h-60 overflow-hidden"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="flex flex-col items-center justify-center h-full py-6 cursor-pointer bg-gradient-bg">
                <img
                  src="/assets/gallery1.png"
                  alt="Upload photo"
                  className="w-10 h-10 mb-2"
                />
                <div className="text-sm font-gilroy_md text-icon cursor-pointer">
                  <TextTranslate text="Browse to Upload Post/Reel"/>
                  <br></br>
                  <span className="text-gray-400 font-gilroy_md text-xs px-1 flex justify-center">
                    (jpg,png,jpeg,mp4 format)
                  </span>
                  <input
                    type="file"
                    accept="video/*, image/*"
                    className="hidden"
                    onChange={handleFileChange}
                    ref={fileInputRef}
                    multiple
                  />
                </div>
              </div>
            </div>
            {/* Additional Uploaded Images Below (Including First Image) */}
            {uploadedImages.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-4">
                {uploadedImages.map((file, index) => (
                  <div key={index} className="relative w-16 h-16">
                    <img
                      src={URL.createObjectURL(file)}
                      alt="Uploaded"
                      className="w-24 h-16 object-contain rounded-md"
                    />
                    <button
                      onClick={() => {
                        setUploadedImages((prev) =>
                          prev.filter((_, i) => i !== index)
                        );
                      }}
                      className="absolute -top-1 -right-2 flex items-center justify-center rounded-full border-2 border-[#452B7A] bg-white w-6 h-6 shadow-md"
                    >
                      <img src="/assets/cross1.png" className="w-6 h-6" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Display Uploaded Videos */}
            {uploadedVideos.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {uploadedVideos.map((file, index) => (
                  <div key={index} className="relative w-24 h-28">
                    <video
                      src={URL.createObjectURL(file)}
                      loop
                      className="w-24 h-28 rounded-lg"
                      autoPlay
                    />
                    <button
                      onClick={() => {
                        setUploadedVideos((prev) =>
                          prev.filter((_, i) => i !== index)
                        );
                        setVideoThumbnails((prev) =>
                          prev.filter((_, i) => i !== index)
                        );
                      }}
                      className="absolute -top-1 -right-2 flex items-center justify-center rounded-full border-2 border-[#452B7A] bg-white w-6 h-6 shadow-md"
                    >
                      <img src="/assets/cross1.png" className="w-6 h-6" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* display that uploaded files here image or video */}
          </form>
          <div className="flex justify-center">
            <button
              className="py-3 mt-4 rounded-2xl bg-gradient-custom text-[#FFFFFF] text-sm font-gilroy_md hover:opacity-90 w-[50%]"
              type="submit"
              onClick={handleSubmit}
            >
              {loading ? (
                <>
                  <ClipLoader
                    loading={loading}
                    size={10}
                    data-testid="loader"
                    aria-label="Loading Spinner"
                    color="#FFFFFF"
                  />
                </>
              ) : (
                <><TextTranslate text="Submit"/></>
              )}
            </button>
          </div>
        </div>
        <TagPeople
          isOpen={tagPeopleOpen}
          onClose={() => setIsTagPeopleOpen(false)}
        />
      </div>
    </>
  );
}

export default Modal;

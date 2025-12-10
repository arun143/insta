"use client";
import React, { useState, useRef, useEffect } from "react";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import { useGetAllStoryQuery } from "@/app/store/api/GetStoryByUser";
import { motion } from "framer-motion";
import { IoMdPhotos } from "react-icons/io";
import Image from "next/image";
import BottomStroke from "../../../../public/assets/BottomStroke.png";
import { generateCanvasStory } from "@/app/components/generateCanvasStory";
import { generateThumbnailFromVideo } from "@/app/components/GenerateThumbnail";
import { ClipLoader } from "react-spinners";
import { useAppDispatch, useAppSelector } from "@/app/hooks/hooks";
import { hideModal } from "@/app/store/Slice/modalSlice";
import TextEditor from "./TextEditor";
import TextTranslate from "@/app/utils/TextTranslate";

function AddStory() {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    text: "",
    type: "",
    url: null,
  });
  const token = Cookies.get("Snapta_auth_token");
  const { refetch } = useGetAllStoryQuery({ token: token || "" });

  const fontStyles = [
    { name: "Default", fontFamily: "Arial, sans-serif" },
    { name: "Cursive", fontFamily: "cursive" },
    { name: "Monospace", fontFamily: "'Courier New', monospace" },
    { name: "Serif", fontFamily: "serif" },
    { name: "Fancy", fontFamily: "'Great Vibes', cursive" }, // Example Google Font
  ];
  const colors = [
    "#000000",
    "#FFFFFF",
    "#FF5733",
    "#452B7A",
    "#5733FF",
    "#FFC300",
    "#E91E63",
    "#607D8B",
  ];

  // const [storyText, setStoryText] = useState("");
  const [selectedFont, setSelectedFont] = useState("Arial, sans-serif");
  const [selectedColor, setSelectedColor] = useState("#FFFFFF");

  const fileInputRef = useRef(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [storyMedia, setStoryMedia] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  const [storyText, setStoryText] = useState("");
  const [showFontDropdown, setShowFontDropdown] = useState(false);

  const [position, setPosition] = useState({ x: 225, y: 375 });
  const [dragging, setDragging] = useState(false);

  const dispatch = useAppDispatch();
  const onClose = () => {
    dispatch(hideModal("AddStory"));
  };

  const isAddStoryModalVisible = useAppSelector(
    (state) => state.modals.AddStory
  );
  if (!isAddStoryModalVisible) return null;

  // const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   if (e.target.files && e.target.files[0]) {
  //     const file = e.target.files[0];
  //     const fileType = file.type.startsWith("video") ? "video" : "image";
  //     setFormData((prev) => ({ ...prev, url: file, type: fileType }));

  //     const mediaUrl = URL.createObjectURL(file);
  //     setMediaPreview(mediaUrl);
  //     setStoryMedia(true);
  //   }
  // };

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/jpg",
        "video/mp4",
      ];

      if (!allowedTypes.includes(file.type)) {
        alert("Only JPG, PNG,JPEG images and MP4 videos are allowed.");
        e.target.value = ""; // Clear the selected file
        return;
      }

      const fileType = file.type.startsWith("video") ? "video" : "image";
      setFormData((prev) => ({ ...prev, url: file, type: fileType }));

      const mediaUrl = URL.createObjectURL(file);
      setMediaPreview(mediaUrl);
      setStoryMedia(true);
    }
  };

  console.log("Media Url @#12", mediaPreview);
  const uploadStory = async (formDataToSend: FormData) => {
    try {
      setIsLoading(true);
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/add_story`, {
        method: "POST",
        body: formDataToSend,
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Story Uploaded Successfully!");
      setStoryMedia(false);
      refetch();
      onClose();
    } catch (error) {
      console.error("Error adding story:", error);
      toast.error("Failed to upload story.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddStory = async () => {
    try {
      if (!formData.url) {
        toast.error("Please select a media first.");
        return;
      }

      const formDataToSend = new FormData();

      // Generate preview (thumbnail) with blur and text
      let thumbnailFile;

      if (formData.type === "video") {
        thumbnailFile = await generateThumbnailFromVideo(formData.url);
      } else {
        thumbnailFile = await generateCanvasStory({
          src: mediaPreview || "",
          type: formData.type,
          text: storyText,
          font: selectedFont,
          color: selectedColor,
          position,
        });
      }

      // If video, send video as "url" and thumbnail as "video_thumbnail"
      if (formData.type === "video") {
        formDataToSend.append("url", formData.url); // original video file
        formDataToSend.append("video_thumbnail", thumbnailFile); // preview
      } else {
        formDataToSend.append("url", thumbnailFile); // final image story
      }

      formDataToSend.append("text", storyText);
      formDataToSend.append("type", formData.type);

      await uploadStory(formDataToSend);
    } catch (err) {
      console.error("Failed to handle add story:", err);
      toast.error("Something went wrong while preparing your story.");
    }
  };

  const handleMouseDown = () => setDragging(true);
  const handleMouseMove = (e) => {
    if (!dragging) return;
    setPosition((prev) => ({
      x: prev.x + e.movementX,
      y: prev.y + e.movementY,
    }));
  };
  const handleMouseUp = () => setDragging(false);

  useEffect(() => {
    if (dragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    } else {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [dragging]);

  console.log("Form Data @#123", formData);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#000000] bg-opacity-[49%] backdrop-blur-sm z-50">
      <div className="bg-white sm:p-6 p-2 rounded-2xl shadow-xl sm:w-[450px] w-[350px] relative">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-[#000000] rounded-full p-2 hover:text-gray-800 transition"
        >
          ✕
        </button>
        <div className="items-center place-items-center justify-center">
          <p className="font-medium text-base text-center font-gilroy_semibold text-[#000000]">
            <TextTranslate text="Add Story"/>
            
          </p>
          <Image src="/assets/AddPost_BottomVector.png" width={80} height={2} alt="stroke" />
          {/* Media Preview Section */}
          {storyMedia ? (
            <motion.div
              key="add-story"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="relative sm:h-[750px] h-[300px] w-[450px] rounded-xl overflow-hidden shadow-xl flex items-center justify-center "
            >
              <div className="absolute inset-0 bg-black bg-opacity-40"></div>

              {/* Aa (Add Text) Button */}
              {formData.type === "image" && (
                <TextEditor
                  storyText={storyText}
                  setStoryText={setStoryText}
                  selectedFont={selectedFont}
                  setSelectedFont={setSelectedFont}
                  selectedColor={selectedColor}
                  setSelectedColor={setSelectedColor}
                />
              )}

              {/* Media Preview */}
              {formData.type === "video" ? (
                <video autoPlay className="h-full w-full object-contain">
                  <source src={mediaPreview} type={formData.url?.type} />
                  Your browser does not support the video tag.
                </video>
              ) : (
                <img
                  src={mediaPreview}
                  alt="Story Preview"
                  className="h-full w-full object-contain relative"
                />
              )}

              {/* Text Input Overlay */}
              {showTextInput && (
                <div
                  className="absolute cursor-move flex flex-col items-center"
                  style={{ top: `${position.y}px`, left: `${position.x}px` }}
                  onMouseDown={handleMouseDown}
                >
                  {/* Show color and font options when there's text */}

                  {/* Text Input */}
                  <textarea
                    value={storyText}
                    onChange={(e) => setStoryText(e.target.value)}
                    placeholder="Add text..."
                    className="text-lg bg-black bg-opacity-50 p-2 rounded resize-none focus:outline-none"
                    autoFocus
                    style={{ fontFamily: selectedFont, color: selectedColor }}
                  />
                </div>
              )}
            </motion.div>
          ) : (
            <div
              className="border rounded-lg cursor-pointer mt-4 relative w-full sm:h-[750px] h-[300px] overflow-hidden"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="flex flex-col items-center justify-center h-full py-6 cursor-pointer bg-story-gradient">
                <img
                  src="/assets/gallery1.png"
                  alt="Upload photo"
                  className="w-10 h-10 mb-2"
                />
                <div className="text-sm font-gilroy_md text-custom cursor-pointer">
                  <TextTranslate text="Browse to Upload Image"/>
                  
                  <br></br>
                  <span className="text-gray-400 font-gilroy_md text-xs px-1">
                    (jpg,png,jpeg,mp4 format)
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.mp4"
                    className="hidden"
                    onChange={handleMediaChange}
                    ref={fileInputRef}
                    multiple
                  />
                </div>
              </div>
            </div>
          )}

          {/* Add Story Button */}
          {storyMedia && (
            <button
              type="button"
              className=" mt-4 rounded-2xl  text-white text-sm font-gilroy_md hover:opacity-90 bg-gradient-custom py-3 w-[200]"
              onClick={handleAddStory}
            >
              {isLoading ? (
                <>
                  <ClipLoader
                    loading={isLoading}
                    size={10}
                    data-testid="loader"
                    aria-label="Loading Spinner"
                    color="#FFFFFF"
                  />
                </>
              ) : (
                <><TextTranslate text="Add Your Story"/></>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default AddStory;

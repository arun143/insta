import React, { useEffect, useState } from "react";
import { RxCross2, RxRadiobutton, RxReader } from "react-icons/rx";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import Cookies from "js-cookie";
import { useGetAllLanguageQuery } from "../store/api/useFetchLanguageList";
import { FaRegCircle, FaRegCircleDot } from "react-icons/fa6";
import { hideModal } from "../store/Slice/modalSlice";
import { ClipLoader } from "react-spinners";
import axios from "axios";
import { useFetchDefaultLanguageMutation } from "../store/api/useFetchDefaultLanguageTextList";
import { updateLanguageTextList } from "../store/Slice/LanguageTextListSlice";
import TextTranslate from "../utils/TextTranslate";

const SelectLanguageModal: React.FC = () => {
  const dispatch = useAppDispatch();
  const [IsLoading,setIsLoading] = useState(false);
  const token = Cookies.get("Snapta_auth_token");
  let { data: languageListRes, isLoading } = useGetAllLanguageQuery({
    token: token || "",
  });
  const [status_id, setStatus_id] = useState(1);

  const handleCloseModal = () => {
    dispatch(hideModal("Language"));
  };
  useEffect(() => {
    let tempStatus_id = Cookies.get("status_id");
    if (tempStatus_id) {
      setStatus_id(Number(tempStatus_id));
    } else {
      setStatus_id(1);
    }
  }, []);

  // Inside your component
  const [fetchLanguageText] = useFetchDefaultLanguageMutation();

  const handleSave = async () => {
    setIsLoading(true)
    try {
      Cookies.set("status_id", status_id.toString());

      // Call the API
      const res = await fetchLanguageText({ status_id: status_id.toString() });
      
      // Dispatch to slice
      if ("data" in res) {
        dispatch(updateLanguageTextList(res.data));
      }

      // Close modal
      dispatch(hideModal("Language"));
    } catch (err) {
      console.error("Error fetching language text:", err);
    } finally {
      setIsLoading(false)
    }
  };

  return (
    <div className="relative z-50">
      <div className="fixed inset-0 bg-black/35 backdrop-blur-sm">
        <div className="flex items-center justify-center min-h-full p-4">
          <div className="relative max-h-[80vh] w-full max-w-sm overflow-hidden rounded-xl bg-white transition-transform duration-300 ease-out">
            <h2
              style={{
                backgroundSize: "100%",
              }}
              className="w-full space-y-5 bg-[url('/Home/add_member_bg.png')] bg-no-repeat px-4 xl:space-y-7"
            >
              <div className="flex justify-between px-3 py-5">
                <span className="font-semibold text-lg"><TextTranslate text="Language"/></span>
                <RxCross2
                  onClick={handleCloseModal}
                  className="text-2xl cursor-pointer"
                />
              </div>
            </h2>

            <div className="relative pb-5 mx-4 mt-2 h-fit">
              <div className="my-4 overflow-auto border divide-y rounded-lg max-h-96 divide-borderColor border-borderColor">
                {isLoading ? (
                  <>
                    <div className="flex justify-center place-items-center py-5">
                      <ClipLoader color="#452B7A" size={15} />
                    </div>
                  </>
                ) : (
                  <>
                    {languageListRes?.languages.map((e) => {
                      return (
                        <div
                          onClick={() => {
                            setStatus_id(e.status_id);
                          }}
                          className="flex items-center px-4 cursor-pointer"
                        >
                          {e.status_id == status_id ? (
                            <div className="w-3">
                              <FaRegCircleDot className="text-lg text-custom" />
                            </div>
                          ) : (
                            <div className="w-3">
                              <FaRegCircle className="text-lg text-custom" />
                            </div>
                          )}
                          <div className="px-5 py-3">{e.language}</div>
                        </div>
                      );
                    })}
                  </>
                )}
              </div>
              <div className="flex">
                <button
                  onClick={handleSave}
                  className={`relative mx-auto h-9 w-44 rounded-lg bg-button-gradient px-4 py-2 text-base font-medium outline-none lg:px-9`}
                >
                  <span className="text-white">
                     {IsLoading ? (<>
                      <ClipLoader color="#FFFFFF" size={15}/>
                     </>) : (<><TextTranslate text="Save"/></>)}
                    </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SelectLanguageModal;

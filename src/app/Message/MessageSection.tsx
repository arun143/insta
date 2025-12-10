"use client";
import { useEffect, useState } from "react";
import { useAppSelector, useAppDispatch } from "../hooks/hooks";
import AllUserChatList from "./AllUserChatList";
import SendMessage from "./SendMessage";
import Message from "./MessageList";
import MessageHeader from "./MessageHeader";
import { clearSelectedUser } from "../store/Slice/chatSlice";

function MessageSection() {
  const selectedUser = useAppSelector((state) => state.chat.selectedUser);
  const hideOptionNames = useAppSelector(
    (state) => state.hideOption.hideOptionNames
  );
  const dispatch = useAppDispatch();

  const [isMobile, setIsMobile] = useState(false);
  const [chatOpenedOnMobile, setChatOpenedOnMobile] = useState(false);

  // Detect screen size
  useEffect(() => {
    // Detect screen size
    const handleResize = () => {
      const mobile = window.innerWidth < 640;
      setIsMobile(mobile);
      if (!mobile) setChatOpenedOnMobile(true); // allow chat on desktop
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // 👇 Clear selected user if mobile screen on first load
  useEffect(() => {
    const mobile = window.innerWidth < 640;
    if (mobile) {
      dispatch(clearSelectedUser());
      setChatOpenedOnMobile(false);
    }
  }, []);

  // When user selects someone (on mobile), open chat
  useEffect(() => {
    if (isMobile && selectedUser) {
      setChatOpenedOnMobile(true);
    }
  }, [selectedUser, isMobile]);

  const handleBack = () => {
    dispatch(clearSelectedUser());
    setChatOpenedOnMobile(false);
  };

  console.log("Selected User @#12", selectedUser);

  return (
    <div
      className={`2xl:justify-center sm:grid md:pl-[72px] xl:pl-0 ${
        hideOptionNames
          ? "2xl:grid-cols-[30%,70%] md:grid-cols-[35%,55%]"
          : "2xl:grid-cols-[25%,60%] md:grid-cols-[35%,65%]"
      }`}
    >
      {/* User list: show if not mobile OR on mobile and chat not opened */}
      {(!isMobile || !chatOpenedOnMobile) && (
        <div
          className="border-r h-screen bg-white"
          style={{ boxShadow: "-3px 0px 5.3px 0px #00000017" }}
        >
          <AllUserChatList isMobile={isMobile} />
        </div>
      )}

      {/* Chat view: show if not mobile OR chat is opened manually */}
      {(!isMobile || chatOpenedOnMobile) && selectedUser && (
        <div className="flex flex-col h-screen border-r border-[#E5E7EB] bg-white w-full relative">
          <MessageHeader handleBack={handleBack} />

          {/* Scrollable message list */}
          <Message />

          {/* Fixed SendMessage at the bottom */}
          <div className="sticky bottom-0 bg-white z-10">
            <SendMessage />
          </div>
        </div>
      )}
    </div>
  );
}

export default MessageSection;

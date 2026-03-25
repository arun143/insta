"use client";
import { useEffect, useState } from "react";
import { useAppSelector, useAppDispatch } from "../hooks/hooks";
import AllUserChatList from "./AllUserChatList";
import SendMessage from "./SendMessage";
import MessageList from "./MessageList"; // Imported as MessageList to avoid name conflict
import MessageHeader from "./MessageHeader";
import { clearSelectedUser } from "../store/Slice/chatSlice";
import ChatPopup from "./ChatPopup";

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
    const handleResize = () => {
      const mobile = window.innerWidth < 640;
      setIsMobile(mobile);
      if (!mobile) setChatOpenedOnMobile(true); 
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Clear selected user if mobile screen on first load
  useEffect(() => {
    const mobile = window.innerWidth < 640;
    if (mobile) {
      dispatch(clearSelectedUser());
      setChatOpenedOnMobile(false);
    }
  }, [dispatch]);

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

  return (
    <div
   className={`h-screen w-full sm:grid ${
  hideOptionNames
    ? "grid-cols-[30%_70%] md:grid-cols-[40%_60%] lg:grid-cols-[25%_75%] xl:grid-cols-[30%_70%]"
    : "grid-cols-[25%_75%] md:grid-cols-[38%_62%] lg:grid-cols-[25%_75%] xl:grid-cols-[22%_78%]"
}`}
    >
      {/* User list: show if not mobile OR on mobile and chat not opened */}
      {(!isMobile || !chatOpenedOnMobile) && (
        <div
          className=" h-screen  w-full overflow-hidden"
          
        >
          <AllUserChatList isMobile={isMobile} />
        </div>
      )}

      {/* Chat view: show if not mobile OR chat is opened manually */}
      {(!isMobile || chatOpenedOnMobile) && selectedUser && (
        <div className="flex flex-col h-screen bg-[var(--bg-primary)] w-full relative min-h-0">
          <MessageHeader handleBack={handleBack} />

          {/* Scrollable message list - added flex-1 to push footer down */}
          <div className="flex-1 min-h-0 overflow-y-auto theme-scrollbar">
            <MessageList />
          </div>

          {/* Fixed SendMessage at the bottom */}
          <div className="sticky bottom-0 bg-[var(--bg-secondary)] z-10 w-full">
            <SendMessage />
          </div>
        </div>
      )}

      {/* Placeholder for when no user is selected on Desktop */}
      {!selectedUser && !isMobile && (
        <div className="h-screen bg-[var(--bg-secondary)] flex items-center justify-center text-[var(--text-secondary)]">
           Select a chat to start messaging
        </div>
      )}
       <ChatPopup />
    </div>
  );
}

export default MessageSection;
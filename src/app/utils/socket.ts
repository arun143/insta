// @ts-nocheck
import Cookies from "js-cookie";
import { io } from "socket.io-client";

let socket: any = null;

export const initiateSocketConnection = () => {
  if (!socket) {
    const token = Cookies.get("Snapta_auth_token");

    if (!token) {
      console.error("❌ Token not found!");
      return;
    }

    socket = io(`${process.env.NEXT_PUBLIC_SOCKET_URL}`, {
      path: "/socket",
      transports: ["websocket"],
      auth: {
        token: token,
      },
    });

    socket.on("connect", () => {
      console.log("✅ Connected to socket:", socket.id);
      Cookies.set("socketId", socket.id);
    });

    socket.on("connect_error", (err) => {
      console.error("❌ Socket connection error:", err.message);
    });
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const socketInstance = () => {
  if (!socket) {
    const token = Cookies.get("Snapta_auth_token");
    socket = io(`${process.env.NEXT_PUBLIC_SOCKET_URL}`, {
      path: "/socket", // Ensure this matches the backend path
      transports: ["websocket"],
      auth: {
        token: token,
      },
    });

    socket.on("connect", () => {
      console.log("✅ Connected to socket:", socket.id);
      Cookies.set("socketId", socket.id);
    });

    socket.on("connect_error", (err) => {
      console.error("❌ Socket connection error:", err.message);
    });
  }
  return socket;
};

export const getSocket = () => socket;

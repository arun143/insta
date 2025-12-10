



"use client"; // Ensure client-side rendering
 
import "./globals.css";
import dynamic from "next/dynamic";
import { useInitializeLanguage } from "./hooks/useInitializeLanguage";
import { Toaster } from "react-hot-toast";
 
// Dynamically import components to prevent SSR
const StoreProvider = dynamic(() => import("./store/StoreProvider"), {
  ssr: false,
});
 
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
 
  return (
    <html lang="en">
      <head>{/* Additional meta tags or styles */}</head>
      <body className="bg-white">
        <StoreProvider>
          {children}
        </StoreProvider>
        <Toaster
            toastOptions={{ duration: 3000 }}
            position="top-center"
            reverseOrder={false}
          />
      </body>
    </html>
  );
}
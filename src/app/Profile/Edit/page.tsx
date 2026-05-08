"use client";
import React from "react";
import Edit_Profile from "../Edit_Profile"; // Adjust path if necessary
import { useRouter } from "next/navigation";

function Page() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* We pass a function to onClose that takes the user back to the profile */}
      <Edit_Profile 
        onClose={() => router.back()} 
      />
    </div>
  );
}

export default Page;
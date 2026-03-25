"use client";
import React, { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';

function Logout() {
  const [isVisible, setIsVisible] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const handleClose = () => setIsVisible(false);

    window.addEventListener("closeLogoutModal", handleClose);

    return () => {
      window.removeEventListener("closeLogoutModal", handleClose);
    };
  }, []);

  const handleLogout = () => {
    Cookies.remove("Snapta_auth_token");
    Cookies.remove("USERID");
    Cookies.remove("user_id");

    // Close modal before redirect
    window.dispatchEvent(new Event("closeLogoutModal"));

    router.push('/SignIn');
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center backdrop-blur-sm bg-black/50">
      <div className="bg-[var(--modal-color)] py-4 rounded-2xl shadow-xl sm:w-96 w-[85%] text-center border border-[var(--border-color)]">
        
        <p className="text-lg text-[var(--text-primary)] font-semibold">
          Logout
        </p>

        <p className="text-[var(--text-secondary)] mt-4 px-6">
          Are you sure you want to Logout your Account?
        </p>

        <div className="flex gap-4 px-6 mt-6">
          <button 
                                   className="flex-1 py-2.5 border rounded-xl border-[var(--border-color)] hover:opacity-80 dark:border-[color-mix(in_srgb,var(--border-color),white_05%)]"
                      onClick={() => {
              window.dispatchEvent(new Event("closeLogoutModal"));
            }}
          >
            Cancel
          </button>

          <button 
              className="flex-1 py-2.5 text-white rounded-xl bg-gradient-custom hover:opacity-90"
                   onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default Logout;
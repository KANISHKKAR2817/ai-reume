import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function GoogleSignIn({
  role = "candidate",
  onSuccess,
  onError,
  disabled = false,
}) {
  const { loginWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleSuccess = async (response) => {
    if (!response.credential) {
      onError?.("Google did not return an authentication credential.");
      return;
    }

    setLoading(true);

    try {
      await loginWithGoogle({
        credential: response.credential,
        role,
      });

      onSuccess?.();
    } catch (error) {
      onError?.(error.message || "Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-3 text-sm text-slate-300">
          <Loader2 className="w-4 h-4 animate-spin text-[#38C9E8]" />
          Verifying Google account...
        </div>
      ) : (
        <div
          className={`w-full flex justify-center ${
            disabled ? "pointer-events-none opacity-50" : ""
          }`}
        >
          <GoogleLogin
            onSuccess={handleSuccess}
            onError={() => {
              onError?.("Google authentication was unsuccessful.");
            }}
            theme="filled_black"
            size="large"
            shape="rectangular"
            text="continue_with"
            width="360"
          />
        </div>
      )}
    </div>
  );
}

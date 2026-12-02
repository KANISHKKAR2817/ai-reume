
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

const AuthContext = createContext();

const API_BASE = ""; // Vite proxy -> http://localhost:5001

// Share GitHub exchange requests across React StrictMode executions
const githubExchangeRequests = new Map();

async function exchangeGitHubCode(code) {
  if (githubExchangeRequests.has(code)) {
    return githubExchangeRequests.get(code);
  }

  const request = (async () => {
    const response = await fetch(
      `${API_BASE}/api/auth/github/exchange`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code }),
      }
    );

    const text = await response.text();
    let data = {};

    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      console.error("Invalid JSON response:", text);
      throw new Error("Backend returned an invalid response.");
    }

    if (!response.ok) {
      throw new Error(
        data.error ||
          data.message ||
          "GitHub authentication failed."
      );
    }

    if (!data.token || !data.user) {
      throw new Error(
        "Invalid authentication response from backend."
      );
    }

    return data;
  })();

  githubExchangeRequests.set(code, request);

  try {
    return await request;
  } finally {
    // Keep the completed promise briefly so StrictMode's
    // second effect can reuse the same result.
    setTimeout(() => {
      githubExchangeRequests.delete(code);
    }, 5000);
  }
}

export function AuthProvider({ children }) {
  // Security hardened: Never store JWT access tokens or sensitive user objects in localStorage
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  const [isLoading, setIsLoading] = useState(true);

  // Clear authentication state & purge any legacy localStorage credentials
  const clearAuth = useCallback(() => {
    setToken(null);
    setUser(null);

    try {
      localStorage.removeItem("talentorbit_token");
      localStorage.removeItem("talentorbit_user");
      localStorage.removeItem("resumeiq_token");
      localStorage.removeItem("resumeiq_user");
    } catch {
      // Ignore storage access errors
    }
  }, []);

  // Logout (revokes HttpOnly refresh token server-side)
  const logout = useCallback(() => {
    clearAuth();

    fetch(`${API_BASE}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
    }).catch((error) => {
      console.error("Logout request failed:", error);
    });
  }, [clearAuth]);

  // Save authentication data in memory only; cookies persist session safely via HttpOnly flags
  const saveAuth = useCallback((newToken, newUser) => {
    if (!newToken || !newUser) {
      throw new Error("Invalid authentication data.");
    }

    try {
      localStorage.removeItem("talentorbit_token");
      localStorage.removeItem("talentorbit_user");
      localStorage.removeItem("resumeiq_token");
      localStorage.removeItem("resumeiq_user");
    } catch {
      // Ignore
    }

    setToken(newToken);
    setUser(newUser);
    setIsLoading(false);
  }, []);

  // Validate session and handle OAuth callbacks
  useEffect(() => {
    let isMounted = true;

    async function loadUser() {
      const currentUrl = new URL(window.location.href);

      // ------------------------------------
      // GITHUB OAUTH CALLBACK
      // ------------------------------------

      if (currentUrl.pathname === "/auth/github/callback") {
        const githubCode = currentUrl.searchParams.get("code");
        const githubError = currentUrl.searchParams.get("error");

        if (githubError) {
          window.history.replaceState({}, "", "/");

          if (isMounted) {
            clearAuth();
            setIsLoading(false);
            alert("GitHub authentication was cancelled or denied.");
          }

          return;
        }

        if (!githubCode) {
          window.history.replaceState({}, "", "/");

          if (isMounted) {
            setIsLoading(false);
            alert("GitHub authorization code is missing. Please try again.");
          }

          return;
        }

        try {
          const data = await exchangeGitHubCode(githubCode);

          if (isMounted) {
            saveAuth(data.token, data.user);

            // Remove temporary OAuth code from browser URL
            window.history.replaceState({}, "", "/");
          }
        } catch (error) {
          console.error("GitHub callback error:", error);

          if (isMounted) {
            window.history.replaceState({}, "", "/");
            clearAuth();

            alert(
              error.message ||
                "GitHub authentication failed. Please try again."
            );
          }
        } finally {
          if (isMounted) {
            setIsLoading(false);
          }
        }

        return;
      }

      // ------------------------------------
      // NORMAL SESSION RESTORATION VIA HTTP-ONLY REFRESH COOKIE
      // ------------------------------------

      try {
        const refreshRes = await fetch(`${API_BASE}/api/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });

        if (refreshRes.ok) {
          const data = await refreshRes.json();
          if (data.token && data.user && isMounted) {
            setToken(data.token);
            setUser(data.user);
            return;
          }
        }

        if (isMounted) {
          clearAuth();
        }
      } catch (error) {
        console.error("Failed to restore user session:", error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadUser();

    return () => {
      isMounted = false;
    };
  }, [clearAuth, saveAuth]);

  // ------------------------------------
  // EMAIL AND PASSWORD LOGIN
  // ------------------------------------

  const login = async ({ email, password }) => {
    const cleanEmail = (email || "").trim().toLowerCase();

    const response = await fetch(
      `${API_BASE}/api/auth/login`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: cleanEmail,
          password,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error ||
          "Failed to sign in. Please verify your credentials."
      );
    }

    saveAuth(data.token, data.user);
    return data;
  };

  // ------------------------------------
  // USER REGISTRATION
  // ------------------------------------

  const register = async (formData) => {
    const response = await fetch(
      `${API_BASE}/api/auth/register`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error ||
          "Registration failed. Please check form details."
      );
    }

    saveAuth(data.token, data.user);
    return data;
  };

  // ------------------------------------
  // GOOGLE AUTHENTICATION
  // ------------------------------------

  const loginWithGoogle = async ({
    credential,
    role,
  }) => {
    const response = await fetch(
      `${API_BASE}/api/auth/google`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          credential,
          role,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Google authentication failed."
      );
    }

    saveAuth(data.token, data.user);
    return data;
  };

  // ------------------------------------
  // CONNECT GMAIL TO ACTIVE ACCOUNT
  // ------------------------------------

  const connectGmail = async ({ credential }) => {
    const response = await fetch(`${API_BASE}/api/auth/connect-gmail`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ credential }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Failed to connect Gmail.");
    }

    if (data.user) {
      setUser((prev) => ({ ...prev, ...data.user }));
    }
    return data;
  };

  // ------------------------------------
  // GITHUB AUTHENTICATION
  // ------------------------------------

  const loginWithGitHub = (role = "candidate") => {
    const cleanRole = role === "hirer" ? "hirer" : "candidate";
    // Navigate to backend GitHub OAuth endpoint which redirects to GitHub
    window.location.href = `${API_BASE}/api/auth/github?role=${encodeURIComponent(cleanRole)}`;
  };

  // ------------------------------------
  // FORGOT PASSWORD
  // ------------------------------------

  const forgotPassword = async (email) => {
    const cleanEmail = (email || "").trim().toLowerCase();

    const response = await fetch(
      `${API_BASE}/api/auth/forgot-password`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: cleanEmail,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error ||
          "Unable to process password reset request."
      );
    }

    return data;
  };

  // ------------------------------------
  // RESET PASSWORD
  // ------------------------------------

  const resetPassword = async ({
    token,
    newPassword,
    confirmPassword,
  }) => {
    const response = await fetch(
      `${API_BASE}/api/auth/reset-password`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          newPassword,
          confirmPassword,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Failed to reset password."
      );
    }

    return data;
  };

  // ------------------------------------
  // UPDATE USER PROFILE
  // ------------------------------------

  const updateProfile = (updatedUser) => {
    if (!updatedUser) return;
    setUser((prev) => ({ ...(prev || {}), ...updatedUser }));
  };

  // ------------------------------------
  // AUTH CONTEXT PROVIDER
  // ------------------------------------

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        role: user?.role || null,

        login,
        register,
        loginWithGoogle,
        connectGmail,
        loginWithGitHub,
        forgotPassword,
        resetPassword,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ------------------------------------
// CUSTOM AUTH HOOK
// ------------------------------------

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within an AuthProvider"
    );
  }

  return context;
}

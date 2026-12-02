import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import axiosInstance from "../api/axios";

interface User {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  is_seller: boolean;
  is_seller_verified: boolean;
  is_email_verified?: boolean;
  favorites: string[];
}

interface AuthTokens {
  access: string;
  refresh: string;
}

interface LoginResponse {
  refresh: string;
  access: string;
  user: {
    email: string;
    username: string;
    is_seller: boolean;
    is_seller_verified?: boolean;
    first_name?: string;
    last_name?: string;
    id?: string;
    is_email_verified?: boolean;
  };
}

interface UserContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  getAccessToken: () => string | null;
  login: (
    email: string,
    password: string,
  ) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  register: (
    firstName: string,
    lastName: string,
    username: string,
    email: string,
    phoneNumber: string,
    profileImage: File | null,
    password: string,
  ) => Promise<{ success: boolean; message: string }>;
  refreshAccessToken: () => Promise<boolean>;
  updateUser: (updates: Partial<User>) => void;
  refreshUserData: () => Promise<void>;
  addToFavorites: (carSlug: string) => Promise<boolean>;
  removeFromFavorites: (carSlug: string) => Promise<boolean>;
  isFavorite: (carSlug: string) => boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

// Token management utilities
const TOKEN_KEYS = {
  ACCESS: "access_token",
  REFRESH: "refresh_token",
  USER: "user_data",
};

const tokenManager = {
  /* 
  وظيفته تجميع الدوال المسؤولة عن قراءة وحفظ وحذف بيانات تسجيل الدخول.
بدلاً من تكرار أوامر localStorage في جميع أنحاء المشروع، نجمعها في مكان واحد.
  */
  getAccessToken: (): string | null => localStorage.getItem(TOKEN_KEYS.ACCESS),
  getRefreshToken: (): string | null =>
    localStorage.getItem(TOKEN_KEYS.REFRESH),
  getUserData: (): User | null => {
    const userData = localStorage.getItem(TOKEN_KEYS.USER);
    return userData ? JSON.parse(userData) : null;
  },

  setTokens: (tokens: AuthTokens) => {
    localStorage.setItem(TOKEN_KEYS.ACCESS, tokens.access);
    localStorage.setItem(TOKEN_KEYS.REFRESH, tokens.refresh);
  },

  setUserData: (user: User) => {
    localStorage.setItem(TOKEN_KEYS.USER, JSON.stringify(user));
  },

  clearAll: () => {
    localStorage.removeItem(TOKEN_KEYS.ACCESS);
    localStorage.removeItem(TOKEN_KEYS.REFRESH);
    localStorage.removeItem(TOKEN_KEYS.USER);
  },
};

// Global refresh state to prevent multiple simultaneous refresh attempts
let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

function subscribeTokenRefresh(cb: (token: string) => void) {
  refreshSubscribers.push(cb);
}

function onRefreshed(token: string) {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
}

export const UserProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true); // isLoading is : هل عملية تهيئة المصادقة لا تزال جارية؟

  //  refreshAccessToken is for : هذه الدالة مسؤولة عن تجديد Access Token.
  const refreshAccessToken = async (): Promise<boolean> => {
    try {
      const refreshToken = tokenManager.getRefreshToken();
      if (!refreshToken) {
        console.error("No refresh token available");
        return false;
      }

      console.log("Attempting to refresh access token...");
      // إرسال طلب Refresh إلى backend
      const response = await axiosInstance.post("/auth/token/refresh/", {
        refresh: refreshToken, // data that are send
      });

      const { access } = response.data; // extract Access Token
      localStorage.setItem(TOKEN_KEYS.ACCESS, access);
      console.log("Access token refreshed successfully");
      return true;
    } catch (error: any) {
      console.error("Token refresh failed:", error);
      if (error.response?.status === 401) {
        // Refresh token is invalid/expired, force logout
        console.log("Refresh token expired, logging out...");
        logout();
      }
      return false;
    }
  };

  const logout = () => {
    console.log("Logging out user...");

    // Optional: Call logout endpoint to blacklist tokens
    const refreshToken = tokenManager.getRefreshToken();
    if (refreshToken) {
      axiosInstance
        .post("/auth/logout/", {
          refresh: refreshToken,
        })
        .catch((error) => console.error("Logout API call failed:", error));
    }

    // Clear local storage and state
    tokenManager.clearAll();
    setUser(null);

    // Redirect to login page
    window.location.href = "/login";
  };

  // Setup axios interceptors - do this once and only once
  useEffect(() => {
    let requestInterceptor: number; // number here is is
    let responseInterceptor: number;

    const setupInterceptors = () => {
      // Request interceptor to add token to headers | هذا الجزء يجعل Access Token يُضاف تلقائياً إلى الطلبات.
      requestInterceptor = axiosInstance.interceptors.request.use(
        (config) => {
          const token = tokenManager.getAccessToken();
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
          return config;
        },
        (error) => Promise.reject(error),
      );

      // Response interceptor to handle token refresh
      responseInterceptor = axiosInstance.interceptors.response.use(
        (response) => response,
        async (error) => {
          const originalRequest = error.config;

          if (
            error.response?.status === 401 &&
            !originalRequest._retry &&
            !originalRequest.url.includes("/auth/login/") &&
            !originalRequest.url.includes("/auth/register/") &&
            !originalRequest.url.includes("/auth/token/refresh/") &&
            tokenManager.getRefreshToken()
          ) {
            originalRequest._retry = true;

            if (isRefreshing) {
              // Queue the request while refreshing
              return new Promise((resolve) => {
                subscribeTokenRefresh((token: string) => {
                  originalRequest.headers.Authorization = `Bearer ${token}`;
                  resolve(axiosInstance(originalRequest));
                });
              });
            }

            isRefreshing = true;

            try {
              const refreshSuccess = await refreshAccessToken();

              if (refreshSuccess) {
                const newAccessToken = tokenManager.getAccessToken();
                onRefreshed(newAccessToken || "");
                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                return axiosInstance(originalRequest);
              } else {
                logout();
                return Promise.reject(error);
              }
            } catch (refreshError) {
              logout();
              return Promise.reject(refreshError);
            } finally {
              isRefreshing = false;
            }
          }

          return Promise.reject(error);
        },
      );
    };

    setupInterceptors();

    // Cleanup function to remove interceptors
    return () => {
      if (requestInterceptor !== undefined) {
        axiosInstance.interceptors.request.eject(requestInterceptor);
      }
      if (responseInterceptor !== undefined) {
        axiosInstance.interceptors.response.eject(responseInterceptor);
      }
    };
  }, []);

  // Initialize user from stored data
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedUser = tokenManager.getUserData();
        const accessToken = tokenManager.getAccessToken();
        const refreshToken = tokenManager.getRefreshToken();

        if (storedUser && accessToken && refreshToken) {
          setUser(storedUser);

          // Validate token silently - don't fail initialization if this fails
          try {
            await axiosInstance.get("/auth/validate-token/");
            console.log("Token validation successful");
          } catch (error) {
            console.warn(
              "Token validation failed, but continuing with stored user data",
            );
            // Don't logout here - let the interceptors handle token refresh when needed
          }
        } else {
          console.log("No stored auth data found");
        }
      } catch (error) {
        console.error("Error during auth initialization:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (
    email: string,
    password: string,
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await axiosInstance.post<LoginResponse>("/auth/login/", {
        email,
        password,
      });

      // <LoginResponse> this is : نستخدم Generic Type لإخبار Axios بنوع البيانات التي نتوقع استقبالها.

      const { access, refresh, user: userData } = response.data;

      // Store tokens
      tokenManager.setTokens({ access, refresh });

      // Create user object with all necessary fields
      // هنا نحول البيانات التي جاءت من backend إلى شكل User الذي عرفناه في TypeScript.
      // notice to firstName this is in react and first_name this come from loginresponse from backend
      const user: User = {
        id: userData.id || "1",
        firstName: userData.first_name || "",
        lastName: userData.last_name || "",
        username: userData.username,
        email: userData.email,
        is_seller: userData.is_seller,
        is_seller_verified: userData.is_seller_verified || false,
        is_email_verified: userData.is_email_verified,
        favorites: [],
      };

      // Store user data and set state
      tokenManager.setUserData(user);
      setUser(user);

      // Fetch additional user data (like favorites) from the server
      try {
        await refreshUserData();
      } catch (error) {
        console.warn("Failed to fetch additional user data:", error);
        // Don't fail login for this
      }

      return {
        success: true,
        message: "Logged in successfully!",
      };
    } catch (error: any) {
      console.error("Login error:", error);
      const errorMessage =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        "Login failed. Please check your credentials.";
      return {
        success: false,
        message: errorMessage,
      };
    }
  };

  const refreshUserData = async (): Promise<void> => {
    try {
      if (!user?.username) {
        throw new Error("No user username available");
      }

      const response = await axiosInstance.get(`/auth/users/${user.username}/`);
      const userData = response.data;

      // userData is the new and refreshed user data if we did not get this pring the old value on the roght of ||

      const updatedUser: User = {
        id: userData.id || user.id,
        firstName: userData.first_name || user.firstName,
        lastName: userData.last_name || user.lastName,
        username: userData.username || user.username,
        email: userData.email || user.email,
        is_seller:
          userData.is_seller !== undefined
            ? userData.is_seller
            : user.is_seller,
        is_seller_verified:
          userData.is_seller_verified !== undefined
            ? userData.is_seller_verified
            : user.is_seller_verified,
        is_email_verified:
          userData.is_email_verified !== undefined
            ? userData.is_email_verified
            : user.is_email_verified,
        favorites: userData.favorites || user.favorites || [],
      };

      setUser(updatedUser);
      tokenManager.setUserData(updatedUser);
    } catch (error) {
      console.error("Failed to refresh user data:", error);
      throw error;
    }
  };

  // هذه الدالة لتحديث بيانات المستخدم محلياً.
  const updateUser = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      tokenManager.setUserData(updatedUser);
    }
  };

  const register = async (
    firstName: string,
    lastName: string,
    username: string,
    email: string,
    phoneNumber: string,
    profileImage: File | null,
    password: string,
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const formData = new FormData();
      formData.append("first_name", firstName);
      formData.append("last_name", lastName);
      formData.append("username", username);
      formData.append("email", email);
      formData.append("phone_number", phoneNumber);
      if (profileImage) {
        formData.append("profile_picture", profileImage);
      }
      formData.append("password", password);
      formData.append("password2", password);

      const response = await axiosInstance.post("/auth/register/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      return {
        success: true,
        message:
          response.data.detail ||
          "Verification email sent. Please check your email.",
      };
    } catch (error: any) {
      console.error("Registration error:", error);

      // Handle validation errors
      if (error.response?.data) {
        const errorData = error.response.data;

        // Extract specific field errors
        if (typeof errorData === "object" && !errorData.detail) {
          const fieldErrors = Object.entries(errorData)
            .map(
              ([field, errors]) =>
                `${field}: ${Array.isArray(errors) ? errors.join(", ") : errors}`,
            )
            .join("; ");

          // typeof find the type of value
          // Object.entires convert object features into array
          // join(', ') يجمع عناصر الـ Array في String واحد
          // Template Literal يدمج اسم الحقل مع رسالة الخطأ. ``
          // لأن errorData كائن، ولا يحتوي على الخاصية detail sothat we put !
          return {
            success: false,
            message: fieldErrors,
          };
        }

        const errorMessage =
          errorData.detail || errorData.message || "Registration failed.";
        return {
          success: false,
          message: errorMessage,
        };
      }

      return {
        success: false,
        message: "Registration failed. Please try again.",
      };
    }
  };

  const addToFavorites = async (carSlug: string): Promise<boolean> => {
    if (!user || user.favorites.includes(carSlug)) return false;

    const originalFavorites = [...user.favorites];

    // Optimistic update
    // An optimistic update immediately updates the user interface before receiving confirmation from the server.
    // If the request fails, the application reverts the change

    const updatedUser = {
      ...user,
      favorites: [...user.favorites, carSlug],
    };
    setUser(updatedUser);
    tokenManager.setUserData(updatedUser);

    try {
      // Sync with backend
      await axiosInstance.post(`/favourites/add/`, { car_slug: carSlug });
      return true;
    } catch (error) {
      console.error("Failed to add favorite:", error);
      // Revert optimistic update on failure
      const revertedUser = {
        ...user,
        favorites: originalFavorites,
      };
      setUser(revertedUser);
      tokenManager.setUserData(revertedUser);
      return false;
    }
  };

  const removeFromFavorites = (carSlug: string) => {
    if (user) {
      const updatedUser = {
        ...user,
        favorites: user.favorites.filter((slug) => slug !== carSlug),
      };
      setUser(updatedUser);
      tokenManager.setUserData(updatedUser);

      // Sync with backend
      axiosInstance
        .post(`/favourites/remove/`, { car_slug: carSlug })
        .catch((error) => {
          console.error("Failed to remove favorite:", error);
          // Revert optimistic update on failure
          const revertedUser = {
            ...user,
            favorites: [...user.favorites, carSlug],
          };
          setUser(revertedUser);
          tokenManager.setUserData(revertedUser);
        });
    }
  };

  const isFavorite = (carSlug: string) => {
    return user ? user.favorites.includes(carSlug) : false;
  };

  return (
    <UserContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        getAccessToken: tokenManager.getAccessToken,
        login,
        logout,
        register,
        refreshAccessToken,
        updateUser,
        refreshUserData,
        addToFavorites,
        removeFromFavorites,
        isFavorite,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};

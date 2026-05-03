import { useQuery } from "@tanstack/react-query";
import { getAuthUser, getUser } from "../config/api.js";
import React from "react";

/**
 * Enhanced `useAuthUser` hook: returns a merged user object including Profile data.
 * Backend `/auth/me` only returns the JWT payload; this hook fetches `/users/:id`
 * to obtain profile fields (profilePhoto, skills, bio, etc.) so the UI shows
 * the real profile photo everywhere.
 */
const useAuthUser = () => {
    const authUser = useQuery({
        queryKey: ['authUser'],
        queryFn: async () => {
            try {
                const me = await getAuthUser();
                const jwtUser = me?.user;
                if (!jwtUser || !jwtUser.id) return { success: false, user: null };

                // fetch merged user/profile data
                try {
                    const merged = await getUser(jwtUser.id);
                    // `getUser` returns { user: mergedUser }
                    return { success: true, user: merged.user || merged };
                } catch (e) {
                    // fallback: return JWT user when merged profile is unavailable
                    return { success: true, user: jwtUser };
                }
            } catch (error) {
                if (error.response?.status !== 401) {
                    console.log("Error fetching auth User : ", error);
                }
                return { success: false, user: null };
            }
        },
        retry: false,
    });

    return { isLoading: authUser.isLoading, authUser: authUser.data?.user };
};

export default useAuthUser;
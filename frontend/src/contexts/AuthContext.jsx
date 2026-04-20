import axios from "axios";
import httpStatus from "http-status";
import { createContext, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import server from "../environment";

export const AuthContext = createContext({});

const client = axios.create({
    baseURL: `${server}/api/v1/users`
})

export const AuthProvider = ({ children }) => {

    const authContext = useContext(AuthContext);

    const [userData, setUserData] = useState(authContext);

    const router = useNavigate();

    const handleRegister = async (name, username, password) => {
        try {
            let request = await client.post("/register", {
                name: name,
                username: username,
                password: password
            })

            if (request.status === httpStatus.CREATED) {
                return request.data.message;
            }
        } catch (err) {
            throw err;
        }
    }

    const handleLogin = async (username, password) => {
        try {
            let request = await client.post("/login", {
                username: username,
                password: password
            });

            if (request.status === httpStatus.OK) {
                localStorage.setItem("token", request.data.token);
                localStorage.setItem("name", request.data.name);
                localStorage.setItem("username", request.data.username);
                router("/home")
            }
        } catch (err) {
            throw err;
        }
    }

    const handleGoogleLogin = async (credential) => {
        try {
            let request = await client.post("/google-signin", { credential });
            if (request.status === httpStatus.OK) {
                localStorage.setItem("token", request.data.token);
                localStorage.setItem("name", request.data.name);
                localStorage.setItem("username", request.data.username);
                router("/home");
            }
        } catch (err) {
            throw err;
        }
    }

    const getHistoryOfUser = async () => {
        try {
            let request = await client.get("/get_all_activity", {
                params: {
                    token: localStorage.getItem("token")
                }
            });
            return request.data
        } catch (err) {
            throw err;
        }
    }

    const addToUserHistory = async (meetingCode) => {
        try {
            let request = await client.post("/add_to_activity", {
                token: localStorage.getItem("token"),
                meeting_code: meetingCode
            });
            return request
        } catch (e) {
            throw e;
        }
    }

    const getUserProfile = async () => {
        try {
            let request = await client.get("/get_profile", {
                params: { token: localStorage.getItem("token") }
            });
            return request.data;
        } catch (err) {
            throw err;
        }
    }

    const updateUserProfile = async (payload) => {
        try {
            const token = localStorage.getItem("token");
            let request = await client.post("/update_profile", payload, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            if (request.status === httpStatus.OK && request.data.success) {
                 localStorage.setItem("name", request.data.user.name);
            }
            return request.data;
        } catch (err) {
            if (err.response && err.response.data) {
                throw new Error(err.response.data.message || "Failed to update profile");
            }
            throw err;
        }
    }

    const data = {
        userData, setUserData, addToUserHistory, getHistoryOfUser, handleRegister, handleLogin, handleGoogleLogin, getUserProfile, updateUserProfile
    }

    return (
        <AuthContext.Provider value={data}>
            {children}
        </AuthContext.Provider>
    )
}

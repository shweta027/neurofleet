import { ChevronDown, Key, KeyRound, Mail, User } from "lucide-react";
import React from "react";
import { useState } from "react";
import { mockLogin } from "./useAuth";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import { toast } from "react-toastify";

const Login = () => {

  const navigate = useNavigate();
  const [loginState, setLoginState] = useState("login");
  const [formData, setFormData] = useState({
    name: "",
    email: "user@neurofleet.com",
    password: "user123",
    role: "user",
  });

  const roles = ["Admin", "Driver", "User"];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loginState === "login") {
    
      try {
        const response = await api.post('/auth/login', {
          email: formData.email,
          password: formData.password
        });

        const { token, role } = response.data;
        localStorage.setItem('token', token);
        localStorage.setItem('role', role);

        toast.success("Login Successful!");
        if (role === 'ADMIN') navigate('/admin/dashboard');
        else if (role === 'FLEET_MANAGER') navigate('/admin/fleet');
        else if (role === 'DRIVER') navigate('/driver/dashboard');
        else navigate('/user/dashboard'); 

      } catch (error) {
        console.error("Login failed:", error);
        const errorMsg = error.response?.data?.message || error.message || "Invalid Credentials!";
        toast.error(errorMsg);
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('role');
        }
      }
    } else {

      try {
        const formattedRole = formData.role.toUpperCase();

        await api.post('/auth/signup', {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formattedRole
        });

        toast.success("Registration Successful! Please Login.");
        
        setLoginState("login");
        setFormData({
          name: "",
          email: "user@neurofleet.com",
          password: "user123",
          role: "user"
        });

      } catch (error) {
       console.error("Signup failed:", error);
        const errorMsg = error.response?.data?.message || error.message || "Registration failed. Email might be in use.";
        toast.error(errorMsg);
      }
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRoleChange = (e) => {
    const selectedRole = e.target.value;
    let email = formData.email;
    let password = formData.password;

    if (loginState === "login") {
      if (selectedRole === "admin") {
        email = "admin@neurofleet.com";
        password = "admin123";
      } else if (selectedRole === "driver") {
        email = "driver@neurofleet.com";
        password = "driver123";
      } else if (selectedRole === "user") {
        email = "user@neurofleet.com";
        password = "user123";
      }
    }

    setFormData((prev) => ({
      ...prev,
      role: selectedRole,
      email,
      password
    }));
  };

  return (
    <div className="w-screen h-screen px-6 flex items-center justify-center">
      <div className="fixed inset-0 -z-1 pointer-events-none">
        <div className="absolute left-1/2 top-20 -translate-x-1/2 w-245 h-115 bg-linear-to-tr from-indigo-800/35 to-transparent rounded-full blur-3xl" />
        <div className="absolute right-12 bottom-10 w-105 h-55 bg-linear-to-bl from-indigo-700/35 to-transparent rounded-full blur-2xl" />
      </div>
      <form
        onSubmit={handleSubmit}
        className="w-full sm:w-92 text-center bg-black/10 border border-white/10 rounded-2xl px-8"
      >
        <h2 className="text-2xl font-medium mt-10">
          {loginState === "login" ? "Login" : "Sign Up"}
        </h2>
        <p className="text-grey-400 text-sm mt-2">
          Please Sign {loginState === "login" ? "in" : "up"} to continue
        </p>

        {loginState === "signup" && (
          <div className=" w-full  flex items-center mt-6 gap-2 bg-black/5 ring-2 ring-black/10 focus-within:ring-indigo-500/60 h-12 rounded-full overflow-hidden pl-6 transition-all">
            <User className="text-black-60 dark:text-gray-50" />
            <input
              type="text"
              name="name"
              placeholder="Name"
              onChange={handleChange}
              value={formData.name}
              className="w-full border-none text-black dark:text-gray-50 placeholder:black/60 outline-none bg-transparent"
              required
            />
          </div>
        )}

        <div className="w-full h-12 flex items-center mt-4 gap-2 bg-black/5 ring-2 ring-black/10 focus-within:ring-indigo-500/60 rounded-full overflow-hidden pl-6 transition-all">
          <Mail className="text-black/60 dark:text-gray-50" />
          <input
            type="email"
            name="email"
            placeholder="Email"
            onChange={handleChange}
            value={formData.email}
            className="w-full border-none outline-none text-black dark:text-gray-50 placeholder:black/60 bg-transparent"
            required
          />
        </div>

        <div className="w-full h-12 flex items-center mt-4 gap-2 bg-black/5 ring-2 ring-black/10 focus-within:ring-indigo-500/60 rounded-full overflow-hidden pl-6 transition-all">
          <KeyRound className="text-black/60 dark:text-gray-50" />
          <input
            type="password"
            name="password"
            placeholder="Password"
            onChange={handleChange}
            value={formData.password}
            className="w-full border-none outline-none text-black dark:text-gray-50 placeholder:black/60 bg-transparent"
            required
          />
        </div>

        <div className="relative w-full mt-4">
          <div className="w-full h-12 flex items-center bg-black/5 dark:text-gray-50 rounded-full transition-all ring-2 ring-black/10 dark:ring-white/10 focus-within:ring-indigo-500/60">
            <select
              name="role"
              onChange={handleRoleChange}
              value={formData.role}
              className="w-full h-full px-6 pr-12 bg-transparent outline-none appearance-none cursor-pointer text-black dark:text-rose-500"
            >
              <option value=""> Select Role</option>
              {roles.map((role) => (
                <option value={role.toLowerCase()} key={role}>
                  {role}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-black/60 dark:text-gray-50 pointer-events-none" />
          </div>
        </div>

        <div className="mt-4 text-left">
          {loginState === "login" && (
            <button type="button" className="text-sm text-indigo-400 hover:underline">
              Forgot password?
            </button>
          )}

          <button
            type="submit"
            className="mt-2 w-full h-11 font-medium rounded-full text-white cursor-pointer bg-indigo-600 hover:bg-indigo-500 transition"
          >
            {loginState === "login" ? "Login" : "Sign Up"}
          </button>
        </div>

        <p
          onClick={() =>
            setLoginState((prev) => (prev === "login" ? "signup" : "login"))
          }
          className="text-gray-500 text-sm mt-3 mb-11 cursor-pointer"
        >
          {loginState === "login"
            ? "Don't have an account?"
            : "Already have an account?"}
          <span className="text-indigo-400 hover:underline pl-1">
            click here
          </span>
        </p>
      </form>
    </div>
  );
};

export default Login;

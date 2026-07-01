import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import gsap from 'gsap';
import axiosinstance from '../config/axios.js';

const Signup = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phoneNumber, setPhonenumber] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    const submission = (e) => {
        e.preventDefault();
        setError(""); // Reset error on new submit

        axiosinstance.post("/user/signup", { email, password, phoneNumber })
            .then((res) => {
                if (res.data.message !== "Invalid details") {
                    console.log("Signup successful");
                    localStorage.setItem("token", res.data.token);
                    navigate("/");
                } else {
                    setError("Invalid details");
                }
            })
            .catch((err) => {
                console.error("Signup failed:", err);
                setError("User already exists or invalid data");
            });
    };

    useEffect(() => {
        gsap.to('.box', {
            duration: 1,
            stagger: 0.09,
            y: 50,
            opacity: 1,
            scale: 1,
            ease: "bounce.out"
        });
    }, []);

    return (
        <div className='h-[100vh] w-[100vw] bg-[#1E1E1E] flex justify-center items-center flex-col'>
            <div className='text-[600%] text-white mb-6'>
                <h1 className='box inline-block'>L</h1>
                <h1 className='box inline-block'>&</h1>
                <h1 className='box inline-block'>F</h1>
            </div>

            <div className='flex flex-col justify-center items-center border-2 border-white rounded-lg p-6 w-80 bg-[#2b2b2b]'>
                <h1 className='text-4xl text-white mb-4'>Signup</h1>

                <form className='flex flex-col w-full' onSubmit={submission}>
                    <input
                        type="email"
                        placeholder="Email"
                        className='mb-3 p-2 rounded bg-white text-black'
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        className='mb-3 p-2 rounded bg-white text-black'
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    {/* Show Password Toggle */}
                    <label className='text-white text-sm mb-2 flex items-center gap-2'>
                        <input
                            type="checkbox"
                            checked={showPassword}
                            onChange={() => setShowPassword(!showPassword)}
                        />
                        Show Password
                    </label>

                    <input
                        type="tel"
                        placeholder="Phone Number"
                        className='mb-3 p-2 rounded bg-white text-black'
                        value={phoneNumber}
                        onChange={(e) => setPhonenumber(e.target.value)}
                        required
                    />

                    <button type="submit" className='bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition'>
                        Submit
                    </button>

                    {/* Error Message */}
                    {error && <p className="text-red-400 mt-2 text-center">{error}</p>}
                </form>

                <p className="text-white text-sm mt-4">
                    Already have an account?{" "}
                    <Link to="/login" className="text-blue-400 hover:underline">
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Signup;

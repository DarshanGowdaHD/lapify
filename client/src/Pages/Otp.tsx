import React from 'react';
import { useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

export default function Otp() {
    const [phone, setPhone] = useState("");
    const [userOtp, setUserOtp] = useState("");
    const [verified, setVerified] = useState(false);


    const sendOtp = async () => {
        try {
            await axios.post(`${API_URL}/send-otp`, { phone });
            alert("OTP sent!");
        } catch (error) {
            console.error(error);
            alert('Failed to send OTP, please try again');
        }
    };

    const verifyOtp = async () => {
        try {
            const response = await axios.post(`${API_URL}/verify-otp`, { phone, otp: userOtp });
            if (response.data.verified) {
                setVerified(true);
                alert("OTP verified");
            } else {
                alert("Invalid OTP");
            }
        } catch (error) {
            console.error(error);
            alert("OTP verification failed");
        }
    };

    const checkoutHandler = async () => {
        try {
            const { data: { key } } = await axios.get(`${API_URL}/api/getkey`);
            const { data: { order } } = await axios.post(`${API_URL}/checkout`, {
                amount: 5,
                currency: "INR",
            });

            const options = {
                key,
                amount: order.amount,
                currency: order.currency,
                name: "Lapify.com",
                description: "Test Transaction",
                image: "/Picture1.png",
                order_id: order.id,
                callback_url: `${API_URL}/paymentVerification`,
                prefill: { name: "Lapify Customer", email: "customer@example.com", contact: "1234567890" },
                notes: { address: "Lapify Headquarters" },
                theme: { color: "#3399cc" },
            };

            const razorpay = new window.Razorpay(options);
            razorpay.open();
        } catch (error) {
            console.error("Error during checkout:", error);
            alert("Payment checkout failed");
        }
    };


    return (
        <div>

            {
                !verified ? (
                    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
                        <p className='text-3xl m-4'>OTP verification | Lapify.com | Testing</p>
                        <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-lg">

                            <input
                                type="text"
                                placeholder="+91XXXXXXXXXX"
                                value={phone}
                                onChange={e => setPhone(e.target.value)}
                                className="w-full px-4 py-2 mb-4 text-gray-700 border border-gray-300 rounded-lg focus:ring focus:ring-blue-500 focus:outline-none"
                            />
                            <button
                                onClick={sendOtp}
                                className="w-full px-4 py-2 text-white bg-blue-500 rounded-lg hover:bg-blue-600 focus:outline-none"
                            >
                                Request OTP
                            </button>
                            <br />
                            <br />
                            <input
                                type="text"
                                placeholder="Enter 6 digit OTP"
                                value={userOtp}
                                onChange={e => setUserOtp(e.target.value)}
                                className="w-full px-4 py-2 mb-4 text-gray-700 border border-gray-300 rounded-lg focus:ring focus:ring-blue-500 focus:outline-none"
                            />
                            <button
                                onClick={verifyOtp}
                                className="w-full px-4 py-2 text-white bg-green-500 rounded-lg hover:bg-green-600 focus:outline-none"
                            >
                                Verify OTP
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className='text-white p-10'>
                        <h2>Online Payment through Razorpay</h2>
                        <br />

                        <button
                            className="bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700"
                            onClick={checkoutHandler}
                        >
                            Proceed to Payment
                        </button>

                    </div>
                )
            }
        </div>
    )
}

import React from 'react';
import { useParams } from 'react-router-dom';
import products from '../data/product';
import axios from 'axios';

const BuyNow: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const product = products.find((item) => item.id === parseInt(id || '', 10));

    if (!product) {
        return <div className="text-white text-center mt-10">Product not found!</div>;
    }

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

    const checkoutHandler = async () => {
        try {
            const { data: { key } } = await axios.get(`${API_URL}/api/getkey`);
            const { data: { order } } = await axios.post(`${API_URL}/checkout`, {
                amount: product.amount,
                currency: "INR",
            });

            const options = {
                key,
                amount: order.amount,
                currency: order.currency,
                name: "Lapify.com",
                description: product.title,
                image: "/Picture1.png",
                order_id: order.id,
                callback_url: `${API_URL}/paymentVerification`,
                prefill: {
                    name: "Lapify Customer",
                    email: "customer@example.com",
                    contact: "1234567890",
                },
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
        <div className="bg-black text-white min-h-screen p-10">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-4xl font-bold mb-4">{product.title}</h1>
                <img src={product.image} alt={product.title} />
                <ul className="mb-4">
                    {product.description.map((description, index) => (
                        <li key={index} className="text-lg">- {description}</li>
                    ))}
                </ul>
                <p className="text-lg mb-4">Price: ₹{product.amount}</p>
                <button className="bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700" onClick={checkoutHandler}>
                    Proceed to Payment
                </button>
            </div>
        </div>
    );
};

export default BuyNow;
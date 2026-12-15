import { useState } from 'react';
import type { CSSProperties } from 'react';
import products from '../data/product';
import '../App.css';
import { motion } from 'framer-motion';

const Chatbot = () => {
    const [messages, setMessages] = useState<{ sender: string; text: string; product?: typeof products[number] }[]>([]);
    const [userInput, setUserInput] = useState('');

    const getGreeting = () => {
        const currentHour = new Date().getHours();
        if (currentHour < 12) return 'Good Morning!';
        if (currentHour < 18) return 'Good Afternoon!';
        return 'Good Evening!';
    };

    const handleSendMessage = () => {
        if (!userInput.trim()) return;

        const userMessage = { sender: 'User', text: userInput };
        setMessages((previous) => [...previous, userMessage]);

        const product = products.find((item) =>
            userInput.toLowerCase().includes(item.title.toLowerCase())
        );

        const botMessage = product
            ? { sender: 'Bot', text: `Here are the details for ${product.title}:`, product }
            : { sender: 'Bot', text: "Sorry, I don't recognize that product." };

        setMessages((previous) => [...previous, botMessage]);
        setUserInput('');
    };

    return (
        <div style={styles.container}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className='flex flex-row'>
                    <img src="/Picture1.png" alt="Lapify" style={{ height: '40px', width: '40px', margin: '10px', borderRadius: '5px' }} />
                    <h1 className='text-3xl my-auto font-bold'>Lapify.com</h1>
                </div>
                <button onClick={() => (window.location.href = '/')} style={styles.homeButton}>Home</button>
            </div>

            <div style={styles.chatWindow}>
                {messages.length === 0 && (
                    <motion.div initial={{ opacity: 0, y: -40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }} style={styles.greeting}>
                        {getGreeting()} <br />
                        <motion.div initial={{ opacity: 0, y: -40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2 }}>
                            Welcome! Ask me about our products.
                        </motion.div>
                    </motion.div>
                )}

                {messages.map((message, index) => (
                    <div key={index} style={{ ...styles.message, alignSelf: message.sender === 'User' ? 'flex-end' : 'flex-start', backgroundColor: message.sender === 'User' ? 'maroon' : 'goldenrod' }}>
                        <strong>{message.sender}:</strong> {message.text}
                        {message.product && (
                            <div style={styles.productDetails}>
                                <img src={message.product.image} alt={message.product.title} style={styles.productImage} />
                                <div>
                                    <h4>{message.product.title}</h4>
                                    <ul>{message.product.description.map((description, descriptionIndex) => <li key={descriptionIndex}>{description}</li>)}</ul>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div style={styles.inputContainer}>
                <input type="text" placeholder="Ask about a product..." value={userInput} onChange={(event) => setUserInput(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && handleSendMessage()} style={styles.input} />
                <button onClick={handleSendMessage} style={styles.button}>Send</button>
            </div>
        </div>
    );
};

const styles: Record<string, CSSProperties> = {
    container: { width: '100%', height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: 'none', fontFamily: 'Space Mono', backgroundColor: '#1e1e1e', color: 'white', borderRadius: '30px' },
    chatWindow: { flex: 1, display: 'flex', flexDirection: 'column', gap: '10px', padding: '10px', overflowY: 'scroll', backgroundColor: 'black', fontFamily: 'Space Mono', fontSize: '20px', fontWeight: 'bold', borderBottom: '1px solid #555' },
    message: { padding: '10px', borderRadius: '10px', maxWidth: '70%', wordWrap: 'break-word', animation: 'fadeIn 0.5s ease-in-out' },
    productDetails: { marginTop: '10px', display: 'flex', gap: '10px', backgroundColor: '#333', padding: '10px', borderRadius: '10px' },
    productImage: { width: '50px', height: '50px', objectFit: 'cover', borderRadius: '5px' },
    inputContainer: { display: 'flex', borderTop: '1px solid #444', borderRadius: '10px', padding: '10px', backgroundColor: '#2c2c2c' },
    input: { flex: 1, padding: '10px', border: '1px solid #555', borderRadius: '35px', marginRight: '10px', backgroundColor: 'black', color: 'white' },
    button: { padding: '10px 20px', backgroundColor: '#007bff', color: 'black', border: 'none', borderRadius: '5px', cursor: 'pointer' },
    homeButton: { margin: '10px', padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontFamily: 'Space Mono', fontSize: '16px' },
    greeting: { textAlign: 'center', color: 'gray', marginTop: '120px', fontSize: '50px', fontStyle: 'inherit' },
};

export default Chatbot;
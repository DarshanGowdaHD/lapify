import './App.css';
import { Routes, Route } from 'react-router-dom';
import Home from './Pages/Home';
import About from './Pages/About';
import PaymentSuccess from './Pages/PaymentSuccess';
import Chatbot from './Pages/Chatbot';
import Login from './Pages/Login';
import SignUp from './Pages/SignUp';
import ListOf from './Pages/ListOf';
import BuyNow from './Pages/BuyNow';
import Contact from './Pages/Contact';
import Otp from './Pages/Otp';
import Summary from './Pages/Summary';
import Terms from './Pages/Terms';

function App() {
  return (
    <Routes>
      <Route path="/home" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/listof" element={<ListOf />} />
      <Route path="/paymentsuccess" element={<PaymentSuccess />} />
      <Route path="/chatbot" element={<Chatbot />} />
      <Route path="/summary" element={<Summary />} />
      <Route path="/otpverify" element={<Otp />} />
      <Route path="/buynow/:id" element={<BuyNow />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/otp" element={<Otp />} />
    </Routes>
  );
}

export default App;
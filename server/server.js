const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const dotenv = require("dotenv");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const mongoose = require("mongoose");
const twilio = require("twilio");

dotenv.config();

// Initialize Express
const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));

const accountSid = process.env.TWILIO_ACCOUNT_SID
const authToken = process.env.TWILIO_AUTH_TOKEN
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;
const client = accountSid && authToken ? twilio(accountSid, authToken) : null;
const otpStore = new Map();

app.post("/send-otp", (req, res) => {
  const { phone } = req.body;

  if (!/^\+?[1-9]\d{1,14}$/.test(phone || "")) {
    return res.status(400).json({ message: "Invalid phone number format" });
  }

  if (!client || !twilioPhoneNumber) {
    return res.status(503).json({ message: "Twilio OTP is not configured" });
  }

  const otp = Math.floor(100000 + Math.random() * 900000);
  client.messages
    .create({ body: `Your OTP is ${otp}`, from: twilioPhoneNumber, to: phone })
    .then(() => {
      otpStore.set(phone, otp);
      res.status(200).send({ success: true });
    })
    .catch((error) => {
      console.error("Twilio OTP error:", error.message);
      res.status(500).send({ success: false, message: "Failed to send OTP" });
    });
});

// Route to verify OTP
app.post("/verify-otp", (req, res) => {
  const { phone, otp } = req.body;

  if (!phone || !otp) {
    return res.status(400).json({ success: false, message: "Phone number and OTP are required" });
  }

  if (parseInt(otp, 10) === otpStore.get(phone)) {
    otpStore.delete(phone);
    return res.json({ success: true, verified: true, message: "OTP verified successfully" });
  }

  return res.json({ success: false, verified: false, message: "Invalid OTP" });
});

const instance = new Razorpay({
  key_id: process.env.SECRET_ID,
  key_secret: process.env.SECRET_KEY,
});

// Schema for razorpay order:
const paymentSchema = new mongoose.Schema({
  razorpay_order_id: { type: String, required: true },
  razorpay_payment_id: { type: String, required: true },
  razorpay_signature: { type: String, required: true },
});

const Payment = mongoose.model("Payment", paymentSchema);

// routes
app.get("/", (req, res) => {
  res.send("Server is running!");
});

app.post("/checkout", async (req, res) => {
  try {
    const amount = Number(req.body.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ success: false, message: "Invalid amount" });
    }

    const order = await instance.orders.create({
      amount: Math.round(amount * 100),
      currency: "INR",
    });

    res.status(200).json({ success: true, order });
  } catch (error) {
    console.error("Razorpay order error:", error);
    res.status(500).json({ success: false, message: "Unable to create payment order" });
  }
});

// Payment Verification Route
app.post("/paymentVerification", async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const body = `${razorpay_order_id}|${razorpay_payment_id}`;
  const expectedSignature = crypto
    .createHmac("sha256", process.env.SECRET_KEY)
    .update(body)
    .digest("hex");

  if (expectedSignature === razorpay_signature) {
    await Payment.create({ razorpay_order_id, razorpay_payment_id, razorpay_signature });
    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    res.redirect(`${clientUrl}/paymentsuccess?reference=${razorpay_payment_id}`);
  } else {
    res.status(400).json({ success: false, message: "Transaction Failed" });
  }
});

app.get("/api/getkey", (req, res) => {
  res.status(200).json({ key: process.env.SECRET_ID });
});

// Connect to MongoDB
connectDB();

// Use Routes
app.use("/api", authRoutes);

// Start the Server
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
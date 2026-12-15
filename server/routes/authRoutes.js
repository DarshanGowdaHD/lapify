const express = require("express");
const { saveGoogleId } = require("../controllers/googleAuthController");
const { registerEmailUser, loginEmailUser } = require("../controllers/emailAuthController");

const router = express.Router();

// Google Authentication Route
router.post("/save-google-id", saveGoogleId);

// Email Authentication Routes
router.post("/login-email-user", loginEmailUser);
router.post("/register-email-user", registerEmailUser);

// Backward-compatible endpoint: new users register, existing users log in
router.post("/save-email-user", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  req.body.email = email;
  return loginEmailUser(req, res);
});

module.exports = router;
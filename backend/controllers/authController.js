
const { User, StudentProfile, TeacherProfile } = require("../models/index");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

// ==========================================
// 📝 1. USER SIGNUP (Student / Teacher / Admin)
// ==========================================
exports.signup = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      rollNumber,
      department,
      semester,
      employeeId,
      qualification,
      phone,
      address
    } = req.body;

    const userExists = await User.findOne({ where: { email } });

    if (userExists) {
      return res.status(400).json({
        message: "Email already exists"
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role
    });

    const userId = user.id;

    if (role === "student") {
      const finalRoll = rollNumber || `ROLL-${Math.floor(100000 + Math.random() * 900000)}`;

      await StudentProfile.create({
        userId: userId,
        rollNumber: finalRoll,
        department: department || "General",
        semester: semester || 1,
        phone: phone || null,
        address: address || null
      });
    }

    if (role === "teacher") {
      const finalEmpId = employeeId || `EMP-${Math.floor(1000 + Math.random() * 9000)}`;

      await TeacherProfile.create({
        userId: userId,
        employeeId: finalEmpId,
        department: department || "General",
        qualification: qualification || "B.Tech/M.Tech",
        phone: phone || null
      });
    }

    res.status(201).json({
      message: "Signup Successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("❌ Signup Error:", error);
    res.status(500).json({
      message: "Server Error"
    });
  }
};

// ==========================================
// 🔐 2. USER LOGIN
// ==========================================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const foundUser = await User.findOne({ where: { email } });

    if (!foundUser) {
      return res.status(400).json({
        message: "Invalid Email"
      });
    }

    const isMatch = await foundUser.comparePassword(password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid Password"
      });
    }

    const token = jwt.sign(
      {
        id: foundUser.id,
        role: foundUser.role
      },
      process.env.JWT_SECRET || "secretkey123",
      {
        expiresIn: "7d"
      }
    );

    res.json({
      message: "Login Successful",
      token,
      user: {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
        role: foundUser.role
      }
    });

  } catch (error) {
    console.error("❌ Login Error:", error);
    res.status(500).json({
      message: "Server Error"
    });
  }
};

// ==========================================
// 📧 3. FORGOT PASSWORD - SEND 6 DIGIT OTP
// ==========================================
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({
        message: "Email is required"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      where: { email: normalizedEmail }
    });

    // Same response whether account exists or not
    const successMessage =
      "If an account with this email exists, a verification code has been sent.";

    if (!user) {
      return res.status(200).json({
        message: successMessage
      });
    }

    // Generate a secure 6-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Store only the hashed OTP in database
    const hashedOTP = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    user.resetPasswordToken = hashedOTP;

    // OTP expires after 10 minutes
    user.resetPasswordExpires = new Date(Date.now() + 10 * 60 * 1000);

    await user.save();

    // Gmail transporter
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
      }
    });

    try {
      await transporter.sendMail({
        from: `"Student Management System" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: "Your Password Reset Verification Code",
        text: `Hello ${user.name},

Your password reset verification code is: ${otp}

This code is valid for 10 minutes.

If you did not request a password reset, please ignore this email.

Student Management System`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
            <h2>Password Reset Verification</h2>

            <p>Hello ${user.name},</p>

            <p>We received a request to reset your password.</p>

            <p>Your 6-digit verification code is:</p>

            <div style="
              background-color: #f1f5f9;
              padding: 18px;
              text-align: center;
              border-radius: 8px;
              margin: 20px 0;
            ">
              <h1 style="
                color: #2563eb;
                letter-spacing: 10px;
                margin: 0;
                font-size: 32px;
              ">
                ${otp}
              </h1>
            </div>

            <p><strong>This code will expire in 10 minutes.</strong></p>

            <p>Do not share this code with anyone.</p>

            <p>If you did not request this, please ignore this email.</p>

            <p>Student Management System</p>
          </div>
        `
      });

    } catch (emailError) {
      // Clear OTP if email delivery fails
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;
      await user.save();

      throw emailError;
    }

    res.status(200).json({
      message: successMessage
    });

  } catch (error) {
    console.error("❌ Forgot Password OTP Error:", error);

    res.status(500).json({
      message: "Unable to send verification code. Please try again later."
    });
  }
};

// ==========================================
// 🔑 4. RESET PASSWORD - VERIFY OTP
// ==========================================
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        message: "Email, OTP and new password are required"
      });
    }

    if (!/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        message: "Please enter a valid 6-digit OTP"
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters long"
      });
    }

    // Hash the OTP entered by the user
    const hashedOTP = crypto
      .createHash("sha256")
      .update(String(otp))
      .digest("hex");

    // Find user with matching email and OTP
    const user = await User.findOne({
      where: {
        email: email.trim().toLowerCase(),
        resetPasswordToken: hashedOTP
      }
    });

    // Check whether OTP exists and is not expired
    if (
      !user ||
      !user.resetPasswordExpires ||
      user.resetPasswordExpires < new Date()
    ) {
      return res.status(400).json({
        message: "Invalid or expired OTP. Please request a new code."
      });
    }

    // User model hook automatically hashes the new password
    user.password = newPassword;

    // Clear OTP so it cannot be reused
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await user.save();

    res.status(200).json({
      message: "Password reset successful. You can now login."
    });

  } catch (error) {
    console.error("❌ Reset Password OTP Error:", error);

    res.status(500).json({
      message: "Unable to reset password. Please try again."
    });
  }
};

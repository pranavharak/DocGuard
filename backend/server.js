const express = require("express");
const app = express();
const cors = require("cors");
const jwt = require("jsonwebtoken");
const cookie = require("cookie-parser");
const multer = require("multer");
const bcrypt = require("bcryptjs");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const PDFDocument = require("pdfkit");

require("dotenv").config();

const auth = require("./middleware/auth");
const { analyzeDocument } = require("./services/aiService");
const { sendPasswordResetEmail } = require("./services/emailService");

const {
  insertUserData,
  fetchData,
  insert_document_data,
  fetch_documents,
  fetch_document,
  update_document_status,
  update_document_analysis,
  delete_document,
  updateUserProfile,
  updateUserPassword,
  setPasswordResetToken,
  findUserByResetToken,
  deleteUserAccount,
  classifyVerdict,
  calculateUserStats
} = require("./modules/db");

// 1. Ensure private uploads folder exists
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// 2. Security Middleware: Helmet with custom resource policy for document rendering
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    crossOriginEmbedderPolicy: false
  })
);

// 3. CORS Configuration
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(",").map((s) => s.trim())
  : ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000", "http://localhost:5000"];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== "production") {
        callback(null, true);
      } else {
        callback(new Error("CORS policy violation: origin not allowed"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"]
  })
);

// 4. Rate Limiting
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests from this IP, please try again in 15 minutes." }
});
app.use("/api/", generalLimiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many authentication attempts, please try again later." }
});
app.use("/login", authLimiter);
app.use("/api/auth/login", authLimiter);
app.use("/register", authLimiter);
app.use("/api/auth/register", authLimiter);

// 5. Body Parsing with Limits
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));
app.use(cookie());

// Helper to format document objects with authenticated streaming fileUrl
const formatDocumentResponse = (doc) => {
  if (!doc) return doc;
  const docObj = doc.toObject ? doc.toObject() : { ...doc };
  if (docObj._id) {
    docObj.fileUrl = `/dashboard/document/${docObj._id}/file`;
  }
  return docObj;
};

// 6. Safe Multer Storage Configuration (UUID/Hex server-generated safe filenames)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = [".pdf", ".jpg", ".jpeg", ".png"].includes(ext) ? ext : ".dat";
    const uniqueName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${safeExt}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB max
  fileFilter: (req, file, cb) => {
    const allowedMime = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
    const ext = path.extname(file.originalname || "").toLowerCase();
    const allowedExt = [".pdf", ".jpg", ".jpeg", ".png"];

    if (allowedMime.includes(file.mimetype) && allowedExt.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only educational PDF, JPG, and PNG documents are allowed."));
    }
  }
});

// ============================================================================
// SYSTEM & HEALTH CHECK ROUTES
// ============================================================================
app.get(["/api/health", "/health"], (req, res) => {
  res.json({
    status: "ok",
    service: "DocGuard AI Express Backend",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development"
  });
});

// ============================================================================
// AUTHENTICATION & PASSWORD MANAGEMENT
// ============================================================================
const validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const handleRegister = async (req, res) => {
  try {
    const username = (req.body.username || req.body.user_name || req.body.name || "").trim();
    const email = (req.body.email || req.body.user_email || "").trim().toLowerCase();
    const password = req.body.password || req.body.user_password || "";
    const confirmPassword = req.body.confirmPassword || req.body.confirm_password || "";

    if (!username || !email || !password) {
      return res.status(400).json({ message: "Full name, email address, and password are required." });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters long." });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({ message: "Password and Confirm Password do not match." });
    }

    const existingUser = await fetchData(email);
    if (existingUser) {
      return res.status(409).json({ message: "An account with this email address already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const success = await insertUserData(username, email, hashedPassword);

    if (success) {
      res.status(201).json({ message: "success", info: "Account registered successfully." });
    } else {
      res.status(500).json({ message: "Error registering user in database." });
    }
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).json({ message: "Internal server error during registration." });
  }
};

app.post("/register", handleRegister);
app.post("/api/auth/register", handleRegister);

const handleLogin = async (req, res) => {
  try {
    const email = (req.body.email || req.body.user_email || "").trim().toLowerCase();
    const password = req.body.password || req.body.user_password || "";

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await fetchData(email);
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, username: user.username },
      process.env.JWT_SECRET || "docguard_super_secret_jwt_key_2026",
      { expiresIn: "1d" }
    );

    // Set secure cookie for production
    const isProd = process.env.NODE_ENV === "production";
    res.cookie("token", token, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000
    });

    res.json({
      message: "success",
      token,
      nm: user.username,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role || "Researcher"
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Internal server error during authentication." });
  }
};

app.post("/login", handleLogin);
app.post("/api/auth/login", handleLogin);

// Logout
const handleLogout = (req, res) => {
  const isProd = process.env.NODE_ENV === "production";
  res.clearCookie("token", {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax"
  });
  res.json({ message: "success", info: "Logged out successfully." });
};

app.post("/logout", handleLogout);
app.post("/api/auth/logout", handleLogout);

// Forgot Password Request — email-based, token NEVER returned in API response
const handleForgotPassword = async (req, res) => {
  // Always respond with the same generic message to prevent email enumeration
  const genericResponse = {
    message: "success",
    info: "If that email address is registered with DocGuard AI, you will receive a password reset link shortly. Please check your inbox and spam folder."
  };

  try {
    const email = (req.body.email || "").trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Please provide a valid email address." });
    }

    const user = await fetchData(email);
    if (!user) {
      // Respond identically whether email exists or not — prevents enumeration
      return res.json(genericResponse);
    }

    // Generate cryptographically secure raw token (never stored, never returned)
    const rawToken = crypto.randomBytes(32).toString("hex");

    // Store only the SHA-256 hash of the token in the database
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiresMinutes = 20;
    const expiresAt = new Date(Date.now() + expiresMinutes * 60 * 1000);

    await setPasswordResetToken(email, tokenHash, expiresAt);

    // Build the reset URL using the RAW token (included in email link only, never in API response)
    const frontendUrl = (process.env.FRONTEND_URL || process.env.CLIENT_URL || "http://localhost:5173").split(",")[0].trim();
    const resetUrl = `${frontendUrl}?reset_token=${rawToken}`;

    // Attempt email delivery — handle failure gracefully
    const emailResult = await sendPasswordResetEmail({
      toEmail: email,
      username: user.username || "Researcher",
      resetUrl,         // passed to email template only, never logged here
      expiresMinutes
    });

    if (!emailResult.sent) {
      if (emailResult.error === "SMTP_NOT_CONFIGURED") {
        // During development without SMTP — inform the developer in server logs only
        console.warn(
          `[ForgotPassword] SMTP not configured. ` +
          `To test locally, configure SMTP_HOST/SMTP_USER/SMTP_PASS in backend/.env. ` +
          `Token hash stored in DB for: ${email}`
        );
        // Still return generic success to client — do NOT return token or URL
        return res.json(genericResponse);
      }
      // Email send failed for a reason other than missing config
      console.error(`[ForgotPassword] Email delivery failed for ${email}. Error: ${emailResult.error}`);
      // Clear the stored token so it cannot be used without delivery
      await setPasswordResetToken(email, undefined, undefined);
      return res.status(503).json({
        message: "We were unable to send the password reset email. Please try again in a few minutes."
      });
    }

    return res.json(genericResponse);
  } catch (err) {
    console.error("[ForgotPassword] Internal error:", err.message);
    res.status(500).json({ message: "Error processing password reset request. Please try again." });
  }
};

app.post("/api/auth/forgot-password", handleForgotPassword);

// Reset Password — validates hashed token, single-use, bcrypt re-hash
const handleResetPassword = async (req, res) => {
  try {
    const rawToken = req.body.token || req.body.resetToken;
    const password = req.body.password || req.body.newPassword;
    const confirmPassword = req.body.confirmPassword || req.body.confirm_password;

    if (!rawToken || !password) {
      return res.status(400).json({ message: "Reset token and new password are required." });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters long." });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({ message: "Password and Confirm Password do not match." });
    }

    // Hash the received raw token to compare against the stored hash
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

    const user = await findUserByResetToken(tokenHash);
    if (!user) {
      return res.status(400).json({
        message: "This password reset link is invalid, has expired, or has already been used. Please request a new one."
      });
    }

    const hashed = await bcrypt.hash(password, 10);
    await updateUserPassword(user.email, hashed);

    res.json({ message: "success", info: "Your password has been reset successfully. Please sign in with your new password." });
  } catch (err) {
    console.error("[ResetPassword] Internal error:", err.message);
    res.status(500).json({ message: "Error resetting password. Please try again." });
  }
};

app.post("/api/auth/reset-password", handleResetPassword);

// ============================================================================
// USER PROFILE & ACCOUNT MANAGEMENT
// ============================================================================
// Get Profile
app.get(["/api/user/profile", "/dashboard/profile"], auth, async (req, res) => {
  try {
    const user = await fetchData(req.user.email);
    if (!user) return res.status(404).json({ message: "User not found." });

    const profileData = {
      username: user.username,
      name: user.username,
      email: user.email,
      role: user.role || "Researcher",
      documentsCount: (user.documents || []).length,
      createdAt: user.createdAt
    };

    res.json({
      message: "success",
      profile: profileData,
      user: profileData
    });
  } catch (err) {
    console.error("Fetch profile error:", err);
    res.status(500).json({ message: "Error fetching user profile." });
  }
});

// Update Profile (Name & Role)
app.put(["/api/user/profile", "/dashboard/profile"], auth, async (req, res) => {
  try {
    const username = (req.body.username || req.body.name || "").trim();
    const role = req.body.role;
    if (!username) {
      return res.status(400).json({ message: "Full name cannot be empty." });
    }

    const updated = await updateUserProfile(req.user.email, { username, role });
    if (!updated) return res.status(404).json({ message: "User not found." });

    const profileData = {
      username: updated.username,
      name: updated.username,
      email: updated.email,
      role: updated.role
    };

    res.json({
      message: "success",
      profile: profileData,
      user: profileData
    });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ message: "Error updating profile." });
  }
});

// Change Password
app.put(["/api/user/change-password", "/dashboard/change-password"], auth, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current and new password are required." });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ message: "New password must be at least 8 characters long." });
    }

    if (confirmPassword && newPassword !== confirmPassword) {
      return res.status(400).json({ message: "New password and confirm password do not match." });
    }

    const user = await fetchData(req.user.email);
    if (!user) return res.status(404).json({ message: "User not found." });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect." });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await updateUserPassword(user.email, hashed);

    res.json({ message: "success", info: "Password changed successfully." });
  } catch (err) {
    console.error("Change password error:", err);
    res.status(500).json({ message: "Error changing password." });
  }
});

// Delete Account (Safely purges user documents & files from disk)
app.delete(["/api/user/account", "/dashboard/account"], auth, async (req, res) => {
  try {
    const result = await deleteUserAccount(req.user.email);
    if (!result || !result.success) {
      return res.status(404).json({ message: "User account not found." });
    }

    // Safely delete associated files from disk
    if (Array.isArray(result.deletedDocs)) {
      for (const d of result.deletedDocs) {
        if (d.filePath && fs.existsSync(d.filePath)) {
          try {
            fs.unlinkSync(d.filePath);
          } catch (e) {
            console.warn("Failed to delete user file on disk:", e.message);
          }
        }
      }
    }

    res.clearCookie("token");
    res.json({ message: "success", info: "Account and all associated documents deleted successfully." });
  } catch (err) {
    console.error("Delete account error:", err);
    res.status(500).json({ message: "Error deleting user account." });
  }
});

// ============================================================================
// DOCUMENT UPLOAD, STREAMING & MANAGEMENT (WITH USER OWNERSHIP)
// ============================================================================

// Document Upload Route
app.post("/dashboard/upload", auth, (req, res) => {
  upload.single("document")(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Please select an educational document to upload." });
    }

    try {
      const docData = {
        filename: req.file.originalname,
        filePath: req.file.path,
        fileType: req.file.mimetype,
        dateOfUpload: new Date(),
        uploadStatus: "completed",
        analysisStatus: "pending",
        riskScore: null,
        confidence: null,
        result: "pending",
        analysis: null
      };

      const savedDoc = await insert_document_data(req.user.email, docData);

      if (savedDoc) {
        res.status(201).json({
          message: "success",
          document: formatDocumentResponse(savedDoc)
        });
      } else {
        // Clean up temporary file if DB insert fails
        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        res.status(500).json({ message: "Error saving document metadata." });
      }
    } catch (error) {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      console.error("Upload processing error:", error);
      res.status(500).json({ message: "Error processing upload." });
    }
  });
});

// Document Fetching (User Owned)
app.get(["/dashboard/documents", "/dashboard/upload", "/api/dashboard/documents"], auth, async (req, res) => {
  try {
    const documents = await fetch_documents(req.user.email);
    res.json({ message: "success", documents: (documents || []).map(formatDocumentResponse) });
  } catch (err) {
    console.error("Fetch documents error:", err);
    res.status(500).json({ message: "Error fetching documents." });
  }
});

// Get Single Document (Ownership Verified)
app.get(["/dashboard/document/:id", "/api/dashboard/document/:id"], auth, async (req, res) => {
  try {
    const document = await fetch_document(req.user.email, req.params.id);
    if (!document) {
      return res.status(404).json({ message: "Document not found or access denied." });
    }
    res.json({ message: "success", document: formatDocumentResponse(document) });
  } catch (err) {
    console.error("Fetch document error:", err);
    res.status(500).json({ message: "Error fetching document." });
  }
});

// Authenticated Document File Streaming (Never expose raw filesystem path to public)
app.get("/dashboard/document/:id/file", auth, async (req, res) => {
  try {
    const document = await fetch_document(req.user.email, req.params.id);
    if (!document) {
      return res.status(404).json({ message: "Document not found or unauthorized." });
    }

    const absPath = path.resolve(document.filePath);
    if (!absPath.startsWith(path.resolve(uploadsDir)) || !fs.existsSync(absPath)) {
      return res.status(404).json({ message: "Document file not found on disk." });
    }

    res.setHeader("Content-Type", document.fileType || "application/octet-stream");
    res.setHeader("Content-Disposition", `inline; filename="${encodeURIComponent(document.filename)}"`);
    fs.createReadStream(absPath).pipe(res);
  } catch (err) {
    console.error("Stream document error:", err);
    res.status(500).json({ message: "Error streaming document file." });
  }
});

// Dashboard Statistics (Scoped strictly to user)
const handleGetStats = async (req, res) => {
  try {
    const documents = await fetch_documents(req.user.email);
    const statsResult = calculateUserStats(documents);

    if (statsResult.criticalAlert && statsResult.criticalAlert.docRef) {
      statsResult.criticalAlert.document = formatDocumentResponse(statsResult.criticalAlert.docRef);
      delete statsResult.criticalAlert.docRef;
    }
    delete statsResult.distinctDocs;

    res.json({
      message: "success",
      stats: {
        totalAnalyzed: statsResult.totalAnalyzed,
        likelyAuthentic: statsResult.likelyAuthentic,
        suspicious: statsResult.suspicious,
        potentiallyTampered: statsResult.potentiallyTampered,
        unclassified: statsResult.unclassified,
        percentages: statsResult.percentages
      },
      criticalAlert: statsResult.criticalAlert
    });
  } catch (err) {
    console.error("Error calculating dashboard stats:", err);
    res.status(500).json({ message: "Error calculating dashboard statistics: " + err.message });
  }
};

app.get("/dashboard/stats", auth, handleGetStats);
app.get("/api/dashboard/stats", auth, handleGetStats);

// Delete Document (Ownership Enforced)
const handleDeleteDocument = async (req, res) => {
  try {
    const deleted = await delete_document(req.user.email, req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Document not found or unauthorized." });
    }
    if (deleted.filePath && fs.existsSync(deleted.filePath)) {
      try {
        fs.unlinkSync(deleted.filePath);
      } catch (e) {
        console.warn("Could not delete file from disk:", e.message);
      }
    }
    res.json({ message: "success", document: formatDocumentResponse(deleted) });
  } catch (err) {
    console.error("Error deleting document:", err);
    res.status(500).json({ message: "Error deleting document: " + err.message });
  }
};

app.delete("/dashboard/document/:id", auth, handleDeleteDocument);
app.delete("/api/dashboard/document/:id", auth, handleDeleteDocument);

// ============================================================================
// AI SERVICE INTEGRATION & TAMPERING ANALYSIS
// ============================================================================
app.post("/dashboard/analyze/:id", auth, async (req, res) => {
  const docId = req.params.id;
  const userEmail = req.user.email;

  try {
    const document = await fetch_document(userEmail, docId);
    if (!document) {
      return res.status(404).json({ message: "Document not found or unauthorized." });
    }

    // 1. Mark status as processing
    await update_document_status(userEmail, docId, "processing");

    // 2. Call Python FastAPI microservice
    const analysisData = await analyzeDocument(document.filePath, document.filename);

    // 3. Store analysis in MongoDB & mark completed
    const updatedDoc = await update_document_analysis(userEmail, docId, analysisData);

    if (updatedDoc) {
      res.json({
        message: "success",
        document: formatDocumentResponse(updatedDoc),
        analysis: analysisData
      });
    } else {
      await update_document_status(userEmail, docId, "failed");
      res.status(500).json({ message: "Failed to store document analysis results." });
    }
  } catch (err) {
    console.error("AI Analysis error:", err);
    await update_document_status(userEmail, docId, "failed");
    res.status(500).json({ message: "Error running document analysis: " + err.message });
  }
});

// Retrieve Analysis Result (Ownership Verified)
app.get("/dashboard/analysis/:id", auth, async (req, res) => {
  try {
    const document = await fetch_document(req.user.email, req.params.id);
    if (!document) {
      return res.status(404).json({ message: "Document not found or unauthorized." });
    }

    res.json({
      message: "success",
      document: formatDocumentResponse(document),
      analysis: document.analysis || {}
    });
  } catch (err) {
    console.error("Error retrieving analysis:", err);
    res.status(500).json({ message: "Error retrieving document analysis." });
  }
});

// ============================================================================
// FORENSIC PDF AUDIT REPORT GENERATION & DOWNLOAD (AUTHENTICATED)
// ============================================================================
app.get("/dashboard/document/:id/report", auth, async (req, res) => {
  try {
    const document = await fetch_document(req.user.email, req.params.id);
    if (!document) {
      return res.status(404).json({ message: "Document not found or unauthorized." });
    }

    const docName = document.filename || "Document.pdf";
    const reportId = `FRNS-${(document._id ? document._id.toString() : Date.now().toString()).slice(-8).toUpperCase()}`;
    const result = document.result || "pending";
    const riskScore = document.riskScore ?? 0;
    const confidence = document.confidence ?? 0;
    const suspiciousRegions = document.suspiciousRegions || [];
    const ocrList = document.ocr || [];
    const metadata = document.metadata || {};
    const explanation = document.explanation || "No explanation recorded.";
    const recommendation = document.recommendation || "Review document against official source records.";

    const pdf = new PDFDocument({ margin: 40, size: "A4", bufferPages: true });

    const safeFilename = docName.replace(/[^a-zA-Z0-9._-]/g, "_");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="DocuGuard_Forensic_Report_${safeFilename}.pdf"`
    );

    pdf.pipe(res);

    // Header styling
    pdf.fillColor("#0f172a").fontSize(20).font("Helvetica-Bold").text("DOCUGUARD AI FORENSIC AUDIT REPORT", { align: "left" });
    pdf.fillColor("#6366f1").fontSize(10).font("Helvetica-Bold").text("DIGITAL DOCUMENT INTEGRITY & AUTHENTICITY ASSESSMENT", { align: "left" });
    pdf.moveDown(0.5);

    // Meta bar
    pdf.fillColor("#64748b").fontSize(8).font("Helvetica").text(
      `Report ID: ${reportId}   |   Generated: ${new Date().toUTCString()}   |   Auditor: DocuGuard Automated Engine`,
      { align: "left" }
    );
    pdf.strokeColor("#e2e8f0").lineWidth(1).moveTo(40, pdf.y + 4).lineTo(555, pdf.y + 4).stroke();
    pdf.moveDown(1);

    // Section 1: Overview
    pdf.fillColor("#0f172a").fontSize(12).font("Helvetica-Bold").text("1. DOCUMENT SPECIFICATIONS");
    pdf.moveDown(0.3);
    pdf.fontSize(9).font("Helvetica").fillColor("#334155");
    pdf.text(`Filename: ${docName}`);
    pdf.text(`MIME Type: ${document.fileType || metadata.fileType || "application/octet-stream"}`);
    pdf.text(`File Size: ${metadata.fileSize || "N/A"}`);
    pdf.text(`Uploaded On: ${document.dateOfUpload ? new Date(document.dateOfUpload).toLocaleString() : "N/A"}`);
    pdf.text(`SHA-256 Digest: ${metadata.sha256 || "N/A"}`);
    pdf.moveDown(1);

    // Section 2: Executive Verdict
    pdf.fillColor("#0f172a").fontSize(12).font("Helvetica-Bold").text("2. EXECUTIVE VERDICT & RISK ASSESSMENT");
    pdf.moveDown(0.3);

    const isHigh = riskScore >= 55 || (result && result.toLowerCase().includes("tampered"));
    const isMedium = riskScore >= 35 && riskScore < 55;
    const verdictColor = isHigh ? "#e11d48" : isMedium ? "#d97706" : "#059669";
    const verdictTitle = isHigh ? "POTENTIALLY TAMPERED (HIGH RISK)" : isMedium ? "SUSPICIOUS / INCONCLUSIVE (MEDIUM RISK)" : "LIKELY AUTHENTIC (LOW RISK)";

    pdf.fillColor(verdictColor).fontSize(11).font("Helvetica-Bold").text(`Verdict: ${verdictTitle}`);
    pdf.fillColor("#334155").fontSize(9).font("Helvetica");
    pdf.text(`Calculated Risk Score: ${riskScore} / 100   |   Model Reliability Confidence: ${confidence}%`);
    pdf.moveDown(0.3);
    pdf.fillColor("#1e293b").font("Helvetica-Oblique").text(`Summary: ${explanation}`);
    pdf.moveDown(1);

    // Section 3: Forensic Findings
    pdf.fillColor("#0f172a").fontSize(12).font("Helvetica-Bold").text(`3. IDENTIFIED IRREGULARITIES (${suspiciousRegions.length} FLAGGED)`);
    pdf.moveDown(0.3);

    if (suspiciousRegions.length === 0) {
      pdf.fillColor("#059669").fontSize(9).font("Helvetica").text("No localized anomalies exceeded detection thresholds. Visual edge sharpness and text formatting conform to standard baseline patterns.");
      pdf.moveDown(1);
    } else {
      suspiciousRegions.forEach((reg, i) => {
        const num = i + 1;
        pdf.fillColor("#e11d48").fontSize(10).font("Helvetica-Bold").text(`Finding 0${num}: ${reg.label || `Suspicious Region ${num}`}`);
        pdf.fillColor("#334155").fontSize(8.5).font("Helvetica");
        pdf.text(`• What was detected: ${reg.issue || reg.detail || "Visual pattern inconsistency"}`);
        if (reg.whyItMatters) {
          pdf.text(`• Why it matters: ${reg.whyItMatters}`);
        }
        if (reg.evidence) {
          pdf.text(`• Evidence: ${reg.evidence}`);
        }
        if (reg.recommendedAction) {
          pdf.text(`• Action to take: ${reg.recommendedAction}`);
        }
        pdf.text(`• Region coordinates: [x: ${reg.x}, y: ${reg.y}, w: ${reg.width}, h: ${reg.height}] on Page ${reg.page || 1}`);
        pdf.moveDown(0.5);
      });
      pdf.moveDown(0.5);
    }

    // Section 4: Metadata Analysis
    pdf.fillColor("#0f172a").fontSize(12).font("Helvetica-Bold").text("4. STRUCTURAL & METADATA FORENSICS");
    pdf.moveDown(0.3);
    pdf.fontSize(8.5).font("Helvetica").fillColor("#334155");
    pdf.text(`PDF Producer / Tool: ${metadata.pdfProducer || "Not present in the file"}`);
    pdf.text(`Creation Date: ${metadata.creationDate || "Not present in the file"}`);
    pdf.text(`Modification Date: ${metadata.modificationDate || "Not present in the file"}`);
    pdf.text(`PDF Version: ${metadata.pdfVersion || "N/A"}`);
    pdf.text(`Dimensions: ${metadata.dimensions || "N/A"}`);
    pdf.text(`Color Mode: ${metadata.colorMode || "N/A"}`);
    if (metadata.observations && metadata.observations.length > 0) {
      pdf.moveDown(0.3);
      pdf.font("Helvetica-Bold").text("Forensic Observations:");
      pdf.font("Helvetica");
      metadata.observations.forEach((obs) => {
        pdf.text(`- ${obs}`);
      });
    }
    pdf.moveDown(1);

    // Section 5: Extracted Text Excerpts
    if (ocrList && ocrList.length > 0) {
      pdf.fillColor("#0f172a").fontSize(12).font("Helvetica-Bold").text(`5. TEXT PARSING & OCR SUMMARY (${ocrList.length} ELEMENTS EXTRACTED)`);
      pdf.moveDown(0.3);
      pdf.fontSize(8).font("Helvetica").fillColor("#334155");
      const sampleItems = ocrList.slice(0, 15);
      sampleItems.forEach((item) => {
        const flagText = item.suspicious ? " [FLAGGED]" : "";
        pdf.text(`[${item.engine || "OCR"}] ${item.field || "Text"}: "${item.value}" (Conf: ${item.confidence}%)${flagText}`);
      });
      if (ocrList.length > 15) {
        pdf.fillColor("#64748b").text(`... and ${ocrList.length - 15} additional text elements verified.`);
      }
      pdf.moveDown(1);
    }

    // Section 6: Recommended Actions & Disclaimer
    pdf.fillColor("#0f172a").fontSize(12).font("Helvetica-Bold").text("6. AUDITOR RECOMMENDATIONS & DISCLAIMER");
    pdf.moveDown(0.3);
    pdf.fontSize(8.5).font("Helvetica").fillColor("#334155");
    pdf.text(`Recommendation: ${recommendation}`);
    pdf.moveDown(0.5);
    pdf.fillColor("#64748b").fontSize(7.5).font("Helvetica-Oblique").text(
      "DISCLAIMER: DocuGuard AI is an automated digital document risk screening tool. Results are produced by deep learning visual anomaly detection models and multi-engine OCR extraction. Scores represent probabilistic risk assessments and do not replace legal, forensic handwriting, or administrative document certification. All flagged irregularities should be verified with the official issuing institution."
    );

    // Add page numbers on all pages
    const pages = pdf.bufferedPageRange();
    for (let i = 0; i < pages.count; i++) {
      pdf.switchToPage(i);
      pdf.fillColor("#94a3b8").fontSize(7).font("Helvetica").text(
        `Page ${i + 1} of ${pages.count} — DocuGuard AI Confidential Forensic Report`,
        40,
        pdf.page.height - 30,
        { align: "center", width: 515 }
      );
    }

    pdf.end();
  } catch (err) {
    console.error("Error generating forensic PDF report:", err);
    res.status(500).json({ message: "Failed to generate forensic PDF report: " + err.message });
  }
});

// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
  console.error("Unhandled server error:", err);
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || "Internal server error.",
    ...(process.env.NODE_ENV !== "production" ? { stack: err.stack } : {})
  });
});

const PORT = process.env.PORT || 5000;

let server;
if (require.main === module) {
  server = app.listen(PORT, () => {
    console.log(`DocGuard AI Server is running on port ${PORT}`);
  });
}

// Graceful Shutdown Handler
const shutdown = () => {
  console.log("Gracefully stopping DocGuard AI server...");
  if (server) {
    server.close(() => {
      console.log("HTTP server closed.");
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

module.exports = { app, server };

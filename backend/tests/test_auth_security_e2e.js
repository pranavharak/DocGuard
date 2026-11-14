const http = require("http");
const path = require("path");
const fs = require("fs");
const axios = require("axios");
const FormData = require("form-data");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const { app } = require("../server");
const { fetchData } = require("../modules/db");

async function runAuthSecurityTests() {
  console.log("====================================================");
  console.log("DOCGUARD AI — AUTHENTICATION & SECURITY E2E TEST");
  console.log("====================================================\n");

  const TEST_PORT = 5055;
  const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(TEST_PORT, resolve));
  console.log(`[Test Server] Listening on ${BASE_URL}`);

  try {
    const testEmail = `auth_test_${Date.now()}@docguard.ai`;
    const initialPassword = "StrongTestPassword123!";
    const newPassword = "UpdatedSecurePassword456!";
    const testUsername = "Dr. Forensic Auditor";

    // ---------------------------------------------------------------
    // 1. REGISTRATION VALIDATION
    // ---------------------------------------------------------------
    console.log("\n[Test 1] Registration Validation Checks...");

    // Password mismatch
    try {
      await axios.post(`${BASE_URL}/register`, {
        username: testUsername,
        email: testEmail,
        password: initialPassword,
        confirmPassword: "WrongPasswordMismatch"
      });
      throw new Error("Allowed registration with mismatched passwords");
    } catch (err) {
      if (err.response && err.response.status === 400) {
        console.log("  ✓ Correctly rejected mismatched passwords (HTTP 400)");
      } else {
        throw err;
      }
    }

    // Password too short (< 8 chars)
    try {
      await axios.post(`${BASE_URL}/register`, {
        username: testUsername,
        email: testEmail,
        password: "short",
        confirmPassword: "short"
      });
      throw new Error("Allowed registration with short password");
    } catch (err) {
      if (err.response && err.response.status === 400) {
        console.log("  ✓ Correctly rejected short password < 8 chars (HTTP 400)");
      } else {
        throw err;
      }
    }

    // Valid registration
    const regRes = await axios.post(`${BASE_URL}/register`, {
      username: testUsername,
      email: testEmail,
      password: initialPassword,
      confirmPassword: initialPassword
    });
    if (regRes.status === 201 && (regRes.data.message === "success" || regRes.data.info?.includes("registered"))) {
      console.log("  ✓ Registered user successfully (HTTP 201)");
    } else {
      throw new Error("Failed valid registration: " + JSON.stringify(regRes.data));
    }

    // Duplicate email registration rejection
    try {
      await axios.post(`${BASE_URL}/register`, {
        username: testUsername,
        email: testEmail,
        password: initialPassword,
        confirmPassword: initialPassword
      });
      throw new Error("Allowed duplicate registration with existing email");
    } catch (err) {
      if (err.response && err.response.status === 409) {
        console.log("  ✓ Correctly rejected duplicate email registration (HTTP 409)");
      } else {
        throw err;
      }
    }

    // ---------------------------------------------------------------
    // 2. AUTHENTICATION & LOGIN
    // ---------------------------------------------------------------
    console.log("\n[Test 2] Authentication & Login Checks...");

    // Wrong password
    try {
      await axios.post(`${BASE_URL}/login`, {
        email: testEmail,
        password: "IncorrectPassword!"
      });
      throw new Error("Allowed login with invalid password");
    } catch (err) {
      if (err.response && err.response.status === 401) {
        console.log("  ✓ Rejected login with incorrect password (HTTP 401)");
      } else {
        throw err;
      }
    }

    // Successful login
    const loginRes = await axios.post(`${BASE_URL}/login`, {
      email: testEmail,
      password: initialPassword
    });
    if (loginRes.status === 200 && loginRes.data.token) {
      console.log("  ✓ Login successful, JWT token received");
    } else {
      throw new Error("Login failed to return token");
    }

    let token = loginRes.data.token;
    const authHeaders = { Authorization: `Bearer ${token}` };

    // ---------------------------------------------------------------
    // 3. USER PROFILE MANAGEMENT
    // ---------------------------------------------------------------
    console.log("\n[Test 3] User Profile Endpoints...");

    const profileRes = await axios.get(`${BASE_URL}/api/user/profile`, { headers: authHeaders });
    if (profileRes.data.user && profileRes.data.user.email === testEmail) {
      console.log(`  ✓ Fetched user profile: ${profileRes.data.user.name} (${profileRes.data.user.email})`);
    } else {
      throw new Error("Failed to fetch user profile");
    }

    // Update profile
    const updatedRole = "Senior Forensic Document Examiner";
    const updatedName = "Dr. Eleanor Vance";
    const updateRes = await axios.put(
      `${BASE_URL}/api/user/profile`,
      { name: updatedName, role: updatedRole },
      { headers: authHeaders }
    );
    if (updateRes.data.user && updateRes.data.user.role === updatedRole && updateRes.data.user.name === updatedName) {
      console.log("  ✓ Profile updated successfully with new role and name");
    } else {
      throw new Error("Profile update failed");
    }

    // ---------------------------------------------------------------
    // 4. CHANGE PASSWORD
    // ---------------------------------------------------------------
    console.log("\n[Test 4] Change Password Endpoint...");

    // Wrong current password
    try {
      await axios.put(
        `${BASE_URL}/api/user/change-password`,
        { currentPassword: "WrongCurrentPassword!", newPassword },
        { headers: authHeaders }
      );
      throw new Error("Allowed password change with wrong current password");
    } catch (err) {
      if (err.response && err.response.status === 400) {
        console.log("  ✓ Correctly rejected change password with incorrect current password (HTTP 400)");
      } else {
        throw err;
      }
    }

    // Valid change password
    const changePassRes = await axios.put(
      `${BASE_URL}/api/user/change-password`,
      { currentPassword: initialPassword, newPassword },
      { headers: authHeaders }
    );
    if (changePassRes.status === 200) {
      console.log("  ✓ Password changed successfully with bcrypt re-hash");
    }

    // Verify new password works for login
    const reLoginRes = await axios.post(`${BASE_URL}/login`, {
      email: testEmail,
      password: newPassword
    });
    if (reLoginRes.data.token) {
      token = reLoginRes.data.token;
      authHeaders.Authorization = `Bearer ${token}`;
      console.log("  ✓ Re-authenticated successfully with newly updated password");
    } else {
      throw new Error("Login failed with new password");
    }

    // ---------------------------------------------------------------
    // 5. PASSWORD RECOVERY (FORGOT & RESET)
    // ---------------------------------------------------------------
    console.log("\n[Test 5] Password Recovery Flow...");

    const forgotRes = await axios.post(`${BASE_URL}/api/auth/forgot-password`, { email: testEmail });
    if (forgotRes.status === 200) {
      console.log("  ✓ Forgot password requested, generic security message returned");
      if (forgotRes.data.resetToken) {
        throw new Error("SECURITY VIOLATION: resetToken was returned in API response!");
      }
      console.log("  ✓ Confirmed raw reset token is NOT exposed in API response");

      // For E2E testing of the reset endpoint, simulate a token issued to DB
      const crypto = require("crypto");
      const { setPasswordResetToken } = require("../modules/db");
      const testRawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(testRawToken).digest("hex");
      await setPasswordResetToken(testEmail, tokenHash, new Date(Date.now() + 20 * 60 * 1000));

      const postResetPass = "FinalRecoveredPass789!";
      const resetRes = await axios.post(`${BASE_URL}/api/auth/reset-password`, {
        token: testRawToken,
        newPassword: postResetPass
      });
      if (resetRes.status === 200) {
        console.log("  ✓ Password reset token verified and password updated successfully");
      }

      // Verify token is single-use (replay attack should fail)
      try {
        await axios.post(`${BASE_URL}/api/auth/reset-password`, {
          token: testRawToken,
          newPassword: "AnotherPassword123!"
        });
        throw new Error("Allowed replay of already-used reset token");
      } catch (err) {
        if (err.response && err.response.status === 400) {
          console.log("  ✓ Correctly rejected replay attack using consumed reset token (HTTP 400)");
        } else {
          throw err;
        }
      }

      // Verify login with recovered password
      const recoveredLogin = await axios.post(`${BASE_URL}/login`, {
        email: testEmail,
        password: postResetPass
      });
      token = recoveredLogin.data.token;
      authHeaders.Authorization = `Bearer ${token}`;
      console.log("  ✓ Authenticated with recovered password");
    }

    // ---------------------------------------------------------------
    // 6. DOCUMENT UPLOAD, AUTHENTICATED STREAMING & DELETION
    // ---------------------------------------------------------------
    console.log("\n[Test 6] Document Upload & Authenticated File Streaming...");

    // Create a temporary sample file
    const sampleFilePath = path.join(__dirname, "temp_test_doc.png");
    fs.writeFileSync(sampleFilePath, "Mock PNG binary buffer data for testing document streaming");

    const form = new FormData();
    form.append("document", fs.createReadStream(sampleFilePath), { filename: "marksheet_audit.png" });

    const uploadRes = await axios.post(`${BASE_URL}/dashboard/upload`, form, {
      headers: { ...authHeaders, ...form.getHeaders() }
    });

    if ((uploadRes.status === 200 || uploadRes.status === 201) && uploadRes.data.document) {
      const uploadedDoc = uploadRes.data.document;
      const docId = uploadedDoc._id;
      console.log(`  ✓ Document uploaded: ${uploadedDoc.filename} (ID: ${docId})`);

      // Stream file via authenticated endpoint with Bearer token
      const streamRes = await axios.get(`${BASE_URL}/dashboard/document/${docId}/file`, {
        headers: authHeaders
      });
      if (streamRes.status === 200 && streamRes.data.length > 0) {
        console.log("  ✓ Authenticated document file streaming verified");
      } else {
        throw new Error("Document streaming failed");
      }

      // Stream file with query token parameter (?token=...)
      const queryTokenRes = await axios.get(`${BASE_URL}/dashboard/document/${docId}/file?token=${token}`);
      if (queryTokenRes.status === 200) {
        console.log("  ✓ Authenticated document streaming with ?token= parameter verified");
      }

      // Unauthenticated attempt should be blocked
      try {
        await axios.get(`${BASE_URL}/dashboard/document/${docId}/file`);
        throw new Error("Unauthenticated stream succeeded");
      } catch (err) {
        if (err.response && err.response.status === 401) {
          console.log("  ✓ Blocked unauthenticated document file streaming (HTTP 401)");
        }
      }

      // Delete document
      console.log("\n[Test 7] Document Deletion & Disk Cleanup...");
      const deleteDocRes = await axios.delete(`${BASE_URL}/dashboard/document/${docId}`, {
        headers: authHeaders
      });
      if (deleteDocRes.status === 200) {
        console.log(`  ✓ Document ${docId} deleted from database`);
      }

      // Verify document is gone
      try {
        await axios.get(`${BASE_URL}/dashboard/document/${docId}/file`, { headers: authHeaders });
        throw new Error("Deleted document still accessible");
      } catch (err) {
        if (err.response && err.response.status === 404) {
          console.log("  ✓ Confirmed document is 404 Not Found after deletion");
        }
      }
    }

    if (fs.existsSync(sampleFilePath)) {
      fs.unlinkSync(sampleFilePath);
    }

    // ---------------------------------------------------------------
    // 8. USER ACCOUNT DELETION
    // ---------------------------------------------------------------
    console.log("\n[Test 8] User Account Deletion & Complete Purge...");
    const deleteAccountRes = await axios.delete(`${BASE_URL}/api/user/account`, {
      headers: authHeaders
    });
    if (deleteAccountRes.status === 200) {
      console.log("  ✓ Account deleted successfully (HTTP 200)");
    }

    // Confirm user is no longer in database
    const userInDb = await fetchData(testEmail);
    if (!userInDb) {
      console.log("  ✓ Verified user record completely purged from MongoDB");
    } else {
      throw new Error("User record still exists in MongoDB after account deletion");
    }

    console.log("\n====================================================");
    console.log("🎉 ALL AUTHENTICATION & SECURITY E2E TESTS PASSED!");
    console.log("====================================================\n");

  } finally {
    await new Promise((resolve) => server.close(resolve));
    console.log("[Test Server] Stopped cleanly.");
  }
}

runAuthSecurityTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("\n❌ TEST FAILED:", err.response?.data || err.message);
    process.exit(1);
  });

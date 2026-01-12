// utils/encryptPassword.js
import CryptoJS from "crypto-js";

export function encryptPassword(plainPassword) {
  try {
    const secretKey = import.meta.env.VITE_SECRET_KEY;

    if (!plainPassword) {
      throw new Error("Password is required for encryption");
    }

    // Generate a random 16-byte IV
    const iv = CryptoJS.lib.WordArray.random(16);

    // Encrypt using AES-256-CBC
    const encrypted = CryptoJS.AES.encrypt(
      plainPassword,
      CryptoJS.enc.Utf8.parse(secretKey),
      {
        iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      }
    );

    // Convert both IV and encrypted data to Base64 and return in same format
    const encryptedString =
      iv.toString(CryptoJS.enc.Base64) +
      ":" +
      encrypted.ciphertext.toString(CryptoJS.enc.Base64);

    return encryptedString;
  } catch (error) {
    console.error("Password encryption failed:", error);
    return "";
  }
}

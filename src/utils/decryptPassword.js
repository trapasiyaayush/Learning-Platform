// utils/decryptPassword.js
import CryptoJS from "crypto-js";

export function decryptPassword(encryptedPassword) {
  try {
    const secretKey =import.meta.env.VITE_SECRET_KEY ;  


    const [ivBase64, encryptedBase64] = encryptedPassword.split(":");
    if (!ivBase64 || !encryptedBase64) {
      throw new Error("Invalid encrypted password format");
    }

    const iv = CryptoJS.enc.Base64.parse(ivBase64);
    const ciphertext = CryptoJS.enc.Base64.parse(encryptedBase64);

    const decrypted = CryptoJS.AES.decrypt(
      { ciphertext },
      CryptoJS.enc.Utf8.parse(secretKey),
      {
        iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      }
    );

    const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);

    if (!decryptedText) {
      console.error("Password decryption returned empty string");
    }

    return decryptedText;
  } catch (err) {
    console.error("Password decryption failed:", err);
    return "";
  }
}

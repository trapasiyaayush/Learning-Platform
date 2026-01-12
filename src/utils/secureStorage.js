import CryptoJS from "crypto-js";

const SECRET_KEY = import.meta.env.VITE_SECRET_KEY 
// Encrypt data
export const setEncryptedItem = (key, value) => {
  try {
    const encryptedValue = CryptoJS.AES.encrypt(
      JSON.stringify(value),
      SECRET_KEY
    ).toString();
    localStorage.setItem(key, encryptedValue);
  } catch (error) {
    console.error("Encryption error:", error);
  }
};

// Decrypt data 
export const getDecryptedItem = (key) => {
  try {
    const encryptedValue = localStorage.getItem(key);
    if (!encryptedValue) return null;
    const bytes = CryptoJS.AES.decrypt(encryptedValue, SECRET_KEY);
    const decryptedValue = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    return decryptedValue;
  } catch (error) {
    console.error("Decryption error:", error);
    return null;
  }
};

// Remove item securely
export const removeItem = (key) => {
  localStorage.removeItem(key);
};

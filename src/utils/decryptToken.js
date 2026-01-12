import CryptoJS from "crypto-js";

 function decryptToken(encryptedText) {
  console.log('encryptedText: ', encryptedText);
  const secretKey = "tOps3cR3Tk3YThatIs32LaTt3RshasWS";
  const [ivBase64, dataBase64] = encryptedText.split(":");

  if (!ivBase64 || !dataBase64) throw new Error("Invalid encrypted text format");

  const iv = CryptoJS.enc.Base64.parse(ivBase64);
  const encrypted = CryptoJS.enc.Base64.parse(dataBase64);

  const decrypted = CryptoJS.AES.decrypt(
    { ciphertext: encrypted },
    CryptoJS.enc.Utf8.parse(secretKey),
    {
      iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }
  );

  const text = decrypted.toString(CryptoJS.enc.Utf8);
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}


export default decryptToken
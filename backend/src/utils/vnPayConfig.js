import crypto from "crypto";
import qs from "qs";

export const sortObject = (obj) => {
  let sorted = {};
  let str = Object.keys(obj).map(key => encodeURIComponent(key)).sort();
  for (let key of str) {
    sorted[key] = encodeURIComponent(obj[key]).replace(/%20/g, "+");
  }
  return sorted;
};

export const verifyVnPaySignature = (vnp_Params, secureHash) => {
  const secretKey = process.env.VNP_HASHSECRET; // Lấy từ .env
  let sortedParams = sortObject(vnp_Params);
  let signData = qs.stringify(sortedParams, { encode: false });
  let hmac = crypto.createHmac("sha512", secretKey);
  let signed = hmac.update(new Buffer.from(signData, "utf-8")).digest("hex");
  return secureHash === signed;
};
const crypto = require("node:crypto");

const API_BASE_URL = "https://api.paystack.co";

function getTestSecretKey() {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (typeof secretKey !== "string" || !secretKey.startsWith("sk_test_")) {
    const error = new Error("Paystack test mode is not configured. Set PAYSTACK_SECRET_KEY to a test secret key.");
    error.code = "PAYSTACK_NOT_CONFIGURED";
    throw error;
  }
  return secretKey;
}

async function request(path, options = {}) {
  const secretKey = getTestSecretKey();
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method || "GET",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    console.error("Paystack request failed:", error.message);
    const requestError = new Error("Could not reach Paystack. Please try again.");
    requestError.code = "PAYSTACK_UNAVAILABLE";
    throw requestError;
  }

  let result;
  try {
    result = await response.json();
  } catch (error) {
    console.error("Paystack returned an unreadable response:", error.message);
    const responseError = new Error("Paystack returned an invalid response.");
    responseError.code = "PAYSTACK_INVALID_RESPONSE";
    throw responseError;
  }
  if (!response.ok || result.status !== true) {
    console.error("Paystack rejected a request:", result.message || response.status);
    const providerError = new Error("Paystack could not process the request. Check the test key and try again.");
    providerError.code = "PAYSTACK_REQUEST_REJECTED";
    throw providerError;
  }
  return result.data;
}

function initializeTransaction(payload) {
  return request("/transaction/initialize", { method: "POST", body: payload });
}

function verifyTransaction(reference) {
  return request(`/transaction/verify/${encodeURIComponent(reference)}`);
}

function verifyWebhookSignature(rawBody, signature) {
  const secretKey = getTestSecretKey();
  if (
    !Buffer.isBuffer(rawBody)
    || typeof signature !== "string"
    || !/^[a-f\d]{128}$/i.test(signature)
  ) {
    return false;
  }
  const expected = crypto.createHmac("sha512", secretKey).update(rawBody).digest();
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && crypto.timingSafeEqual(received, expected);
}

module.exports = {
  getTestSecretKey,
  initializeTransaction,
  verifyTransaction,
  verifyWebhookSignature,
};

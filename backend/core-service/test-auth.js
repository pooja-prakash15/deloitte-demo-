const jwt = require("jsonwebtoken");

const secret1 = "this_is_a_very_secure_secret_key_for_eventzen";
const secret2 = "ThisIsA_VeryStrongJWT_Secret_Key_1234567890";

async function run() {
  const payload = {
    name: "Test User",
    email: "test-" + Date.now() + "@example.com",
    password: "password123",
    role: "CUSTOMER"
  };
  
  // register
  await fetch("http://localhost:8081/api/auth/register", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(payload)
  });
  
  // login
  const loginRes = await fetch("http://localhost:8081/api/auth/login", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({email: payload.email, password: "password123"})
  });
  const data = await loginRes.json();
  const token = data.token;
  
  if (!token) {
    console.log("No token in response:", data);
    return;
  }
  
  console.log("Got token:", token.substring(0, 20) + "...");
  
  try {
    jwt.verify(token, secret1, { issuer: "eventzen-auth" });
    console.log("Verified with secret1!");
  } catch (e) {
    console.log("Failed secret1:", e.message);
  }
  
  try {
    jwt.verify(token, secret2, { issuer: "eventzen-auth" });
    console.log("Verified with secret2!");
  } catch (e) {
    console.log("Failed secret2:", e.message);
  }
}

run();

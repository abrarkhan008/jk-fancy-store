// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { Phone, Lock } from "lucide-react";
// import Input from "../components/Input";
// import Button from "../components/Button";
// import { auth } from "../firebase/config";
// import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";

// const Login = () => {
//   const navigate = useNavigate();
//   const [step, setStep] = useState("phone"); // 'phone' or 'otp'
//   const [phoneNumber, setPhoneNumber] = useState("");
//   const [otp, setOtp] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [confirmationResult, setConfirmationResult] = useState(null);

//   // Initialize reCAPTCHA
//   const setupRecaptcha = () => {
//     if (!window.recaptchaVerifier) {
//       window.recaptchaVerifier = new RecaptchaVerifier(
//         auth,
//         "recaptcha-container",
//         {
//           size: "invisible",
//           callback: () => {
//             // reCAPTCHA solved
//           },
//         }
//       );
//     }
//   };

//   // Send OTP
//   const handleSendOTP = async (e) => {
//     e.preventDefault();
//     setError("");

//     if (phoneNumber.length !== 10) {
//       setError("Please enter a valid 10-digit phone number");
//       return;
//     }

//     setLoading(true);

//     try {
//       setupRecaptcha();
//       const appVerifier = window.recaptchaVerifier;
//       const formattedPhone = `+91${phoneNumber}`;

//       const confirmation = await signInWithPhoneNumber(
//         auth,
//         formattedPhone,
//         appVerifier
//       );

//       setConfirmationResult(confirmation);
//       setStep("otp");
//       setLoading(false);
//     } catch (error) {
//       console.error("Error sending OTP:", error);
//       setError("Failed to send OTP. Please try again.");
//       setLoading(false);
//     }
//   };

//   // Verify OTP
//   const handleVerifyOTP = async (e) => {
//     e.preventDefault();
//     setError("");

//     if (otp.length !== 6) {
//       setError("Please enter a valid 6-digit OTP");
//       return;
//     }

//     setLoading(true);

//     try {
//       await confirmationResult.confirm(otp);
//       navigate("/");
//     } catch (error) {
//       console.error("Error verifying OTP:", error);
//       setError("Invalid OTP. Please try again.");
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 flex items-center justify-center p-4">
//       <div className="w-full max-w-md">
//         {/* Logo */}
//         <div className="text-center mb-8">
//           <div className="inline-block w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-xl mb-4">
//             <span className="text-primary-600 font-bold text-3xl">JK</span>
//           </div>
//           <h1 className="text-white text-3xl font-bold mb-2">JK Fancy Store</h1>
//           <p className="text-primary-200">Admin Panel Login</p>
//         </div>

//         {/* Login Card */}
//         <div className="bg-white rounded-2xl shadow-2xl p-8">
//           {step === "phone" ? (
//             <form onSubmit={handleSendOTP}>
//               <h2 className="text-2xl font-bold text-gray-800 mb-2">
//                 Welcome Back!
//               </h2>
//               <p className="text-gray-600 mb-6">
//                 Enter your phone number to continue
//               </p>

//               <Input
//                 label="Phone Number"
//                 type="tel"
//                 value={phoneNumber}
//                 onChange={(e) =>
//                   setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10))
//                 }
//                 placeholder="Enter 10-digit mobile number"
//                 icon={Phone}
//                 required
//                 error={error}
//                 maxLength={10}
//               />

//               <Button
//                 type="submit"
//                 fullWidth
//                 loading={loading}
//                 className="mt-6"
//               >
//                 Send OTP
//               </Button>
//             </form>
//           ) : (
//             <form onSubmit={handleVerifyOTP}>
//               <h2 className="text-2xl font-bold text-gray-800 mb-2">
//                 Enter OTP
//               </h2>
//               <p className="text-gray-600 mb-6">
//                 We've sent a code to +91 {phoneNumber}
//               </p>

//               <Input
//                 label="OTP Code"
//                 type="tel"
//                 value={otp}
//                 onChange={(e) =>
//                   setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
//                 }
//                 placeholder="Enter 6-digit OTP"
//                 icon={Lock}
//                 required
//                 error={error}
//                 maxLength={6}
//               />

//               <Button
//                 type="submit"
//                 fullWidth
//                 loading={loading}
//                 className="mt-6"
//               >
//                 Verify OTP
//               </Button>

//               <button
//                 type="button"
//                 onClick={() => {
//                   setStep("phone");
//                   setOtp("");
//                   setError("");
//                 }}
//                 className="w-full mt-4 text-primary-600 hover:text-primary-700 font-medium"
//               >
//                 Change Phone Number
//               </button>
//             </form>
//           )}

//           {/* reCAPTCHA container */}
//           <div id="recaptcha-container"></div>

//           <p className="text-center text-sm text-gray-500 mt-6">
//             By continuing, you agree to our Terms & Privacy Policy
//           </p>
//         </div>

//         <p className="text-center text-primary-100 mt-6 text-sm">
//           © 2023 JK Fancy Store. All rights reserved.
//         </p>
//       </div>
//     </div>
//   );
// };

// export default Login;
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Phone, Lock } from "lucide-react";
import Input from "../components/Input";
import Button from "../components/Button";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/config";

const Login = () => {
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (phone.length !== 10) {
      setError("Enter valid 10 digit phone number");
      return;
    }

    setLoading(true);

    try {
      const ref = doc(db, "users", phone);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        setError("User not found");
        setLoading(false);
        return;
      }

      if (snap.data().password !== password) {
        setError("Wrong password");
        setLoading(false);
        return;
      }

      // Store user data in localStorage
      const userData = {
        phone,
        role: snap.data().role,
        name: snap.data().name || phone,
      };
      localStorage.setItem("jk_user", JSON.stringify(userData));

      // Navigate based on role
      if (snap.data().role === "admin") {
        navigate("/admin");
      } else {
        navigate("/staff");
      }
    } catch (err) {
      console.error(err);
      setError("Login failed");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-600 via-green-700 to-green-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-block w-32 h-32 mb-4">
            <img
              src="/logo.png"
              alt="JK Fancy Store"
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-white text-3xl font-bold mb-2">JK Fancy Store</h1>
          <p className="text-green-200">Admin Panel Login</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Phone Number"
              type="tel"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
              }
              placeholder="Enter 10-digit mobile number"
              icon={Phone}
              required
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              icon={Lock}
              required
            />

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <Button type="submit" fullWidth loading={loading}>
              Login
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Don't have an account?{" "}
            <span
              className="text-green-600 cursor-pointer font-medium hover:underline"
              onClick={() => navigate("/register")}
            >
              Register
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;

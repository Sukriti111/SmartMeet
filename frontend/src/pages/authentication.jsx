import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import { TextField, Button, CircularProgress } from "@mui/material";
import { GoogleLogin } from '@react-oauth/google';
import styles from "../styles/auth.module.css";

export default function Authentication() {
  const navigate = useNavigate();
  const { handleLogin, handleRegister, handleGoogleLogin } = useContext(AuthContext);
  const [formType, setFormType] = useState("login");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    setError("");
    if (!username.trim() || !password.trim()) {
      return setError("Username and password are required.");
    }
    if (formType === "register" && !name.trim()) {
      return setError("Full name is required.");
    }

    setIsLoading(true);
    try {
      if (formType === "login") {
        await handleLogin(username, password);
      } else {
        await handleRegister(name, username, password);
        setFormType("login");
        setError("Registration successful! Please log in.");
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container} style={pageLayoutStyles}>
      {/* Auth Form Card */}
      <div className={styles.card} style={authCardStyles}>
        <h2 className={styles.title}>SmartMeet</h2>
        <p className={styles.subtitle}>Secure access to your meetings</p>

        <div className={styles.toggleContainer}>
          <button
            className={`${styles.toggleButton} ${formType === "login" ? styles.active : ""}`}
            onClick={() => { setFormType("login"); setError(""); }}
          >
            Login
          </button>
          <button
            className={`${styles.toggleButton} ${formType === "register" ? styles.active : ""}`}
            onClick={() => { setFormType("register"); setError(""); }}
          >
            Register
          </button>
        </div>

        <div className={styles.formBox}>
          {formType === "register" && (
            <TextField
              fullWidth
              variant="outlined"
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              sx={textFieldStyles}
            />
          )}

          <TextField
            fullWidth
            variant="outlined"
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            sx={textFieldStyles}
          />

          <TextField
            fullWidth
            variant="outlined"
            type="password"
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            sx={textFieldStyles}
          />
        </div>

        {error && <div className={error.includes("successful") ? styles.successMsg : styles.errorMsg}>{error}</div>}

        <Button 
          variant="contained" 
          fullWidth
          disabled={isLoading}
          onClick={handleSubmit}
          sx={{
            backgroundColor: "var(--dusty-mauve)",
            color: "black",
            padding: "12px",
            fontSize: "16px",
            fontWeight: 700,
            borderRadius: "12px",
            textTransform: "none",
            marginBottom: "16px",
            "&:hover": { backgroundColor: "var(--warm-beige)" },
            "&.Mui-disabled": { backgroundColor: "var(--soft-slate)", color: "var(--muted-text)" }
          }}
        >
          {isLoading ? <CircularProgress size={24} color="inherit" /> : (formType === "login" ? "Login" : "Register")}
        </Button>

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
          <GoogleLogin
            onSuccess={(credentialResponse) => {
              handleGoogleLogin(credentialResponse.credential)
                .catch(err => setError(err.response?.data?.message || err.message || "Google Sign-In failed"));
            }}
            onError={() => {
              setError("Google Sign-In was unsuccessful.");
            }}
            theme="filled_black"
            text={formType === "login" ? "signin_with" : "signup_with"}
            shape="pill"
          />
        </div>

        <p className={styles.backText} onClick={() => navigate("/")}>
          ← Back to Home
        </p>
      </div>
    </div>
  );
}

const textFieldStyles = {
  marginBottom: "20px",
  input: { color: "var(--warm-beige)" },
  label: { color: "var(--muted-text)" },
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    '& fieldset': { borderColor: 'var(--soft-slate)' },
    '&:hover fieldset': { borderColor: 'var(--warm-beige)' },
    '&.Mui-focused fieldset': { borderColor: 'var(--dusty-mauve)' },
  },
};

const pageLayoutStyles = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '100vh',
  padding: '20px',
  boxSizing: 'border-box'
};

const authCardStyles = {
  flex: '1 1 400px',
  maxWidth: '450px',
  margin: 0,
  display: 'flex',
  flexDirection: 'column'
};
import React from "react";
import { useNavigate } from "react-router-dom";
import { Button, TextField } from "@mui/material";
import MicOffIcon from '@mui/icons-material/MicOff';
import styles from "../styles/landing.module.css";

export default function Landing() {
  const navigate = useNavigate();
  const [meetingCode, setMeetingCode] = React.useState("");
  const [guestName, setGuestName] = React.useState("");

  const token = localStorage.getItem("token");
  const userName = localStorage.getItem("name") || localStorage.getItem("username") || "User";

  const handleGuestJoin = () => {
    if (meetingCode.trim()) {
      if (guestName.trim()) {
          sessionStorage.setItem("guestName", guestName.trim());
      } else {
          sessionStorage.removeItem("guestName");
      }
      navigate(`/room/${meetingCode.trim().toUpperCase()}`);
    } else {
      alert("Please enter a valid meeting code.");
    }
  };

  return (
    <div className={styles.container}>

      <nav className={styles.navbar}>
        <div className={styles.logo}>SmartMeet</div>

        <div className={styles.navRight}>
          {token ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <Button onClick={() => navigate("/history")} sx={{ color: "var(--warm-beige)", fontWeight: 700, textTransform: 'none', fontSize: '16px' }}>History</Button>
              <span style={{ color: "var(--warm-beige)", fontWeight: 700, fontSize: '16px' }}>{userName}</span>
              <Button 
                variant="contained"
                onClick={() => navigate("/home")}
                sx={{ 
                    background: "linear-gradient(135deg, var(--dusty-mauve) 0%, #6366f1 100%)", 
                    color: "#ffffff", 
                    fontWeight: 700, 
                    borderRadius: "14px",
                    padding: "8px 24px",
                    textTransform: 'none',
                    fontSize: '15px',
                    boxShadow: "0 4px 12px rgba(79, 70, 229, 0.3)",
                    "&:hover": { background: "linear-gradient(135deg, var(--dusty-mauve-hover) 0%, #4f46e5 100%)", transform: "translateY(-1px)", boxShadow: "0 6px 16px rgba(79, 70, 229, 0.4)" },
                    transition: "all 0.2s"
                }}
              >
                Dashboard
              </Button>
            </div>
          ) : (
            <>
              <Button 
                onClick={() => navigate("/auth")}
                sx={{ color: "var(--muted-text)", fontWeight: 700, textTransform: 'none', fontSize: '16px' }}
              >
                Login
              </Button>
              <Button 
                variant="contained"
                onClick={() => navigate("/auth")}
                sx={{ 
                    background: "linear-gradient(135deg, var(--dusty-mauve) 0%, #6366f1 100%)", 
                    color: "#ffffff", 
                    fontWeight: 700, 
                    borderRadius: "14px",
                    padding: "8px 24px",
                    textTransform: 'none',
                    fontSize: '15px',
                    boxShadow: "0 4px 12px rgba(79, 70, 229, 0.3)",
                    "&:hover": { background: "linear-gradient(135deg, var(--dusty-mauve-hover) 0%, #4f46e5 100%)", transform: "translateY(-1px)", boxShadow: "0 6px 16px rgba(79, 70, 229, 0.4)" },
                    transition: "all 0.2s"
                }}
              >
                Register
              </Button>
            </>
          )}
        </div>
      </nav>

     
      <section className={styles.hero}>
        <div className={styles.heroLeft}>
          {token ? (
            <h1 style={{ fontSize: '3.5rem', lineHeight: '1.2' }}>
              Welcome back, <br />
              <span style={{ color: 'var(--dusty-mauve)' }}>{userName}</span>!
            </h1>
          ) : (
            <h1>
              Talk. Share. Collaborate.
            </h1>
          )}
          <p>
            SmartMeet makes it effortless to start conversations, share ideas, and stay connected — without distractions.
          </p>

          <div className={styles.heroButtons} style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
            {!token && (
              <TextField 
                  value={guestName}
                  onChange={e => setGuestName(e.target.value)} 
                  placeholder="Your Name (Optional)"
                  variant="outlined"
                  sx={{
                      flex: 1,
                      minWidth: '160px',
                      input: { color: "var(--warm-beige)", fontWeight: 600, padding: "16.5px 20px" },
                      '& .MuiOutlinedInput-root': {
                          borderRadius: '16px',
                          backgroundColor: 'var(--input-bg, rgba(255,255,255,0.05))',
                          '& fieldset': { borderColor: 'var(--border-color, rgba(255,255,255,0.2))', borderWidth: '2px' },
                          '&:hover fieldset': { borderColor: 'var(--muted-text, rgba(255,255,255,0.4))' },
                          '&.Mui-focused fieldset': { borderColor: 'var(--dusty-mauve, #6366f1)' },
                          transition: 'all 0.2s'
                      },
                  }}
              />
            )}
            <TextField 
                value={meetingCode}
                onChange={e => setMeetingCode(e.target.value)} 
                placeholder="Enter meeting code"
                variant="outlined"
                sx={{
                    flex: 1,
                    minWidth: '220px',
                    input: { color: "var(--warm-beige)", fontWeight: 600, padding: "16.5px 20px" },
                    '& .MuiOutlinedInput-root': {
                        borderRadius: '16px',
                        backgroundColor: 'var(--input-bg, rgba(255,255,255,0.05))',
                        '& fieldset': { borderColor: 'var(--border-color, rgba(255,255,255,0.2))', borderWidth: '2px' },
                        '&:hover fieldset': { borderColor: 'var(--muted-text, rgba(255,255,255,0.4))' },
                        '&.Mui-focused fieldset': { borderColor: 'var(--dusty-mauve, #6366f1)' },
                        transition: 'all 0.2s'
                    },
                }}
            />
            <Button 
              variant="contained"
              onClick={handleGuestJoin}
              sx={{ 
                  background: "linear-gradient(135deg, var(--dusty-mauve) 0%, #6366f1 100%)", 
                  color: "#ffffff", 
                  fontWeight: 800, 
                  borderRadius: "16px",
                  padding: "0 32px",
                  height: "56px",
                  fontSize: "16px",
                  textTransform: 'none',
                  boxShadow: "0 8px 20px rgba(79, 70, 229, 0.3)",
                  "&:hover": { background: "linear-gradient(135deg, var(--dusty-mauve-hover) 0%, #4f46e5 100%)", transform: "translateY(-2px)", boxShadow: "0 12px 25px rgba(79, 70, 229, 0.4)" },
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
              }}
            >
              Join as Guest
            </Button>
            <Button 
              variant="outlined"
              onClick={() => document.getElementById("features").scrollIntoView({ behavior: "smooth" })}
              sx={{ 
                  borderColor: "var(--border-color)", 
                  borderWidth: "2px",
                  color: "var(--warm-beige)",
                  fontWeight: 700, 
                  borderRadius: "16px",
                  padding: "0 32px",
                  height: "56px",
                  fontSize: "16px",
                  textTransform: 'none',
                  backgroundColor: "var(--layer-bg)",
                  "&:hover": { borderColor: "var(--dusty-mauve)", color: "var(--dusty-mauve)", backgroundColor: "transparent", transform: "translateY(-2px)" },
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
              }}
            >
              Learn More
            </Button>
          </div>
        </div>

        <div className={styles.heroRight}>
             <div className={styles.videoGridPreview}>
                  <div className={styles.videoTile}>
                      <div className={`${styles.mockAvatarBig} ${styles.avatar1}`}>S</div>
                      <div className={styles.mockOverlay}>
                          <span className={styles.mockName}>Shana Poudel</span>
                          <div className={styles.micOff}><MicOffIcon sx={{ fontSize: 16 }} /></div>
                      </div>
                  </div>
                  <div className={`${styles.videoTile} ${styles.activeSpeaker}`}>
                      <div className={`${styles.mockAvatarBig} ${styles.avatar2}`}>M</div>
                      <div className={styles.mockOverlay}>
                          <span className={styles.mockName}>Mishal Raut</span>
                      </div>
                  </div>
                  <div className={styles.videoTile}>
                      <div className={`${styles.mockAvatarBig} ${styles.avatar3}`}>A</div>
                      <div className={styles.mockOverlay}>
                          <span className={styles.mockName}>Alena Khan</span>
                          <div className={styles.micOff}><MicOffIcon sx={{ fontSize: 16 }} /></div>
                      </div>
                  </div>
                  <div className={styles.videoTile}>
                      <div className={`${styles.mockAvatarBig} ${styles.avatar4}`}>R</div>
                      <div className={styles.mockOverlay}>
                          <span className={styles.mockName}>Rakshya Wagle.</span>
                          <div className={styles.micOff}><MicOffIcon sx={{ fontSize: 16 }} /></div>
                      </div>
                  </div>
             </div>
        </div>
      </section>

      
      <section id="features" className={styles.features}>
        <h2>Built for Modern Collaboration</h2>
        <div className={styles.featureGrid}>
          <div className={styles.featureCard}>
            <h3>Peer-to-Peer WebRTC</h3>
            <p>Secure direct video streaming without third-party relay servers.</p>
          </div>
          <div className={styles.featureCard}>
            <h3>Scalable Architecture</h3>
            <p>Designed to support multiple participants with optimized signaling.</p>
          </div>
          <div className={styles.featureCard}>
            <h3>High Performance</h3>
            <p>Low-latency video and audio for seamless real-time interaction.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
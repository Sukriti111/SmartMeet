import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, IconButton, TextField, Box } from '@mui/material';
import RestoreIcon from '@mui/icons-material/Restore';
import MicOffIcon from '@mui/icons-material/MicOff';
import { AuthContext } from '../contexts/AuthContext';
import withAuth from '../utils/withAuth';
import styles from '../styles/home.module.css';
import axios from 'axios';
import server from '../environment';

function HomeComponent() {
    let navigate = useNavigate();
    const [meetingCode, setMeetingCode] = useState("");
    const [isJoining, setIsJoining] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [joinError, setJoinError] = useState("");
    const { addToUserHistory } = useContext(AuthContext);

    let handleCreateMeeting = async () => {
        setIsCreating(true);
        setJoinError("");
        try {
            const token = localStorage.getItem("token") || "";
            const userName = localStorage.getItem("name") || localStorage.getItem("username") || "User";
            const res = await axios.post(`${server}/api/v1/meetings/create`, { token });
            const generatedCode = res.data.meetingCode;
            await addToUserHistory(generatedCode);
            navigate(`/room/${generatedCode}`);
        } catch (err) {
            console.error(err);
            setJoinError("Failed to create a meeting.");
        } finally {
            setIsCreating(false);
        }
    }

    let handleJoinVideoCall = async () => {
        if (!meetingCode.trim()) return setJoinError("Please enter a meeting code.");
        setIsJoining(true);
        setJoinError("");
        try {
            const inputCode = meetingCode.trim().toUpperCase();
            const token = localStorage.getItem("token") || "";
            const res = await axios.post(`${server}/api/v1/meetings/validate`, { code: inputCode, token });
            
            if (res.data && res.data.valid) {
                await addToUserHistory(inputCode);
                navigate(`/room/${inputCode}`);
            } else {
                throw new Error("Invalid meeting code.");
            }
        } catch (err) {
            console.error(err);
            setJoinError(err.response?.data?.message || "Invalid meeting code. Please check and try again.");
        } finally {
            setIsJoining(false);
        }
    }

    return (
        <div className={styles.container}>
            <div className={styles.navBar}>
                <div className={styles.logoContainer}>
                    <h2 className={styles.logoText}>SmartMeet</h2>
                </div>

                <div className={styles.navRight}>
                    <div className={styles.navItem}>
                        <IconButton 
                            onClick={() => navigate("/history")}
                            sx={{ color: "var(--warm-beige)" }}
                        >
                            <RestoreIcon />
                        </IconButton>
                        <p>History</p>
                    </div>

                    <Button 
                        onClick={() => {
                            navigate("/settings");
                        }}
                        variant="outlined"
                        sx={{
                            color: "var(--warm-beige)",
                            borderColor: "var(--border-color)",
                            textTransform: 'none',
                            fontWeight: 600,
                            borderRadius: '12px',
                            padding: '10px 24px',
                            backgroundColor: 'var(--panel-bg)',
                            backdropFilter: 'blur(10px)',
                            "&:hover": {
                                borderColor: "var(--dusty-mauve)",
                                backgroundColor: "var(--layer-bg)",
                                transform: "translateY(-1px)"
                            },
                            transition: "all 0.2s"
                        }}
                    >
                        Settings
                    </Button>
                </div>
            </div>

            <div className={styles.meetContainer}>
                <div className={styles.leftPanel}>
                    {localStorage.getItem("token") ? (
                        <h1 className={styles.heroHeading} style={{ fontSize: '3rem' }}>
                            Welcome back, <br />
                            <span style={{ color: 'var(--dusty-mauve)' }}>{localStorage.getItem("name") || localStorage.getItem("username") || "User"}</span>
                        </h1>
                    ) : (
                        <h1 className={styles.heroHeading}>
                            Talk. Share. Collaborate.
                        </h1>
                    )}
                    <p className={styles.heroSubtext}>
                        SmartMeet makes it effortless to start conversations, share ideas, and stay connected — without distractions.
                    </p>

                    <div className={styles.actionBox}>
                        <Button 
                            onClick={handleCreateMeeting} 
                            variant='contained'
                            size="large"
                            fullWidth
                            disabled={isCreating}
                            sx={{
                                background: "linear-gradient(135deg, var(--dusty-mauve) 0%, #6366f1 100%)",
                                color: "#ffffff",
                                fontWeight: 800,
                                fontSize: "17px",
                                textTransform: 'none',
                                borderRadius: '12px',
                                height: '64px',
                                boxShadow: "0 8px 24px -6px rgba(79, 70, 229, 0.6), inset 0 1px 2px rgba(255,255,255,0.2)",
                                "&:hover": { 
                                    background: "linear-gradient(135deg, var(--dusty-mauve-hover) 0%, #4f46e5 100%)",
                                    transform: "translateY(-2px) scale(1.01)", 
                                    boxShadow: "0 14px 30px -6px rgba(79, 70, 229, 0.7), inset 0 1px 2px rgba(255,255,255,0.3)" 
                                },
                                "&.Mui-disabled": { background: "var(--soft-slate)", color: "var(--muted-text)", boxShadow: "none" },
                                transition: "all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)"
                            }}
                        >
                            {isCreating ? "Creating..." : "Start a New Meeting"}
                        </Button>

                        <div className={styles.divider}>
                             <span>OR JOIN WITH CODE</span>
                        </div>

                        <div className={styles.joinContainer}>
                            <TextField 
                                value={meetingCode}
                                onChange={e => setMeetingCode(e.target.value)} 
                                placeholder="Enter code (e.g., ABC-123)"
                                variant="outlined"
                                fullWidth
                                error={!!joinError}
                                helperText={joinError}
                                FormHelperTextProps={{ sx: { position: 'absolute', bottom: '-24px', marginLeft: 0 } }}
                                sx={{
                                    input: { color: "var(--warm-beige)", fontWeight: 600, padding: "18px 20px" },
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '12px',
                                        backgroundColor: 'var(--input-bg)',
                                        '& fieldset': { borderColor: 'var(--border-color)', borderWidth: '2px' },
                                        '&:hover fieldset': { borderColor: 'var(--muted-text)' },
                                        '&.Mui-focused fieldset': { borderColor: 'var(--dusty-mauve)' },
                                        transition: 'all 0.2s'
                                    },
                                }}
                            />
                            <Button 
                                onClick={handleJoinVideoCall} 
                                variant='outlined'
                                disabled={isJoining}
                                sx={{
                                    borderColor: "var(--border-color)",
                                    borderWidth: "2px",
                                    color: "var(--warm-beige)",
                                    fontWeight: 800,
                                    fontSize: "16px",
                                    textTransform: 'none',
                                    borderRadius: '12px',
                                    padding: "0 36px",
                                    height: '62px',
                                    flexShrink: 0,
                                    backgroundColor: "var(--layer-bg)",
                                    "&:hover": { 
                                        borderColor: "var(--dusty-mauve)", 
                                        color: "var(--dusty-mauve)", 
                                        backgroundColor: "transparent", 
                                        transform: "translateY(-2px)",
                                        boxShadow: "0 8px 20px -8px rgba(79, 70, 229, 0.4)"
                                    },
                                    transition: "all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)"
                                }}
                            >
                                {isJoining ? "..." : "Join"}
                            </Button>
                        </div>
                    </div>
                </div>
                
                <div className={styles.rightPanel}>
                    <div className={styles.videoGridPreview}>
                        <div className={styles.videoTile}>
                            <div className={`${styles.mockAvatarBig} ${styles.avatar1}`}>S</div>
                            <div className={styles.mockOverlay}>
                                <span className={styles.mockName}>Sahana Poudel</span>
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
                                <span className={styles.mockName}>Rakshya Wagle</span>
                                <div className={styles.micOff}><MicOffIcon sx={{ fontSize: 16 }} /></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default withAuth(HomeComponent);
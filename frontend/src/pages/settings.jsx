import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
    Box, Typography, IconButton, Card, CardContent, Button, Avatar, Divider, Switch, FormControlLabel, TextField, Alert, CircularProgress, Collapse, InputAdornment 
} from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import PaletteIcon from '@mui/icons-material/Palette';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import LockIcon from '@mui/icons-material/Lock';
import SettingsIcon from '@mui/icons-material/Settings';
import NotificationsIcon from '@mui/icons-material/Notifications';
import MicIcon from '@mui/icons-material/Mic';
import VideocamIcon from '@mui/icons-material/Videocam';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

export default function Settings() {
    const { getUserProfile, updateUserProfile } = useContext(AuthContext);
    const [profile, setProfile] = useState({ name: '', username: '' });
    
    // Form fields
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    // Password visibility state
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    
    // Status
    const [loading, setLoading] = useState(false);
    const [passMsg, setPassMsg] = useState({ type: '', text: '' });

    // Preferences
    const [isDarkMode, setIsDarkMode] = useState(localStorage.getItem('theme') !== 'light');
    const [micDefault, setMicDefault] = useState(localStorage.getItem('micDefault') === 'true');
    const [camDefault, setCamDefault] = useState(localStorage.getItem('camDefault') === 'true');
    const [notifications, setNotifications] = useState(localStorage.getItem('notifications') !== 'false');

    const [openSection, setOpenSection] = useState('profile');

    const toggleSection = (section) => {
        setOpenSection(openSection === section ? null : section);
    };

    const navigate = useNavigate();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await getUserProfile();
                if (data) {
                    setProfile({ name: data.name, username: data.username });
                }
            } catch (err) {
                console.error("Failed to fetch profile");
            }
        };
        fetchProfile();
    }, [getUserProfile]);

    const handleThemeToggle = (e) => {
        const isDark = e.target.checked;
        setIsDarkMode(isDark);
        const theme = isDark ? 'dark' : 'light';
        localStorage.setItem('theme', theme);
        document.documentElement.setAttribute('data-theme', theme);
    };

    const handleTogglePref = (key, setter) => (e) => {
        const val = e.target.checked;
        setter(val);
        localStorage.setItem(key, val.toString());
    };

    const handleUpdatePassword = async () => {
        setPassMsg({ type: '', text: '' });
        if (!currentPassword) {
            return setPassMsg({ type: 'error', text: 'Current password is required.' });
        }
        if (!newPassword || newPassword.length < 6) {
            return setPassMsg({ type: 'error', text: 'New password must be at least 6 characters.' });
        }
        if (newPassword !== confirmPassword) {
            return setPassMsg({ type: 'error', text: 'New passwords do not match.' });
        }
        
        setLoading(true);
        try {
            await updateUserProfile({ currentPassword, newPassword });
            setPassMsg({ type: 'success', text: 'Password updated successfully!' });
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (err) {
            setPassMsg({ type: 'error', text: err.message || 'Failed to update password. Notes: Google Sign-In accounts cannot change passwords.' });
        }
        setLoading(false);
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/auth");
    };

    const getInitials = (name) => {
        if (!name) return "U";
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    const inputStyles = {
        '& .MuiOutlinedInput-root': {
            color: 'var(--warm-beige)',
            '& fieldset': { borderColor: 'rgba(138, 118, 80, 0.3)' },
            '&:hover fieldset': { borderColor: 'var(--dusty-mauve)' },
            '&.Mui-focused fieldset': { borderColor: 'var(--dusty-mauve)' },
        },
        '& .MuiInputLabel-root': { color: 'var(--muted-text)' },
        '& .MuiInputLabel-root.Mui-focused': { color: 'var(--dusty-mauve)' },
        input: { color: 'var(--warm-beige)' }
    };

    return (
        <Box sx={{ 
            minHeight: '100vh', 
            backgroundColor: 'var(--deep-navy, #0f172a)', 
            padding: '40px 20px',
            color: 'var(--warm-beige, #f5e6d3)'
        }}>
            <Box sx={{ maxWidth: '800px', margin: '0 auto' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, gap: 2 }}>
                    <IconButton 
                        onClick={() => navigate("/home")}
                        sx={{ 
                            backgroundColor: 'var(--slate-blue, #1e293b)', 
                            color: 'var(--warm-beige, #f5e6d3)',
                            '&:hover': { backgroundColor: 'var(--dusty-mauve, #b48ead)', color: '#fff' }
                        }}
                    >
                        <HomeIcon />
                    </IconButton>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: 'var(--warm-beige, #f5e6d3)' }}>
                        Settings
                    </Typography>
                </Box>

                <Card sx={{ 
                    backgroundColor: 'var(--soft-slate, #334155)', 
                    borderRadius: '16px',
                    border: '1px solid rgba(138, 118, 80, 0.2)',
                    color: 'var(--warm-beige, #f5e6d3)',
                    mb: 4
                }}>
                    <CardContent sx={{ p: 4, display: 'flex', flexDirection: 'column', gap: 4 }}>
                        
                        {/* Profile Section */}
                        <Box>
                            <Box 
                                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', mb: openSection === 'profile' ? 3 : 0 }}
                                onClick={() => toggleSection('profile')}
                            >
                                <Typography variant="h5" sx={{ color: 'var(--dusty-mauve, #b48ead)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <PersonIcon /> Profile settings
                                </Typography>
                                {openSection === 'profile' ? <ExpandLessIcon sx={{ color: 'var(--dusty-mauve)' }} /> : <ExpandMoreIcon sx={{ color: 'var(--dusty-mauve)' }} />}
                            </Box>
                            <Collapse in={openSection === 'profile'}>
                                <Box sx={{ display: 'flex', gap: 3, mb: 1, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                                <Avatar sx={{ bgcolor: 'var(--dusty-mauve, #b48ead)', width: 80, height: 80, fontSize: '2rem', color: '#fff', fontWeight: 'bold' }}>
                                    {getInitials(profile.name)}
                                </Avatar>
                                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: '250px' }}>
                                    <TextField 
                                        label="Display Name" 
                                        variant="outlined" 
                                        fullWidth 
                                        size="small"
                                        value={profile.name}
                                        disabled
                                        sx={{ ...inputStyles, '& .Mui-disabled': { color: 'var(--muted-text)', WebkitTextFillColor: 'var(--muted-text)' } }}
                                    />
                                    <TextField 
                                        label="Email Base (Username)" 
                                        variant="outlined" 
                                        fullWidth 
                                        size="small"
                                        value={profile.username}
                                        disabled
                                        sx={{ ...inputStyles, '& .Mui-disabled': { color: 'var(--muted-text)', WebkitTextFillColor: 'var(--muted-text)' } }}
                                    />
                                </Box>
                            </Box>
                            </Collapse>
                        </Box>

                        <Divider sx={{ borderColor: 'rgba(138, 118, 80, 0.2)' }} />

                        {/* Password Section */}
                        <Box>
                            <Box 
                                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', mb: openSection === 'password' ? 3 : 0 }}
                                onClick={() => toggleSection('password')}
                            >
                                <Typography variant="h5" sx={{ color: 'var(--dusty-mauve, #b48ead)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <LockIcon /> Change Password
                                </Typography>
                                {openSection === 'password' ? <ExpandLessIcon sx={{ color: 'var(--dusty-mauve)' }} /> : <ExpandMoreIcon sx={{ color: 'var(--dusty-mauve)' }} />}
                            </Box>
                            <Collapse in={openSection === 'password'}>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: '500px', mb: 1 }}>
                                <TextField 
                                    label="Current Password" 
                                    type={showCurrentPassword ? "text" : "password"}
                                    variant="outlined" 
                                    fullWidth 
                                    size="small"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    sx={inputStyles}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                                    edge="end"
                                                    sx={{ color: 'var(--muted-text)', '&:hover': { color: 'var(--dusty-mauve)' } }}
                                                >
                                                    {showCurrentPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        )
                                    }}
                                />
                                <TextField 
                                    label="New Password" 
                                    type={showNewPassword ? "text" : "password"}
                                    variant="outlined" 
                                    fullWidth 
                                    size="small"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    sx={inputStyles}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                                    edge="end"
                                                    sx={{ color: 'var(--muted-text)', '&:hover': { color: 'var(--dusty-mauve)' } }}
                                                >
                                                    {showNewPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        )
                                    }}
                                />
                                <TextField 
                                    label="Confirm New Password" 
                                    type={showConfirmPassword ? "text" : "password"}
                                    variant="outlined" 
                                    fullWidth 
                                    size="small"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    sx={inputStyles}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    edge="end"
                                                    sx={{ color: 'var(--muted-text)', '&:hover': { color: 'var(--dusty-mauve)' } }}
                                                >
                                                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        )
                                    }}
                                />
                                {passMsg.text && (
                                    <Alert severity={passMsg.type} sx={{ bgcolor: passMsg.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)', color: passMsg.type === 'error' ? '#ef4444' : '#22c55e', '& .MuiAlert-icon': { color: 'inherit' } }}>
                                        {passMsg.text}
                                    </Alert>
                                )}
                                <Typography variant="caption" sx={{ color: 'var(--muted-text)', mt: -1 }}>
                                    Password changes are unavailable for Google sign-in accounts unless a password was previously set.
                                </Typography>
                                <Box>
                                    <Button 
                                        variant="outlined" 
                                        className="global-btn"
                                        onClick={handleUpdatePassword}
                                        disabled={loading}
                                        sx={{ borderColor: 'var(--dusty-mauve)', color: 'var(--warm-beige)', textTransform: 'none', padding: '10px 24px', fontWeight: 600, borderRadius: '12px', '&:hover': { borderColor: 'var(--warm-beige)', bgcolor: 'rgba(255,255,255,0.05)' } }}
                                    >
                                        Update Password
                                    </Button>
                                </Box>
                            </Box>
                            </Collapse>
                        </Box>

                        <Divider sx={{ borderColor: 'rgba(138, 118, 80, 0.2)' }} />

                        {/* Preferences / Theme Section */}
                        <Box>
                            <Box 
                                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', mb: openSection === 'preferences' ? 3 : 0 }}
                                onClick={() => toggleSection('preferences')}
                            >
                                <Typography variant="h5" sx={{ color: 'var(--dusty-mauve, #b48ead)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <SettingsIcon /> Preferences
                                </Typography>
                                {openSection === 'preferences' ? <ExpandLessIcon sx={{ color: 'var(--dusty-mauve)' }} /> : <ExpandMoreIcon sx={{ color: 'var(--dusty-mauve)' }} />}
                            </Box>
                            <Collapse in={openSection === 'preferences'}>
                                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 3, mb: 1 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2, bgcolor: 'var(--slate-blue)', borderRadius: '12px', border: '1px solid rgba(138, 118, 80, 0.1)' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                        <PaletteIcon sx={{ color: 'var(--muted-text)' }} />
                                        <Box>
                                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Dark Mode</Typography>
                                            <Typography variant="caption" sx={{ color: 'var(--muted-text)' }}>Toggle app theme</Typography>
                                        </Box>
                                    </Box>
                                    <Switch checked={isDarkMode} onChange={handleThemeToggle} color="secondary" />
                                </Box>

                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2, bgcolor: 'var(--slate-blue)', borderRadius: '12px', border: '1px solid rgba(138, 118, 80, 0.1)' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                        <NotificationsIcon sx={{ color: 'var(--muted-text)' }} />
                                        <Box>
                                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Notifications</Typography>
                                            <Typography variant="caption" sx={{ color: 'var(--muted-text)' }}>Enable alerts</Typography>
                                        </Box>
                                    </Box>
                                    <Switch checked={notifications} onChange={handleTogglePref('notifications', setNotifications)} color="secondary" />
                                </Box>

                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2, bgcolor: 'var(--slate-blue)', borderRadius: '12px', border: '1px solid rgba(138, 118, 80, 0.1)' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                        <MicIcon sx={{ color: 'var(--muted-text)' }} />
                                        <Box>
                                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Default Mic On</Typography>
                                            <Typography variant="caption" sx={{ color: 'var(--muted-text)' }}>Mic state on join</Typography>
                                        </Box>
                                    </Box>
                                    <Switch checked={micDefault} onChange={handleTogglePref('micDefault', setMicDefault)} color="secondary" />
                                </Box>

                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2, bgcolor: 'var(--slate-blue)', borderRadius: '12px', border: '1px solid rgba(138, 118, 80, 0.1)' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                        <VideocamIcon sx={{ color: 'var(--muted-text)' }} />
                                        <Box>
                                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>Default Camera On</Typography>
                                            <Typography variant="caption" sx={{ color: 'var(--muted-text)' }}>Cam state on join</Typography>
                                        </Box>
                                    </Box>
                                    <Switch checked={camDefault} onChange={handleTogglePref('camDefault', setCamDefault)} color="secondary" />
                                </Box>
                            </Box>
                            </Collapse>
                        </Box>

                        <Divider sx={{ borderColor: 'rgba(138, 118, 80, 0.2)' }} />

                        {/* Account Actions Section */}
                        <Box>
                            <Typography variant="h5" sx={{ color: 'var(--dusty-mauve, #b48ead)', mb: 3, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <ExitToAppIcon /> Account Actions
                            </Typography>
                            <Button 
                                className="global-btn"
                                onClick={handleLogout}
                                variant="outlined"
                                startIcon={<ExitToAppIcon />}
                                sx={{
                                    color: "#ef4444",
                                    borderColor: "#ef4444",
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    borderRadius: '12px',
                                    padding: '10px 24px',
                                    "&:hover": {
                                        backgroundColor: "rgba(239, 68, 68, 0.1)",
                                        borderColor: "#dc2626"
                                    }
                                }}
                            >
                                Logout
                            </Button>
                        </Box>

                    </CardContent>
                </Card>
            </Box>
        </Box>
    );
}

import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import HomeIcon from '@mui/icons-material/Home';
import { IconButton, Grid, Avatar, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Button, CircularProgress, Divider, List, ListItem, ListItemIcon, ListItemText } from '@mui/material';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import GroupIcon from '@mui/icons-material/Group';
import VideocamIcon from '@mui/icons-material/Videocam';
import PersonIcon from '@mui/icons-material/Person';
import ArticleIcon from '@mui/icons-material/Article';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import StarOutlineIcon from '@mui/icons-material/StarOutline';
import axios from 'axios';
import server from '../environment';

export default function History() {
    const { getHistoryOfUser } = useContext(AuthContext);
    const [meetings, setMeetings] = useState([]);
    const [summaryOpen, setSummaryOpen] = useState(false);
    const [selectedSummary, setSelectedSummary] = useState(null);
    const [loadingSummary, setLoadingSummary] = useState(false);
    const routeTo = useNavigate();

    const handleViewSummary = async (meetingCode) => {
        setSummaryOpen(true);
        setLoadingSummary(true);
        try {
            const res = await axios.get(`${server}/api/v1/summary/${meetingCode}`);
            setSelectedSummary(res.data);
        } catch(err) {
            setSelectedSummary(null);
        }
        setLoadingSummary(false);
    };

    const handleCloseSummary = () => {
        setSummaryOpen(false);
        setTimeout(() => setSelectedSummary(null), 300);
    };

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const history = await getHistoryOfUser();
                setMeetings(history);
            } catch (err) {
                console.error("Failed to fetch history");
            }
        }
        fetchHistory();
    }, []);

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    }

    return (
        <Box sx={{ 
            minHeight: '100vh', 
            backgroundColor: 'var(--deep-navy, #0f172a)', 
            padding: '40px 20px',
            color: 'var(--warm-beige, #ECE7D1)'
        }}>
            <Box sx={{ maxWidth: '900px', margin: '0 auto' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, gap: 2 }}>
                    <IconButton 
                        onClick={() => routeTo("/home")}
                        sx={{ 
                            backgroundColor: 'var(--slate-blue, #1e293b)', 
                            color: 'var(--warm-beige, #ECE7D1)',
                            '&:hover': { backgroundColor: 'var(--dusty-mauve, #A89F91)' }
                        }}
                    >
                        <HomeIcon />
                    </IconButton >
                    <Typography variant="h4" sx={{ fontWeight: 700, color: 'var(--warm-beige, #ECE7D1)' }}>
                        Meeting History
                    </Typography>
                </Box>
                
                {meetings.length === 0 ? (
                    <Box sx={{ textAlign: 'center', mt: 10 }}>
                        <Typography variant="h6" color="var(--muted-text, #94a3b8)">
                            No meetings found in the last 30 days.
                        </Typography>
                    </Box>
                ) : (
                    <Grid container spacing={3}>
                        {meetings.map((e, i) => (
                            <Grid item xs={12} sm={6} md={6} key={i}>
                                <Card sx={{ 
                                    backgroundColor: 'var(--soft-slate, #1e293b)', 
                                    border: '1px solid rgba(138, 118, 80, 0.2)',
                                    borderRadius: '20px',
                                    color: 'var(--warm-beige, #ECE7D1)',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 12px 30px rgba(0,0,0,0.3)' }
                                }}>
                                    <CardContent sx={{ p: 4 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Avatar sx={{ bgcolor: 'var(--dusty-mauve, #A89F91)', width: 40, height: 40 }}>
                                                    <VideocamIcon />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="subtitle2" color="var(--muted-text)">Room Code</Typography>
                                                    <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '1px', color: 'var(--warm-beige)' }}>{e.meetingCode}</Typography>
                                                </Box>
                                            </Box>
                                            <Chip 
                                                icon={<GroupIcon sx={{ fontSize: '16px !important' }}/>} 
                                                label={`${e.participantCount || 0} Participants`} 
                                                size="small"
                                                sx={{ 
                                                    backgroundColor: 'rgba(168, 159, 145, 0.2)', 
                                                    color: 'var(--warm-beige, #ECE7D1)',
                                                    fontWeight: 600
                                                }} 
                                            />
                                        </Box>

                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 3 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                <PersonIcon sx={{ color: 'var(--dusty-mauve, #A89F91)', fontSize: 20 }} />
                                                <Typography variant="body2">
                                                    <strong style={{ color: 'var(--muted-text, #94a3b8)' }}>Host:</strong> {e.host}
                                                </Typography>
                                            </Box>
                                            
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                <CalendarTodayIcon sx={{ color: 'var(--dusty-mauve, #A89F91)', fontSize: 20 }} />
                                                <Typography variant="body2">
                                                    <strong style={{ color: 'var(--muted-text, #94a3b8)' }}>Date:</strong> {formatDate(e.date)}
                                                </Typography>
                                            </Box>
                                            
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                <AccessTimeIcon sx={{ color: 'var(--dusty-mauve, #A89F91)', fontSize: 20 }} />
                                                <Typography variant="body2">
                                                    <strong style={{ color: 'var(--muted-text, #94a3b8)' }}>Duration:</strong> {e.duration} min
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid rgba(138, 118, 80, 0.2)', display: 'flex', gap: 2 }}>
                                            <Button 
                                                variant="outlined" 
                                                startIcon={<ArticleIcon />}
                                                onClick={() => handleViewSummary(e.meetingCode)}
                                                sx={{ 
                                                    padding: '10px 24px',
                                                    borderRadius: '12px',
                                                    fontWeight: 600,
                                                    color: 'var(--warm-beige, #ECE7D1)', 
                                                    borderColor: 'var(--dusty-mauve, #A89F91)',
                                                    textTransform: 'none',
                                                    '&:hover': { borderColor: 'var(--warm-beige, #ECE7D1)', backgroundColor: 'rgba(168, 159, 145, 0.1)' }
                                                }}
                                            >
                                                Summary & Transcript
                                            </Button>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                )}
            </Box>

            <Dialog open={summaryOpen} onClose={handleCloseSummary} maxWidth="md" fullWidth PaperProps={{ sx: { bgcolor: 'var(--soft-slate, #1e293b)', color: 'var(--warm-beige, #ECE7D1)', borderRadius: '16px', border: '1px solid rgba(138, 118, 80, 0.2)' } }}>
                <DialogTitle sx={{ borderBottom: '1px solid rgba(138, 118, 80, 0.2)', display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AssignmentIcon sx={{ color: 'var(--dusty-mauve, #A89F91)' }} /> AI Summary & Transcript
                </DialogTitle>
                <DialogContent sx={{ mt: 2, pb: 4 }}>
                    {loadingSummary ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress sx={{ color: 'var(--dusty-mauve)' }} /></Box>
                    ) : selectedSummary ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            {selectedSummary.summary && (
                                <Box>
                                    <Typography variant="h5" sx={{ color: 'var(--warm-beige)', mb: 2, fontWeight: 800 }}>Overview Summary</Typography>
                                    <Typography variant="body1" sx={{ lineHeight: 1.8, color: 'var(--muted-text)', fontSize: '1.05rem' }}>{selectedSummary.summary.summary}</Typography>
                                </Box>
                            )}
                            
                            {selectedSummary.summary && selectedSummary.summary.keyPoints && selectedSummary.summary.keyPoints.length > 0 && (
                                <Box>
                                    <Typography variant="h5" sx={{ color: 'var(--warm-beige)', mb: 2, fontWeight: 800 }}>Key Points</Typography>
                                    <List dense disablePadding>
                                        {selectedSummary.summary.keyPoints.map((pt, i) => (
                                            <ListItem key={i} disableGutters sx={{ py: 0.5 }}>
                                                <ListItemIcon sx={{ minWidth: 32 }}><CheckCircleOutlineIcon sx={{ fontSize: 18, color: 'var(--dusty-mauve)' }} /></ListItemIcon>
                                                <ListItemText primary={pt} primaryTypographyProps={{ variant: 'body1', color: 'var(--muted-text)', sx: { lineHeight: 1.8, fontSize: '1.05rem' } }} />
                                            </ListItem>
                                        ))}
                                    </List>
                                </Box>
                            )}

                            {selectedSummary.summary && selectedSummary.summary.highlights && selectedSummary.summary.highlights.length > 0 && (
                                <Box>
                                    <Typography variant="h5" sx={{ color: 'var(--warm-beige)', mb: 2, fontWeight: 800 }}>Highlights</Typography>
                                    <List dense disablePadding>
                                        {selectedSummary.summary.highlights.map((hlt, i) => (
                                            <ListItem key={i} disableGutters sx={{ py: 0.5 }}>
                                                <ListItemIcon sx={{ minWidth: 32 }}><StarOutlineIcon sx={{ fontSize: 18, color: '#fbbf24' }} /></ListItemIcon>
                                                <ListItemText primary={hlt} primaryTypographyProps={{ variant: 'body1', color: 'var(--muted-text)', sx: { lineHeight: 1.8, fontSize: '1.05rem' } }} />
                                            </ListItem>
                                        ))}
                                    </List>
                                </Box>
                            )}

                            <Divider sx={{ borderColor: 'rgba(138, 118, 80, 0.2)' }} />

                            {selectedSummary.transcript && (
                                <Box>
                                    <Typography variant="h5" sx={{ color: 'var(--warm-beige)', mb: 2, fontWeight: 800 }}>Full Transcript</Typography>
                                    <Box sx={{ p: 4, bgcolor: 'var(--deep-navy)', borderRadius: 3, border: '1px solid rgba(138, 118, 80, 0.1)', maxHeight: 300, overflowY: 'auto' }}>
                                        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', color: 'var(--muted-text)', fontFamily: 'monospace', lineHeight: 1.8, fontSize: '15px' }}>
                                            {selectedSummary.transcript.content}
                                        </Typography>
                                    </Box>
                                </Box>
                            )}
                        </Box>
                    ) : (
                        <Box sx={{ textAlign: 'center', p: 4 }}>
                            <Typography variant="body1" color="var(--muted-text)">No transcript or summary found for this meeting.</Typography>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions sx={{ borderTop: '1px solid rgba(138, 118, 80, 0.2)', p: 2 }}>
                    <Button onClick={handleCloseSummary} sx={{ color: 'var(--warm-beige)', fontWeight: 700, padding: '10px 24px', borderRadius: '12px', '&:hover': { bgcolor: 'rgba(255,255,255,0.05)' } }}>Close</Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
}

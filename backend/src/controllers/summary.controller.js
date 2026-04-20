import httpStatus from "http-status";
import { Transcript } from "../models/transcript.model.js";
import { AISummary } from "../models/aiSummary.model.js";

const cleanTranscript = (text) => {
    if (!text) return "";
    let cleaned = text.replace(/\b(\w+)( \1\b)+/gi, "$1");
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
    return cleaned;
};

const generateNaturalSummary = (text) => {
    const words = text.toLowerCase().match(/\b(\w{5,})\b/g) || [];
    const stopwords = ["there", "their", "would", "could", "should", "about", "which", "where", "these", "those", "because", "something", "anything", "really", "going", "think", "people"];
    const counts = {};
    words.forEach(w => {
        if (!stopwords.includes(w)) counts[w] = (counts[w] || 0) + 1;
    });
    const sorted = Object.keys(counts).sort((a,b) => counts[b] - counts[a]).slice(0, 4);
    
    if (sorted.length === 0) return "The meeting involved standard communications and brief exchanges without a heavily defined central topic.";
    
    if (sorted.length === 1) {
        return `The meeting primarily focused on discussing ${sorted[0]}. Participants actively engaged in reviewing details and establishing clarity on this topic.`;
    }

    const mainTopic = sorted[0];
    const subTopics = sorted.slice(1).join(", ");
    return `The meeting was centered around discussing ${mainTopic}, with additional focus on exploring aspects of ${subTopics}. Participants actively exchanged ideas, explained concepts, and collaborated to establish clear outcomes and next steps.`;
};

const extractMeaningfulKeyPoints = (text) => {
    const sentences = text.split(/[.?!]|\n/).map(s => s.trim()).filter(s => s.length > 20);
    if (sentences.length === 0) return ["General discussion and team alignment."];
    
    const uniqueSentences = [];
    sentences.forEach(s => {
        const cleanS = s.replace(/^[a-zA-Z0-9_ -]+: /i, '').trim(); 
        let isDuplicate = uniqueSentences.some(us => us.toLowerCase().includes(cleanS.toLowerCase().substring(0, 20)));
        if (!isDuplicate && cleanS.length > 15 && !cleanS.startsWith("[Spoken Audio") && !cleanS.startsWith("[Chat Log")) {
            uniqueSentences.push(cleanS);
        }
    });
    
    if (uniqueSentences.length === 0) return ["General discussion and team alignment."];

    return uniqueSentences
        .slice(0, 4)
        .map(s => s.charAt(0).toUpperCase() + s.slice(1));
};

const extractHighlights = (text) => {
    const sentences = text.split(/[.?!]|\n/).map(s => s.trim()).filter(s => s.length > 15);
    if (sentences.length === 0) return ["Active participation and communication across the team."];
    
    const priorityWords = ["need", "should", "will", "must", "important", "critical", "action", "let's", "plan", "decide", "agree"];
    
    let scoredSentences = [];
    sentences.forEach(s => {
        const cleanS = s.replace(/^[a-zA-Z0-9_ -]+: /i, '').trim();
        if (cleanS.startsWith("[Spoken Audio") || cleanS.startsWith("[Chat Log")) return;
        
        let score = cleanS.length; 
        const lower = cleanS.toLowerCase();
        priorityWords.forEach(pw => {
            if (lower.includes(pw)) score += 50; 
        });
        scoredSentences.push({ text: cleanS, score });
    });
    
    if (scoredSentences.length === 0) return ["Active participation and communication across the team."];

    scoredSentences.sort((a, b) => b.score - a.score);
    
    return scoredSentences.slice(0, 2).map(s => {
        let h = s.text;
        return h.charAt(0).toUpperCase() + h.slice(1) + (h.endsWith('.') || h.endsWith('?') || h.endsWith('!') ? '' : '.');
    });
};

export const saveTranscriptAndGenerateSummary = async (req, res) => {
    const { meetingCode, chatMessages, spokenTranscripts } = req.body;
    
    if (!meetingCode) {
        console.error("[Transcription Error] meetingCode is missing");
        return res.status(httpStatus.BAD_REQUEST).json({ message: "Invalid data provided" });
    }
    
    const normalizedCode = String(meetingCode).trim().toUpperCase();
    console.log(`[Summary API] Processing summary for: ${normalizedCode}. Spoken chunks: ${spokenTranscripts?.length || 0}`);

    try {
        const chatContent = (chatMessages || []).map(msg => `${msg.sender}: ${msg.data}`).join("\n");
        const spokenContent = (spokenTranscripts || []).join(" ");
        
        const existingTranscript = await Transcript.findOne({ meetingCode: normalizedCode });
        let prevContent = existingTranscript && existingTranscript.content !== "No verbal or text discussion captured during the meeting." ? existingTranscript.content + "\n\n" : "";

        let newContent = "";
        if (spokenContent) newContent += `[Spoken Audio Transcript]\n${cleanTranscript(spokenContent)}\n`;
        if (chatContent) newContent += `[Chat Log]\n${cleanTranscript(chatContent)}\n`;
        
        let combinedContent = prevContent + newContent;
        const finalContent = combinedContent.trim() === "" ? "No verbal or text discussion captured during the meeting." : combinedContent.trim();
        
        console.log(`[Summary API] Final combined content length: ${finalContent.length}`);

        // Save or update transcript to ensure latest data is kept
        const newTranscript = await Transcript.findOneAndUpdate(
            { meetingCode: normalizedCode },
            { content: finalContent, createdAt: new Date() },
            { upsert: true, new: true }
        );

        let summary = "The meeting was brief and generic with minimal actionable text.";
        let keyPoints = ["General discussion points"];
        let highlights = ["No significant highlights recorded"];

        if (finalContent.length > 30 && finalContent !== "No verbal or text discussion captured during the meeting.") {
            summary = generateNaturalSummary(finalContent);
            keyPoints = extractMeaningfulKeyPoints(finalContent);
            highlights = extractHighlights(finalContent);
        }

        const aiSum = await AISummary.findOneAndUpdate(
            { meetingCode: normalizedCode },
            { summary, keyPoints, highlights, createdAt: new Date() },
            { upsert: true, new: true }
        );

        console.log("[Summary API] Successfully saved transcript and summary!");
        res.status(httpStatus.CREATED).json({ message: "Transcript and summary saved successfully", transcript: newTranscript, summary: aiSum });
    } catch (error) {
        console.error("[Summary API Server Error]:", error);
        res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Failed to process meeting summary", error: error.message });
    }
};

export const getMeetingSummary = async (req, res) => {
    const { meetingCode } = req.params;
    try {
        const normalizedCode = String(meetingCode).trim().toUpperCase();
        const transcript = await Transcript.findOne({ meetingCode: normalizedCode }).sort({ createdAt: -1 });
        const summary = await AISummary.findOne({ meetingCode: normalizedCode }).sort({ createdAt: -1 });

        if (!transcript && !summary) {
             return res.status(httpStatus.NOT_FOUND).json({ message: "No data found for this meeting" });
        }

        res.status(httpStatus.OK).json({ transcript, summary });
    } catch (error) {
        res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Failed to load summary", error: error.message });
    }
};

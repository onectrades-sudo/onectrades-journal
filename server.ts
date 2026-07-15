import { GoogleGenAI } from "@google/genai";
import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { initializeApp, getApps, getApp } from "firebase/app";
import { initializeFirestore, doc, getDoc, setDoc, updateDoc, collection, addDoc, getDocs, query, orderBy, limit } from "firebase/firestore";

// Server-side Firebase App initialization
const firebaseConfig = {
  apiKey: "AIzaSyARthqaK-K3yGpVAe2K5Pd-2JQr6_5dCA0",
  authDomain: "onectrades-data.firebaseapp.com",
  projectId: "onectrades-data",
  storageBucket: "onectrades-data.firebasestorage.app",
  messagingSenderId: "596915290764",
  appId: "1:596915290764:web:780427be62378a4e8e71a9",
  firestoreDatabaseId: "ai-studio-b35604eb-32cf-4508-a5dd-e6292d959e87"
};

let serverApp;
try {
  serverApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
} catch (error) {
  console.error("Server Firebase initialization failed:", error);
}

const serverDb = serverApp ? initializeFirestore(serverApp, {
  experimentalForceLongPolling: true
}, firebaseConfig.firestoreDatabaseId) : null;


// Lazy-loaded Gemini client to prevent startup crash if GEMINI_API_KEY is not immediately present
let aiInstance: GoogleGenAI | null = null;

function getGeminiClient(userApiKey?: string): GoogleGenAI {
  const apiKey = userApiKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable or custom API key is required for TTS generation.");
  }
  
  if (userApiKey) {
    return new GoogleGenAI({
      apiKey: userApiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }

  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// Prepend standard WAV header to raw PCM 16-bit Mono audio data to make it playable by HTML5 Audio
function pcmToWav(pcmBuffer: Buffer, sampleRate: number = 24000): Buffer {
  const header = Buffer.alloc(44);
  const dataLength = pcmBuffer.length;
  const fileLength = dataLength + 36;

  // RIFF container
  header.write("RIFF", 0);
  header.writeUInt32LE(fileLength, 4);
  header.write("WAVE", 8);

  // Format chunk
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16); // Chunk size
  header.writeUInt16LE(1, 20);  // Audio format: 1 (PCM)
  header.writeUInt16LE(1, 22);  // Number of channels: 1 (Mono)
  header.writeUInt32LE(sampleRate, 24); // Sample rate
  header.writeUInt32LE(sampleRate * 2, 28); // Byte rate (sampleRate * channels * bytesPerSample)
  header.writeUInt16LE(2, 32);  // Block align (channels * bytesPerSample)
  header.writeUInt16LE(16, 34); // Bits per sample

  // Data chunk
  header.write("data", 36);
  header.writeUInt32LE(dataLength, 40);

  return Buffer.concat([header, pcmBuffer]);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Configure high payload size limit to support PDF uploads up to 50MB
  app.use(express.json({ limit: "60mb" }));
  app.use(express.urlencoded({ limit: "60mb", extended: true }));

  // Create uploads directory if it does not exist
  const uploadsDir = path.join(process.cwd(), "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log(`[Server] Created local storage directory at: ${uploadsDir}`);
  }

  // Serve uploads folder statically for everyone to access PDFs
  app.use("/uploads", express.static(uploadsDir));

  // CORS headers for development if needed
  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    next();
  });

  // API Route for PDF upload (Supports up to 50MB)
  app.post("/api/pdfs/upload", async (req, res) => {
    try {
      const { fileName, fileData } = req.body;
      if (!fileName || !fileData) {
        return res.status(400).json({ error: "Missing fileName or fileData payload." });
      }

      let base64Content = fileData;
      if (fileData.includes(";base64,")) {
        base64Content = fileData.split(";base64,")[1];
      }

      const buffer = Buffer.from(base64Content, "base64");

      // Verify server file size restriction (50MB = 52428800 bytes)
      if (buffer.length > 50 * 1024 * 1024) {
        return res.status(400).json({ error: "File exceeds the allowed 50MB limit." });
      }

      // Generate clean unique filename to avoid naming conflicts on disk
      const uniquePrefix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const safeFileName = `${uniquePrefix}-${fileName.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
      const filePath = path.join(uploadsDir, safeFileName);

      // Write file asynchronously to the container storage volume
      await fs.promises.writeFile(filePath, buffer);

      console.log(`[Upload] PDF successfully written to local disk: ${safeFileName} (${(buffer.length / 1024 / 1024).toFixed(2)} MB)`);

      // Express-hosted relative endpoint link
      const fileUrl = `/uploads/${safeFileName}`;
      const sizeFormatted = buffer.length > 1024 * 1024 
        ? `${(buffer.length / (1024 * 1024)).toFixed(2)} MB` 
        : `${(buffer.length / 1024).toFixed(1)} KB`;

      return res.json({
        success: true,
        url: fileUrl,
        fileName: safeFileName,
        fileSize: sizeFormatted
      });
    } catch (err: any) {
      console.error("[Upload] Critical error processing upload: ", err);
      return res.status(500).json({ error: "Backend failed to write PDF file onto server storage." });
    }
  });

  // API Route for Chunked PDF upload (Bypasses Nginx body limits)
  app.post("/api/pdfs/upload-chunk", async (req, res) => {
    try {
      const { uploadId, fileName, chunkIndex, totalChunks, chunkData } = req.body;
      if (!uploadId || !fileName || chunkIndex === undefined || totalChunks === undefined || !chunkData) {
        return res.status(400).json({ error: "Missing required chunk upload fields." });
      }

      let base64Content = chunkData;
      if (chunkData.includes(";base64,")) {
        base64Content = chunkData.split(";base64,")[1];
      }
      const buffer = Buffer.from(base64Content, "base64");

      // Write chunk to a temporary file
      const tempChunkPath = path.join(uploadsDir, `temp-${uploadId}-${chunkIndex}`);
      await fs.promises.writeFile(tempChunkPath, buffer);

      // If it's the last chunk, assemble the file
      if (chunkIndex === totalChunks - 1) {
        const uniquePrefix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        const safeFileName = `${uniquePrefix}-${fileName.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
        const finalFilePath = path.join(uploadsDir, safeFileName);

        // Create write stream and append files one by one
        const writeStream = fs.createWriteStream(finalFilePath);
        
        for (let i = 0; i < totalChunks; i++) {
          const chunkPath = path.join(uploadsDir, `temp-${uploadId}-${i}`);
          
          try {
            // Wait for chunk to be written to stream
            const chunkBuffer = await fs.promises.readFile(chunkPath);
            await new Promise<void>((resolve, reject) => {
              writeStream.write(chunkBuffer, (err) => {
                if (err) reject(err);
                else resolve();
              });
            });

            // Delete temporary chunk file
            await fs.promises.unlink(chunkPath);
          } catch (chunkErr) {
            console.error(`[Upload] Error assembling chunk ${i} for file ${fileName}:`, chunkErr);
            writeStream.end();
            return res.status(500).json({ error: `Failed to assemble chunk ${i} on the server.` });
          }
        }

        await new Promise<void>((resolve) => {
          writeStream.end(() => resolve());
        });

        const finalStats = await fs.promises.stat(finalFilePath);
        console.log(`[Upload] Chunked PDF successfully assembled: ${safeFileName} (${(finalStats.size / 1024 / 1024).toFixed(2)} MB)`);

        const fileUrl = `/uploads/${safeFileName}`;
        const sizeFormatted = finalStats.size > 1024 * 1024 
          ? `${(finalStats.size / (1024 * 1024)).toFixed(2)} MB` 
          : `${(finalStats.size / 1024).toFixed(1)} KB`;

        return res.json({
          success: true,
          url: fileUrl,
          fileName: safeFileName,
          fileSize: sizeFormatted
        });
      }

      return res.json({
        success: true,
        message: `Chunk ${chunkIndex + 1}/${totalChunks} received.`
      });

    } catch (err: any) {
      console.error("[Upload Chunk] Critical error: ", err);
      return res.status(500).json({ error: "Backend failed to process chunk upload." });
    }
  });

  // Trusted server time endpoint to prevent local system clock tampering
  app.get("/api/challenge/time", (req, res) => {
    const now = new Date();
    return res.json({
      serverTime: now.toISOString(),
      serverDate: now.toISOString().split("T")[0]
    });
  });

  // Securely verify challenge progress toggle and log immutable audit entries on server
  app.post("/api/challenge/log", async (req, res) => {
    try {
      const { userId, dayNum, status } = req.body;
      if (!userId) {
        return res.status(400).json({ error: "Missing userId identifying parameter." });
      }
      if (typeof dayNum !== "number" || dayNum < 1 || dayNum > 30) {
        return res.status(400).json({ error: "Invalid dayNum. Must be 1 to 30." });
      }

      if (!serverDb) {
        return res.status(500).json({ error: "Firestore server connection is not initialized." });
      }

      const now = new Date();
      const serverDateStr = now.toISOString().split("T")[0];

      // Retrieve user config securely from cloud database to avoid local tampering
      const configRef = doc(serverDb, "users", userId, "config", "challenge-30-day");
      const configSnap = await getDoc(configRef);

      let challengeStartDate = serverDateStr;
      let challengeDays: Record<number, string> = {};

      if (configSnap.exists()) {
        const data = configSnap.data();
        if (data.challengeStartDate) {
          challengeStartDate = data.challengeStartDate;
        }
        if (data.challengeDays) {
          challengeDays = data.challengeDays;
        }
      } else {
        // Auto-init dashboard document if first time
        await setDoc(configRef, {
          challengeStartDate,
          challengeDays: {},
          updatedAt: now.toISOString()
        }, { merge: true });
      }

      // Calculate verified current challenge day strictly using the server clock
      const start = new Date(challengeStartDate + "T00:00:00");
      const today = new Date(serverDateStr + "T00:00:00");
      const diffTime = today.getTime() - start.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      const calculatedCurrentDay = Math.max(1, diffDays + 1);

      // Anti-Cheat: Reject requests to toggle a day that isn't the current active challenge day
      if (dayNum !== calculatedCurrentDay) {
        return res.status(400).json({
          error: `🛑 Time-Lock and Time-Travel Shield Active! Today is Day ${calculatedCurrentDay} according to the secure server. You can only log progress for today's active cell. Back-dating is strictly prohibited.`,
          serverCurrentDay: calculatedCurrentDay
        });
      }

      // Toggle state sequence
      const updatedDays = { ...challengeDays };
      const previousStatus = updatedDays[dayNum] || "pending";
      let nextStatus = "done";

      if (!updatedDays[dayNum]) {
        updatedDays[dayNum] = "done";
      } else if (updatedDays[dayNum] === "done") {
        updatedDays[dayNum] = "rest";
        nextStatus = "rest";
      } else {
        delete updatedDays[dayNum];
        nextStatus = "pending";
      }

      // Commit updated days securely back to Firestore
      await updateDoc(configRef, {
        challengeDays: updatedDays,
        updatedAt: now.toISOString()
      });

      // Write an IMMUTABLE audit log log to users/{userId}/challenge_audit_logs
      const auditColRef = collection(serverDb, "users", userId, "challenge_audit_logs");
      const logDoc = {
        dayNum,
        action: "toggle_day",
        status: nextStatus,
        previousStatus,
        serverTime: now.toISOString(),
        verifiedDate: serverDateStr,
        source: "secure_server_verification",
        clientSystemTime: req.body.clientSystemTime || "unknown"
      };
      await addDoc(auditColRef, logDoc);

      return res.json({
        success: true,
        challengeDays: updatedDays,
        auditLog: logDoc
      });
    } catch (err: any) {
      console.error("[Challenge API Error]: ", err);
      return res.status(500).json({ error: err.message || "Failed to log secure challenge progress." });
    }
  });

  // Secure challenge reset handler
  app.post("/api/challenge/reset", async (req, res) => {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ error: "Missing userId identifying parameter." });
      }

      if (!serverDb) {
        return res.status(500).json({ error: "Firestore server connection is not initialized." });
      }

      const now = new Date();
      const serverDateStr = now.toISOString().split("T")[0];

      const configRef = doc(serverDb, "users", userId, "config", "challenge-30-day");

      // Set state to freshly started challenge
      await setDoc(configRef, {
        challengeDays: {},
        challengeStartDate: serverDateStr,
        updatedAt: now.toISOString()
      }, { merge: true });

      // Add reset event to immutable audit log
      const auditColRef = collection(serverDb, "users", userId, "challenge_audit_logs");
      const logDoc = {
        action: "reset_challenge",
        serverTime: now.toISOString(),
        verifiedDate: serverDateStr,
        source: "secure_server_verification"
      };
      await addDoc(auditColRef, logDoc);

      return res.json({
        success: true,
        challengeDays: {},
        challengeStartDate: serverDateStr,
        auditLog: logDoc
      });
    } catch (err: any) {
      console.error("[Challenge API Reset Error]: ", err);
      return res.status(500).json({ error: err.message || "Failed to reset challenge." });
    }
  });

  // Retrieve challenge audit logs securely from Firestore
  app.get("/api/challenge/audit-logs", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ error: "Missing userId query parameter." });
      }

      if (!serverDb) {
        return res.status(500).json({ error: "Firestore server connection is not initialized." });
      }

      const auditColRef = collection(serverDb, "users", userId, "challenge_audit_logs");
      // Pull latest 100 immutable events
      const q = query(auditColRef, orderBy("serverTime", "desc"), limit(100));
      const snap = await getDocs(q);

      const logs = snap.docs.map(docDoc => ({
        id: docDoc.id,
        ...docDoc.data()
      }));

      return res.json({
        success: true,
        logs
      });
    } catch (err: any) {
      console.error("[Challenge API Logs Error]: ", err);
      return res.status(500).json({ error: err.message || "Failed to fetch audit logs." });
    }
  });

  // API routes FIRST
  app.get("/api/tts", async (req, res) => {
    try {
      const text = req.query.q as string;
      const lang = (req.query.tl as string) || "am";
      const style = (req.query.style as string) || "intense and powerful";
      const userApiKey = req.query.apiKey as string;

      if (!text) {
        return res.status(400).json({ error: "Missing 'q' parameter" });
      }

      console.log(`[TTS] Request received for language [${lang}], text length [${text.length}], style [${style}]...`);

      // Set CORS headers so that Audio elements and Web Audio API can securely load the stream across scopes
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");

      // Handle preflight OPTIONS request
      if (req.method === "OPTIONS") {
        return res.sendStatus(200);
      }

      const profile = (req.query.profile as string) || "Standard";

      // Determine target voice style based on requested trading mood style & AI Voice Profile
      let voiceName = "Charon"; // default rich and warm masculine voice
      const lowerProfile = profile.toLowerCase();
      const lowerStyle = style.toLowerCase();

      if (lowerProfile.includes("deep") || lowerProfile.includes("authoritative")) {
        voiceName = "Charon"; // Deep, rich, mature elite investor/billionaire male voice
      } else if (lowerProfile.includes("emotive")) {
        voiceName = "Charon"; // Rich, warm, empathetic male executive voice
      } else if (lowerStyle.includes("intense") || lowerStyle.includes("powerful")) {
        voiceName = "Fenrir"; // Strong and dynamic male voice
      } else {
        voiceName = "Charon"; // High-end elegant executive voice
      }

      try {
        // Get lazy-loaded Gemini client
        const ai = getGeminiClient(userApiKey);
        let base64Audio: string | undefined;

        if (lang === "en") {
          console.log(`[TTS] Attempting premium Gemini 3.1 TTS utilizing voice [${voiceName}] for English...`);
          // Call Gemini 3.1 Flash TTS preview model to generate high-fidelity speech
          const response = await ai.models.generateContent({
            model: "gemini-3.1-flash-tts-preview",
            contents: [{ parts: [{ text: text }] }],
            config: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: voiceName }
                }
              }
            }
          });
          
          // Securely search all output parts for audio inlineData
          const parts = response.candidates?.[0]?.content?.parts;
          if (parts) {
            for (const part of parts) {
              if (part.inlineData && part.inlineData.data) {
                base64Audio = part.inlineData.data;
                break;
              }
            }
          }
        } else {
          console.log(`[TTS] Attempting premium Gemini 3.1 TTS model utilizing voice [${voiceName}] for non-English language [${lang}]...`);
          // Use gemini-3.1-flash-tts-preview which natively supports premium audio output in non-English languages (including Amharic!)
          // Instructing the model to read the Amharic text natively with a warm, natural male voice, human breathing, pauses, and tone.
          const prompt = lang === "am"
            ? `እባክህ የሚከተለውን የአማርኛ ጽሑፍ በሀብታም፣ ስኬታማ፣ ጥልቅ እና ማራኪ በሆነ የወንድ ድምፅ (wealthy, deep, rich, successful male voice / a prestigious executive tone) አንብበው። የንግግሩ ፍጥነት መካከለኛ ይሁን፣ በአረፍተ ነገሮች መካከል ተፈጥሯዊ የሰው ልጅ እረፍቶች (pauses) እና ትንፋሾችን ተጠቀም። ምንም ዓይነት መግቢያ፣ ሰላምታ፣ መግለጫ ወይም አስተያየት ሳትጨምር ጽሑፉን ብቻ በቀጥታ አንብበው፡\n\n${text}`
            : `Please read the following text aloud with a natural, professional, wealthy and deep masculine voice in the native language (${lang}). Ensure natural pacing, pauses, and executive confidence. Do not add any introduction or comments, just read the text exactly as written:\n\n${text}`;

          const response = await ai.models.generateContent({
            model: "gemini-3.1-flash-tts-preview",
            contents: [{ parts: [{ text: prompt }] }],
            config: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: voiceName }
                }
              }
            }
          });
          
          // Securely search all output parts for audio inlineData (Gemini 3.1 often returns thoughts/transcription as first part)
          const parts = response.candidates?.[0]?.content?.parts;
          if (parts) {
            for (const part of parts) {
              if (part.inlineData && part.inlineData.data) {
                base64Audio = part.inlineData.data;
                break;
              }
            }
          }
        }

        if (!base64Audio) {
          throw new Error(`No audio payload returned from Gemini model for language ${lang}`);
        }

        // Convert base64 raw PCM 16-bit Mono audio data to Buffer
        const pcmBuffer = Buffer.from(base64Audio, "base64");
        
        // Pack the raw PCM data into a playable standard WAV audio file (24kHz, 16-bit, Mono)
        const wavBuffer = pcmToWav(pcmBuffer, 24000);

        // Stream high-fidelity WAV audio to client with caching headers
        res.setHeader("Content-Type", "audio/wav");
        res.setHeader("Cache-Control", "public, max-age=86400");
        return res.send(wavBuffer);

      } catch (geminiError: any) {
        console.warn(`[TTS] Gemini premium TTS failed for ${lang}:`, geminiError.message || geminiError);
        
        // Fallback to Google Translate TTS API for short text
        if (text.length > 200) {
          throw new Error("Text length exceeds Google Translate fallback limit. Forcing client-side browser SpeechSynthesis fallback.");
        }

        console.log(`[TTS] Falling back to Google Translate TTS for language [${lang}] due to Gemini error...`);
        const googleTtsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=${lang}&client=tw-ob`;
        
        const fetchResponse = await fetch(googleTtsUrl, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
            "Referer": "https://translate.google.com/"
          }
        });

        if (!fetchResponse.ok) {
          throw new Error(`Google Translate TTS fallback request failed with status ${fetchResponse.status}`);
        }

        const audioBuffer = Buffer.from(await fetchResponse.arrayBuffer());
        res.setHeader("Content-Type", "audio/mpeg");
        res.setHeader("Cache-Control", "public, max-age=86400");
        return res.send(audioBuffer);
      }
    } catch (error: any) {
      console.error("[TTS] Failed to generate Text-to-Speech:", error);
      res.status(500).json({ error: "Failed to generate Text-to-Speech audio" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Custom Error Handler to always return JSON errors instead of HTML
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("[Server Error Handler]:", err);
    res.status(err.status || 500).json({
      error: err.message || "An unexpected server-side error occurred."
    });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

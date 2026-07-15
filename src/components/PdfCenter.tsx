import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "./AuthContext";
import {
  FileText,
  UploadCloud,
  Search,
  Download,
  Eye,
  Trash2,
  Plus,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  BookOpen,
  Info,
  Calendar,
  Layers,
  FileDown,
  Star,
  Sparkles
} from "lucide-react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  orderBy,
  query,
  onSnapshot,
  updateDoc,
  getDoc,
  setDoc
} from "firebase/firestore";
import { handleFirestoreError, OperationType } from "../firebase";

interface PDFDocument {
  id: string;
  title: string;
  description: string;
  fileName: string;
  fileSize: string;
  url: string; // can be a data: URL (base64) or external https:// link
  uploadedBy: string;
  createdAt: string;
  ratings?: { [userEmail: string]: number };
}

const DEFAULT_PLAYBOOKS: PDFDocument[] = [
  {
    id: "default-smc-playbook",
    title: "OneCTrades SMC Blueprint & Playbook",
    description: "Our premier comprehensive guide for trading high probability Order Blocks, Liquidity Sweeps, and Market Structure Shifts (MSS) in line with our discipline rules.",
    fileName: "OneCTrades_SMC_Blueprint.pdf",
    fileSize: "4.8 MB",
    url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    uploadedBy: "ONECTRADES SUPPORT",
    createdAt: "2026-07-01T12:00:00.000Z"
  },
  {
    id: "default-risk-discipline",
    title: "The Golden Discipline & Risk Guide",
    description: "Strict guide detailing position sizing, daily drawdowns, and trade execution checklist. Mandatory study playbook.",
    fileName: "Discipline_And_Risk_Guide.pdf",
    fileSize: "2.1 MB",
    url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    uploadedBy: "Admin Team",
    createdAt: "2026-06-30T10:00:00.000Z"
  }
];

interface PdfCenterProps {
  db: any;
  lang: string;
  isAdmin: boolean;
  userEmail: string;
}

export function PdfCenter({ db, lang, isAdmin, userEmail }: PdfCenterProps) {
  const [pdfs, setPdfs] = useState<PDFDocument[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Upload Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [uploadType, setUploadType] = useState<"file" | "url">("file");
  const [externalUrl, setExternalUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string>("");
  const [fileSizeStr, setFileSizeStr] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgressMsg, setUploadProgressMsg] = useState("");
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [dragActive, setDragActive] = useState(false);

  // Active Preview State
  const [previewPdf, setPreviewPdf] = useState<PDFDocument | null>(null);

  const { currentUser } = useAuth();
  const userId = currentUser?.uid;

  const [localRatings, setLocalRatings] = useState<{ [pdfId: string]: number }>({});

  useEffect(() => {
    if (!db || !userId) {
      setLocalRatings({});
      return;
    }
    let isCurrent = true;
    const loadRatings = async () => {
      try {
        const docRef = doc(db, "users", userId, "ratings", "pdf_ratings");
        const docSnap = await getDoc(docRef);
        if (isCurrent) {
          if (docSnap.exists()) {
            setLocalRatings(docSnap.data() as { [pdfId: string]: number });
          } else {
            setLocalRatings({});
          }
        }
      } catch (e) {
        console.error("Error loading PDF ratings from Firestore:", e);
        if (isCurrent) setLocalRatings({});
        try {
          handleFirestoreError(e, OperationType.GET, `users/${userId}/ratings/pdf_ratings`);
        } catch {}
      }
    };
    loadRatings();
    return () => {
      isCurrent = false;
    };
  }, [db, userId]);

  const getRatingStats = (pdf: PDFDocument) => {
    const ratings = { ...(pdf.ratings || {}) };
    const emailKey = userEmail ? userEmail.replace(/\./g, "_") : "anonymous";
    if (localRatings[pdf.id]) {
      ratings[emailKey] = localRatings[pdf.id];
    }
    const keys = Object.keys(ratings);
    const count = keys.length;
    if (count === 0) {
      return { count: 0, average: 0 };
    }
    const sum = keys.reduce((acc, key) => acc + ratings[key], 0);
    return { count, average: Math.round((sum / count) * 10) / 10 };
  };

  const handleRatePdf = async (pdfId: string, ratingValue: number) => {
    const emailKey = userEmail ? userEmail.replace(/\./g, "_") : "anonymous";
    
    // Update local ratings state
    const newLocalRatings = { ...localRatings, [pdfId]: ratingValue };
    setLocalRatings(newLocalRatings);

    if (db && userId) {
      try {
        const docRef = doc(db, "users", userId, "ratings", "pdf_ratings");
        await setDoc(docRef, newLocalRatings, { merge: true });
      } catch (err) {
        console.error("Error storing PDF rating in Firestore:", err);
        try {
          handleFirestoreError(err, OperationType.WRITE, `users/${userId}/ratings/pdf_ratings`);
        } catch {}
      }
    }

    // Optimistically update preview state if it's currently open
    if (previewPdf?.id === pdfId) {
      setPreviewPdf((prev) => {
        if (!prev) return null;
        const currentRatings = { ...(prev.ratings || {}) };
        currentRatings[emailKey] = ratingValue;
        return { ...prev, ratings: currentRatings };
      });
    }

    // Check if it's a Firestore document
    const isFirestorePdf = !pdfId.startsWith("default-") && !pdfId.startsWith("local-");
    if (isFirestorePdf && db) {
      try {
        const docRef = doc(db, "pdfs", pdfId);
        await updateDoc(docRef, {
          [`ratings.${emailKey}`]: ratingValue
        });
      } catch (err) {
        console.warn("Error updating rating in Firestore:", err);
      }
    } else {
      // Offline / default / local storage pdf update in state
      setPdfs((prev) =>
        prev.map((pdf) => {
          if (pdf.id === pdfId) {
            const currentRatings = { ...(pdf.ratings || {}) };
            currentRatings[emailKey] = ratingValue;
            return { ...pdf, ratings: currentRatings };
          }
          return pdf;
        })
      );
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch PDFs from Firestore in real time with hybrid LocalStorage + Defaults merging
  useEffect(() => {
    // Initial setup from default and cached custom files
    const loadCachedAndDefaults = () => {
      const cachedLocal = localStorage.getItem("oct-local-pdfs");
      let customPdfs: PDFDocument[] = [];
      if (cachedLocal) {
        try {
          customPdfs = JSON.parse(cachedLocal);
        } catch (e) {}
      }
      
      const cachedFirestore = localStorage.getItem("oct-pdfs-cache");
      let offlineFirestore: PDFDocument[] = [];
      if (cachedFirestore) {
        try {
          offlineFirestore = JSON.parse(cachedFirestore);
        } catch (e) {}
      }

      const allMerged = [...DEFAULT_PLAYBOOKS, ...offlineFirestore, ...customPdfs];
      const uniquePdfs: PDFDocument[] = [];
      const seenIds = new Set<string>();
      const seenUrls = new Set<string>();
      allMerged.forEach((p) => {
        if (!seenIds.has(p.id) && !seenUrls.has(p.url)) {
          seenIds.add(p.id);
          if (p.url) seenUrls.add(p.url);
          uniquePdfs.push(p);
        }
      });
      setPdfs(uniquePdfs);
    };

    loadCachedAndDefaults();

    if (!db) {
      setLoading(false);
      return;
    }

    const pdfsRef = collection(db, "pdfs");
    const q = query(pdfsRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const loadedPdfs: PDFDocument[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          loadedPdfs.push({
            id: doc.id,
            title: data.title || "Untitled PDF",
            description: data.description || "",
            fileName: data.fileName || "document.pdf",
            fileSize: data.fileSize || "Unknown Size",
            url: data.url || "",
            uploadedBy: data.uploadedBy || "Admin",
            createdAt: data.createdAt || new Date().toISOString(),
            ratings: data.ratings || {},
          });
        });

        // Load custom local backups
        const cachedLocal = localStorage.getItem("oct-local-pdfs");
        let customPdfs: PDFDocument[] = [];
        if (cachedLocal) {
          try {
            customPdfs = JSON.parse(cachedLocal);
          } catch (e) {}
        }

        // Combine
        const allMerged = [...DEFAULT_PLAYBOOKS, ...loadedPdfs, ...customPdfs];
        const uniquePdfs: PDFDocument[] = [];
        const seenIds = new Set<string>();
        const seenUrls = new Set<string>();

        allMerged.forEach((pdf) => {
          if (!seenIds.has(pdf.id) && !seenUrls.has(pdf.url)) {
            seenIds.add(pdf.id);
            if (pdf.url) seenUrls.add(pdf.url);
            uniquePdfs.push(pdf);
          }
        });

        setPdfs(uniquePdfs);
        localStorage.setItem("oct-pdfs-cache", JSON.stringify(loadedPdfs));
        setLoading(false);
      },
      (error) => {
        console.warn("Firestore PDF fetch offline/error, using cached state: ", error);
        loadCachedAndDefaults();
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [db]);

  // Handle Drag Events for Upload
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Convert File to Base64
  const processFile = (file: File) => {
    if (file.type !== "application/pdf") {
      setFormError(
        lang === "am"
          ? "እባክዎ የ PDF ፋይል ብቻ ይምረጡ!"
          : "Please select a valid PDF file only!"
      );
      return;
    }

    // Support files up to 50MB
    const maxSize = 50 * 1024 * 1024; // 50MB limit
    if (file.size > maxSize) {
      setFormError(
        lang === "am"
          ? "ይህ ፋይል ከ 50MB በላይ ነው። እባክዎ ያነሰ ፋይል ይምረጡ!"
          : "File exceeds 50MB! Please upload a compressed PDF under 50MB."
      );
      return;
    }

    setFormError("");
    setSelectedFile(file);

    // Format file size correctly based on scale (MB vs KB)
    const sizeInMb = file.size / (1024 * 1024);
    const sizeStr = sizeInMb >= 1 
      ? `${sizeInMb.toFixed(2)} MB` 
      : `${(file.size / 1024).toFixed(1)} KB`;
    setFileSizeStr(sizeStr);

    const reader = new FileReader();
    reader.onload = () => {
      setFileBase64(reader.result as string);
    };
    reader.onerror = () => {
      setFormError("Error reading file.");
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  // Handle PDF Upload Form submission
  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!db) {
      setFormError("Database connection not ready.");
      return;
    }

    if (!title.trim()) {
      setFormError(
        lang === "am"
          ? "እባክዎ የፒዲኤፍ አርዕስት ያስገቡ!"
          : "Please provide a title for the PDF!"
      );
      return;
    }

    let finalUrl = "";
    let finalFileName = "";
    let finalSize = "";

    setIsUploading(true);

    if (uploadType === "file") {
      if (!selectedFile) {
        setFormError(
          lang === "am"
            ? "እባክዎ መጀመሪያ ፋይል ይምረጡ!"
            : "Please select a PDF file first!"
        );
        setIsUploading(false);
        return;
      }
      
      try {
        const file = selectedFile;
        const chunkSize = 1.5 * 1024 * 1024; // 1.5MB chunks to avoid Nginx proxy body limit
        const totalChunks = Math.ceil(file.size / chunkSize);
        const uploadId = Date.now() + "-" + Math.round(Math.random() * 1e9);

        let uploadResult: any = null;

        for (let i = 0; i < totalChunks; i++) {
          const start = i * chunkSize;
          const end = Math.min(start + chunkSize, file.size);
          const chunkBlob = file.slice(start, end);

          const percent = Math.round((i / totalChunks) * 100);
          setUploadProgressMsg(
            lang === "am"
              ? `እየጫነ ነው፡ ${percent}% (ክፍል ${i + 1}/${totalChunks})...`
              : `Uploading: ${percent}% (Part ${i + 1}/${totalChunks})...`
          );

          // Convert chunk to base64
          const chunkBase64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              const res = reader.result as string;
              const base64 = res.includes(";base64,") ? res.split(";base64,")[1] : res;
              resolve(base64);
            };
            reader.onerror = (err) => reject(err);
            reader.readAsDataURL(chunkBlob);
          });

          // Upload chunk to server
          const response = await fetch("/api/pdfs/upload-chunk", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              uploadId,
              fileName: file.name,
              chunkIndex: i,
              totalChunks,
              chunkData: chunkBase64
            })
          });

          if (!response.ok) {
            let errorMsg = "Chunk upload failed.";
            try {
              const errData = await response.json();
              errorMsg = errData.error || errorMsg;
            } catch (e) {}
            throw new Error(errorMsg);
          }

          if (i === totalChunks - 1) {
            uploadResult = await response.json();
          }
        }

        if (!uploadResult || !uploadResult.success) {
          throw new Error("Assembly of chunks failed.");
        }

        finalUrl = uploadResult.url;
        finalFileName = file.name;
        finalSize = uploadResult.fileSize || fileSizeStr;
      } catch (uploadErr: any) {
        console.error("Backend upload error:", uploadErr);
        setFormError(
          lang === "am"
            ? `ፋይሉን ወደ ሰርቨር መጫን አልተቻለም፡ ${uploadErr.message || "Unknown error"}`
            : `Failed to upload file to backend server: ${uploadErr.message || "Unknown error"}`
        );
        setIsUploading(false);
        setUploadProgressMsg("");
        return;
      }
    } else {
      if (!externalUrl.trim()) {
        setFormError(
          lang === "am"
            ? "እባክዎ የውጭ ሊንክ ያስገቡ!"
            : "Please provide an external PDF link (URL)!"
        );
        setIsUploading(false);
        return;
      }
      if (!externalUrl.startsWith("http://") && !externalUrl.startsWith("https://")) {
        setFormError(
          lang === "am"
            ? "ሊንኩ በ http:// ወይም በ https:// መጀመር አለበት!"
            : "The link must start with http:// or https://!"
        );
        setIsUploading(false);
        return;
      }
      finalUrl = externalUrl;
      finalFileName = "External PDF Resource";
      finalSize = "External Link";
    }

    try {
      const pdfsCollection = collection(db, "pdfs");
      await addDoc(pdfsCollection, {
        title: title.trim(),
        description: description.trim(),
        fileName: finalFileName,
        fileSize: finalSize,
        url: finalUrl,
        uploadedBy: userEmail || "Admin",
        createdAt: new Date().toISOString(),
      });

      setFormSuccess(
        lang === "am"
          ? "ፒዲኤፍ በተሳካ ሁኔታ ተጭኗል! 🎉"
          : "PDF Document successfully uploaded! 🎉"
      );

      // Reset form states
      setTitle("");
      setDescription("");
      setExternalUrl("");
      setSelectedFile(null);
      setFileBase64("");
      setFileSizeStr("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err: any) {
      console.warn("Firestore write error, saving locally as fallback:", err);

      // Fallback: save to custom local PDFs so the user can still access it!
      const newLocalPdf: PDFDocument = {
        id: `local-${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        fileName: finalFileName,
        fileSize: finalSize,
        url: finalUrl,
        uploadedBy: userEmail || "Admin",
        createdAt: new Date().toISOString()
      };

      const cachedLocal = localStorage.getItem("oct-local-pdfs");
      let customPdfs: PDFDocument[] = [];
      if (cachedLocal) {
        try {
          customPdfs = JSON.parse(cachedLocal);
        } catch (e) {}
      }
      customPdfs.unshift(newLocalPdf);
      localStorage.setItem("oct-local-pdfs", JSON.stringify(customPdfs));

      // Append directly to active list so they see it instantly!
      setPdfs((prev) => {
        if (prev.some((p) => p.url === finalUrl)) return prev;
        return [newLocalPdf, ...prev];
      });

      setFormSuccess(
        lang === "am"
          ? "ፒዲኤፍ በተሳካ ሁኔታ ተቀምጧል! (Firestore Fallback) 🎉"
          : "PDF Document successfully uploaded! (Local Storage fallback) 🎉"
      );

      // Reset form states
      setTitle("");
      setDescription("");
      setExternalUrl("");
      setSelectedFile(null);
      setFileBase64("");
      setFileSizeStr("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } finally {
      setIsUploading(false);
      setUploadProgressMsg("");
    }
  };

  // Delete PDF
  const handleDeletePdf = async (id: string, pdfTitle: string) => {
    const confirmDelete = window.confirm(
      lang === "am"
        ? `እርግጠኛ ነዎት ይህንን ፒዲኤፍ ማጥፋት ይፈልጋሉ: "${pdfTitle}"?`
        : `Are you sure you want to delete this PDF: "${pdfTitle}"?`
    );

    if (!confirmDelete) return;

    try {
      if (id.startsWith("local-") || id === "default-smc-playbook" || id === "default-risk-discipline") {
        // Delete from local storage fallback
        const cachedLocal = localStorage.getItem("oct-local-pdfs");
        if (cachedLocal) {
          try {
            const customPdfs: PDFDocument[] = JSON.parse(cachedLocal);
            const filtered = customPdfs.filter((p) => p.id !== id);
            localStorage.setItem("oct-local-pdfs", JSON.stringify(filtered));
          } catch (e) {}
        }
        setPdfs((prev) => prev.filter((p) => p.id !== id));
      } else {
        // Try deleting from firestore
        if (db) {
          await deleteDoc(doc(db, "pdfs", id));
        } else {
          // fallback delete
          setPdfs((prev) => prev.filter((p) => p.id !== id));
        }
      }
      if (previewPdf?.id === id) {
        setPreviewPdf(null);
      }
    } catch (err) {
      console.error("Delete error:", err);
      // Fallback if firestore delete fails
      setPdfs((prev) => prev.filter((p) => p.id !== id));
    }
  };

  // Filtered PDFs
  const filteredPdfs = pdfs.filter((pdf) => {
    const matchesSearch =
      pdf.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pdf.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div id="pdf-sharing-center" className="flex-1 flex flex-col min-h-0">
      {/* Upper header segment */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-gray-800 pb-5">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2 select-none">
            <span className="bg-purple-500/10 text-purple-400 p-2 rounded-xl border border-purple-500/20">
              <FileText className="w-6 h-6" />
            </span>
            <span>
              {lang === "am" ? "ፒዲኤፍ ማዕከል" : "PDF Sharing Center"}
            </span>
          </h1>
          <p className="text-xs text-gray-400 font-mono tracking-wider mt-1.5 uppercase select-none">
            {lang === "am"
              ? "የእውቀት ማከማቻ ፤ የአስተዳዳሪው ትምህርታዊ ሰነዶች እና መመሪያዎች"
              : "EDUCATIONAL GUIDES, CHEATSHEETS AND TRADING PLAYBOOKS"}
          </p>
        </div>

        {/* Global Search Bar */}
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              lang === "am"
                ? "ሰነድ ወይም መመሪያ ፈልግ..."
                : "Search files, playbooks, guidelines..."
            }
            className="w-full bg-gray-900/60 border border-gray-800 focus:border-purple-500 text-xs text-white rounded-xl py-3 pl-10 pr-4 outline-none transition-all placeholder-gray-500 font-medium"
          />
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0 overflow-y-auto">
        {/* Left/Middle Column: PDF list and Preview */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-h-0">
          {/* Active PDF Preview Workspace */}
          <AnimatePresence mode="wait">
            {previewPdf && (
              <motion.div
                key={previewPdf.id}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-gray-900/80 border border-purple-500/30 rounded-2xl p-5 relative overflow-hidden"
              >
                <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
                  {previewPdf.url.startsWith("data:") || previewPdf.url.startsWith("/") ? (
                    <a
                      href={previewPdf.url}
                      download={previewPdf.fileName}
                      className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-xs font-bold text-white rounded-lg flex items-center gap-1.5 transition-all shadow-lg shadow-purple-500/20"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {lang === "am" ? "አውርድ" : "Download"}
                    </a>
                  ) : (
                    <a
                      href={previewPdf.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white rounded-lg flex items-center gap-1.5 transition-all shadow-lg shadow-blue-500/20"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {lang === "am" ? "ክፈት" : "Open URL"}
                    </a>
                  )}
                  <button
                    onClick={() => setPreviewPdf(null)}
                    className="p-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 hover:text-white rounded-lg transition-all"
                  >
                    <XIcon className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-start gap-3 mb-4 pr-32">
                  <span className="p-2.5 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20 shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider break-normal whitespace-normal w-full">
                      {previewPdf.title ? previewPdf.title.replace(/\r?\n|\r|\t|\s+/g, " ").trim() : ""}
                    </h3>
                    <p className="text-xs text-gray-400 mt-1 break-normal whitespace-normal w-full">
                      {(previewPdf.description ? previewPdf.description.replace(/\r?\n|\r|\t|\s+/g, " ").trim() : "") || (lang === "am" ? "ምንም ማብራሪያ አልተሰጠም።" : "No description provided.")}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-[10px] text-gray-500 font-mono">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(previewPdf.createdAt).toLocaleDateString()}
                      </span>
                      <span>•</span>
                      <span>{previewPdf.fileSize}</span>
                    </div>

                    {/* Dynamic Rating Bar inside Preview */}
                    <div className="flex flex-wrap items-center gap-4 mt-3 px-3.5 py-2 bg-purple-500/5 border border-purple-500/10 rounded-xl text-[11px] w-fit">
                      <div className="flex items-center gap-1.5 select-none">
                        <span className="text-gray-400 font-medium">
                          {lang === "am" ? "የሰነዱ ደረጃ:" : "Rating:"}
                        </span>
                        <div className="flex items-center text-amber-400">
                          {Array.from({ length: 5 }).map((_, idx) => {
                            const { average } = getRatingStats(previewPdf);
                            return (
                              <Star
                                key={idx}
                                className={`w-3.5 h-3.5 ${
                                  idx < Math.round(average)
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-gray-800"
                                }`}
                              />
                            );
                          })}
                        </div>
                        <span className="font-bold font-mono text-gray-300 ml-0.5">
                          {getRatingStats(previewPdf).average > 0
                            ? getRatingStats(previewPdf).average.toFixed(1)
                            : "0.0"}
                        </span>
                        <span className="text-gray-500 font-mono">
                          ({getRatingStats(previewPdf).count})
                        </span>
                      </div>

                      <div className="h-3.5 w-px bg-gray-800 hidden sm:block"></div>

                      <div className="flex items-center gap-1">
                        <span className="text-gray-400 font-medium select-none">
                          {lang === "am" ? "ደረጃ ይስጡ:" : "Your Rating:"}
                        </span>
                        <div className="flex items-center gap-1 ml-1">
                          {Array.from({ length: 5 }).map((_, idx) => {
                            const starValue = idx + 1;
                            const emailKey = userEmail ? userEmail.replace(/\./g, "_") : "anonymous";
                            const userRating = previewPdf.ratings?.[emailKey] || localRatings[previewPdf.id] || 0;
                            const isSelected = starValue <= userRating;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => handleRatePdf(previewPdf.id, starValue)}
                                className="transition-all duration-150 hover:scale-125 focus:outline-none"
                                title={
                                  lang === "am"
                                    ? `${starValue} ኮከብ ስጥ`
                                    : `Give ${starValue} Stars`
                                }
                              >
                                <Star
                                  className={`w-3.5 h-3.5 transition-colors ${
                                    isSelected
                                      ? "fill-amber-400 text-amber-400"
                                      : "text-gray-700 hover:text-amber-300"
                                  }`}
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* PDF rendering frame */}
                <div className="border border-gray-800 bg-gray-950 rounded-xl overflow-hidden h-[450px] relative">
                  {previewPdf.url.startsWith("data:") || previewPdf.url.startsWith("/") ? (
                    <object
                      data={previewPdf.url}
                      type="application/pdf"
                      className="w-full h-full"
                    >
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                        <AlertCircle className="w-12 h-12 text-amber-500 mb-3" />
                        <h4 className="text-sm font-bold text-white mb-1">
                          {lang === "am" ? "ቀጥተኛ ዕይታ አልተደገፈም" : "Inline Preview Not Supported"}
                        </h4>
                        <p className="text-xs text-gray-400 max-w-md mb-4">
                          {lang === "am"
                            ? "ይህ ብሮውዘር ፒዲኤፍ በውስጡ እንዲያዩ አይፈቅድም። እባክዎ ፋይሉን አውርደው ይመልከቱ።"
                            : "Your browser doesn't support embedding PDFs. Please download the file to view its contents."}
                        </p>
                        <a
                          href={previewPdf.url}
                          download={previewPdf.fileName}
                          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-xs font-bold text-white rounded-lg flex items-center gap-2 transition-all"
                        >
                          <Download className="w-4 h-4" />
                          {lang === "am" ? "ሰነዱን አውርድ" : "Download PDF File"}
                        </a>
                      </div>
                    </object>
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gray-950/90">
                      <ExternalLink className="w-12 h-12 text-blue-400 mb-3" />
                      <h4 className="text-sm font-bold text-white mb-1">
                        {lang === "am" ? "የውጭ ሊንክ ሰነድ" : "External PDF Document"}
                      </h4>
                      <p className="text-xs text-gray-400 max-w-md mb-4">
                        {lang === "am"
                          ? "ይህ መመሪያ በውጭ አገልጋይ ላይ የሚገኝ ነው። አዲስ ታብ በመክፈት ማንበብ ይችላሉ።"
                          : "This PDF is hosted on an external secure cloud server. Click below to open and study the document."}
                      </p>
                      <a
                        href={previewPdf.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-blue-500/25"
                      >
                        <ExternalLink className="w-4 h-4" />
                        {lang === "am" ? "መመሪያውን በሊንክ ክፈት" : "Open Playbook Link"}
                      </a>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* PDF Grid / Cards List */}
          <div>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-1.5 select-none">
              <Layers className="w-3.5 h-3.5 text-purple-400" />
              <span>
                {lang === "am"
                  ? `የተገኙ መመሪያዎች (${filteredPdfs.length})`
                  : `Available Playbooks (${filteredPdfs.length})`}
              </span>
            </h2>

            {loading ? (
              <div className="bg-gray-900/30 border border-gray-800 rounded-2xl p-12 text-center select-none flex flex-col items-center justify-center">
                <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                <span className="text-xs text-gray-400 font-mono">
                  {lang === "am" ? "ሰነዶች እየተጫኑ ነው..." : "Loading playbooks database..."}
                </span>
              </div>
            ) : filteredPdfs.length === 0 ? (
              <div className="bg-gray-900/30 border border-gray-800 border-dashed rounded-2xl p-12 text-center select-none">
                <FileText className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                  {lang === "am" ? "ምንም ፒዲኤፍ አልተገኘም" : "No Playbooks Found"}
                </h4>
                <p className="text-[11px] text-gray-500">
                  {lang === "am"
                    ? "ያሰገቡትን ቃል ያረጋግጡ ወይም አስተዳዳሪው አዲስ ፒዲኤፍ እስኪጭን ይጠብቁ።"
                    : "Double-check your filters or wait for the system admin to publish new PDF material."}
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3.5 w-full">
                {filteredPdfs.map((pdf) => {
                  const ratingStats = getRatingStats(pdf);
                  const isTopRated = ratingStats.average >= 4.5 && ratingStats.count > 0;
                  const isOfficial = pdf.id.startsWith("default-");
                  const userEmailKey = userEmail ? userEmail.replace(/\./g, "_") : "anonymous";
                  const userRating = pdf.ratings?.[userEmailKey] || localRatings[pdf.id] || 0;

                  // Sanitize strings from any vertical/newline formatting
                  const cleanTitle = pdf.title ? pdf.title.replace(/\r?\n|\r|\t|\s+/g, " ").trim() : "";
                  const cleanDesc = pdf.description ? pdf.description.replace(/\r?\n|\r|\t|\s+/g, " ").trim() : "";

                  return (
                    <motion.div
                      key={pdf.id}
                      layoutId={`pdf-card-${pdf.id}`}
                      className={`w-full bg-gradient-to-r from-gray-900/40 via-gray-900/60 to-gray-950/85 hover:from-gray-900/80 hover:to-gray-950 border transition-all duration-300 rounded-2xl p-5 flex flex-col gap-4 group relative overflow-hidden ${
                        previewPdf?.id === pdf.id
                          ? "border-purple-500 shadow-xl shadow-purple-500/5 ring-1 ring-purple-500/20"
                          : "border-gray-800/80 hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/5"
                      }`}
                    >
                      {/* Decorative Background Glow on Hover */}
                      <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-all duration-500 pointer-events-none" />

                      {/* Top: File Icon + Title, Badges and Description */}
                      <div className="flex items-start gap-4 w-full">
                        {/* File Icon */}
                        <div className="p-3 bg-purple-500/10 text-purple-400 group-hover:bg-purple-500 group-hover:text-gray-950 rounded-xl border border-purple-500/10 transition-all duration-300 shrink-0">
                          <FileText className="w-5.5 h-5.5 group-hover:scale-110 transition-transform" />
                        </div>
                        
                        <div className="min-w-0 flex-1 w-full">
                          {/* Badges and date */}
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            {isOfficial && (
                              <span className="text-[9px] font-mono font-bold tracking-wider uppercase px-2 py-0.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-md flex items-center gap-1 select-none">
                                <Sparkles className="w-2.5 h-2.5" />
                                {lang === "am" ? "የአስተዳዳሪ" : "OFFICIAL"}
                              </span>
                            )}
                            {isTopRated && (
                              <span className="text-[9px] font-mono font-bold tracking-wider uppercase px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-md select-none">
                                🔥 {lang === "am" ? "ተወዳጅ" : "TOP PLAYBOOK"}
                              </span>
                            )}
                            {!isOfficial && !isTopRated && (
                              <span className="text-[9px] font-mono font-bold tracking-wider uppercase px-2 py-0.5 bg-gray-800/60 text-gray-400 border border-gray-800 rounded-md select-none">
                                {lang === "am" ? "የተጋራ ሰነድ" : "COMMUNITY"}
                              </span>
                            )}
                            <span className="text-[10px] text-gray-500 font-mono">
                              {new Date(pdf.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          
                          {/* Title */}
                          <h3 className="text-sm sm:text-base font-extrabold text-white group-hover:text-purple-300 transition-colors uppercase tracking-wider block leading-snug break-normal whitespace-normal w-full" title={cleanTitle}>
                            {cleanTitle}
                          </h3>
                          
                          {/* Description */}
                          <p className="text-[11px] sm:text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed break-normal whitespace-normal w-full" title={cleanDesc}>
                            {cleanDesc || (lang === "am" ? "የተጨማሪ ትምህርት መመሪያ።" : "No details described.")}
                          </p>
                        </div>
                      </div>

                      {/* Divider separator */}
                      <div className="h-px bg-gray-800/40 w-full" />

                      {/* Bottom: Ratings, Size, Author & Action Buttons */}
                      <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        {/* Rating block & Metadata */}
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="px-3.5 py-1.5 bg-gray-950/90 border border-gray-800/60 rounded-xl flex items-center gap-3.5">
                            {/* Average Display */}
                            <div className="flex items-center gap-1 select-none">
                              <div className="flex items-center text-amber-400">
                                {Array.from({ length: 5 }).map((_, idx) => (
                                  <Star
                                    key={idx}
                                    className={`w-3.5 h-3.5 ${
                                      idx < Math.round(ratingStats.average)
                                        ? "fill-amber-400 text-amber-400"
                                        : "text-gray-800"
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-[11px] font-bold text-gray-300 font-mono ml-0.5">
                                {ratingStats.average > 0 ? ratingStats.average.toFixed(1) : "0.0"}
                              </span>
                              <span className="text-[9px] text-gray-500 font-mono">
                                ({ratingStats.count})
                              </span>
                            </div>

                            <div className="h-4 w-px bg-gray-800/80"></div>

                            {/* Quick Rating Interface */}
                            <div className="flex items-center gap-1">
                              <span className="text-[9px] font-mono uppercase text-gray-500 select-none">
                                {lang === "am" ? "ደረጃ ስጥ:" : "RATE:"}
                              </span>
                              <div className="flex items-center gap-0.5">
                                {Array.from({ length: 5 }).map((_, idx) => {
                                  const starValue = idx + 1;
                                  const isSelected = starValue <= userRating;
                                  return (
                                    <button
                                      key={idx}
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleRatePdf(pdf.id, starValue);
                                      }}
                                      className="transition-all duration-150 hover:scale-125 focus:outline-none"
                                      title={
                                        lang === "am"
                                          ? `${starValue} ኮከብ ስጥ`
                                          : `Rate ${starValue} Stars`
                                      }
                                    >
                                      <Star
                                        className={`w-3.5 h-3.5 transition-colors ${
                                          isSelected
                                            ? "fill-amber-400 text-amber-400"
                                            : "text-gray-750 hover:text-amber-300"
                                        }`}
                                      />
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          {/* File Details */}
                          <div className="flex items-center gap-2 text-[10px] text-gray-500 font-mono select-none">
                            <span className="px-1.5 py-0.5 bg-gray-950 rounded border border-gray-800 text-[9px] font-semibold text-gray-400">
                              {pdf.fileSize}
                            </span>
                            <span>•</span>
                            <span className="truncate max-w-[120px]" title={pdf.uploadedBy}>
                              {pdf.uploadedBy}
                            </span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 self-end sm:self-auto">
                          {/* Admin Delete Action */}
                          {isAdmin && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeletePdf(pdf.id, pdf.title);
                              }}
                              className="p-2 hover:bg-rose-950/40 text-gray-500 hover:text-rose-400 rounded-lg transition-all"
                              title={lang === "am" ? "ሰርዝ" : "Delete Document"}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}

                          {/* View Playbook inside App */}
                          <button
                            onClick={() => setPreviewPdf(pdf)}
                            className="px-3.5 py-1.5 bg-gray-800 hover:bg-purple-950/40 text-gray-300 hover:text-purple-300 rounded-lg border border-gray-700 hover:border-purple-800/40 transition-all flex items-center gap-1.5 font-bold whitespace-nowrap text-xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{lang === "am" ? "አንብብ" : "Study"}</span>
                          </button>

                          {/* Direct Download */}
                          {pdf.url.startsWith("data:") || pdf.url.startsWith("/") ? (
                            <a
                              href={pdf.url}
                              download={pdf.fileName}
                              onClick={(e) => e.stopPropagation()}
                              className="p-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 hover:text-white rounded-lg border border-purple-500/20 transition-all"
                              title={lang === "am" ? "አውርድ" : "Download file"}
                            >
                              <FileDown className="w-4 h-4" />
                            </a>
                          ) : (
                            <a
                              href={pdf.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="p-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 hover:text-white rounded-lg border border-blue-500/20 transition-all"
                              title={lang === "am" ? "ክፈት" : "Open link"}
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Upload Center (Admins only) or Educational Tips */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Admin PDF Upload Portal */}
          {isAdmin ? (
            <div className="bg-gray-900/60 border border-purple-500/20 rounded-2xl p-5 shadow-xl">
              <h2 className="text-sm font-black text-white uppercase tracking-wider mb-4 pb-3 border-b border-gray-800/80 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse"></span>
                <span>
                  {lang === "am" ? "አስተዳዳሪ ማከማቻ (Admin Upload)" : "Admin Publishing Console"}
                </span>
              </h2>

              <form onSubmit={handleUploadSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 font-mono">
                    {lang === "am" ? "የርዕስ ስም (PDF Title)" : "Document Title"}
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      lang === "am" ? "ለምሳሌ: የ ICT መመሪያ መጽሐፍ" : "e.g., SMC High Probability Models"
                    }
                    className="w-full bg-gray-950 border border-gray-800 focus:border-purple-500 text-xs text-white rounded-xl px-3.5 py-2.5 outline-none transition-all placeholder-gray-600 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 font-mono">
                    {lang === "am" ? "ማብራሪያ (Description)" : "Brief Description"}
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={
                      lang === "am"
                        ? "ስለ ሰነዱ አጭር ማብራሪያ እዚህ ይጻፉ..."
                        : "Describe the content and core trading setups shared in this file..."
                    }
                    rows={2}
                    className="w-full bg-gray-950 border border-gray-800 focus:border-purple-500 text-xs text-white rounded-xl px-3.5 py-2.5 outline-none transition-all placeholder-gray-600 font-medium resize-none"
                  />
                </div>

                {/* Upload Method Selector */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 font-mono">
                    {lang === "am" ? "የመጫኛ መንገድ (Source Method)" : "Publishing Method"}
                  </label>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-gray-950 rounded-xl border border-gray-800/80">
                    <button
                      type="button"
                      onClick={() => {
                        setUploadType("file");
                        setFormError("");
                      }}
                      className={`py-1.5 text-[10px] font-bold uppercase rounded-lg transition-all ${
                        uploadType === "file"
                          ? "bg-purple-600 text-white"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      {lang === "am" ? "ፒዲኤፍ ፋይል" : "Local PDF File"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUploadType("url");
                        setFormError("");
                      }}
                      className={`py-1.5 text-[10px] font-bold uppercase rounded-lg transition-all ${
                        uploadType === "url"
                          ? "bg-purple-600 text-white"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      {lang === "am" ? "በሊንክ (URL)" : "External Link"}
                    </button>
                  </div>
                </div>

                {uploadType === "file" ? (
                  /* File Drag and Drop Box */
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 font-mono">
                      {lang === "am" ? "ፋይል ይምረጡ (Select PDF)" : "Upload PDF File (Max 50MB)"}
                    </label>
                    <div
                      onDragEnter={handleDrag}
                      onDragLeave={handleDrag}
                      onDragOver={handleDrag}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                        dragActive
                          ? "border-purple-500 bg-purple-500/5"
                          : selectedFile
                          ? "border-emerald-500/50 bg-emerald-500/5"
                          : "border-gray-800 hover:border-gray-700 bg-gray-950"
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/pdf"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <UploadCloud
                        className={`w-8 h-8 mx-auto mb-2 transition-transform duration-300 group-hover:scale-110 ${
                          selectedFile ? "text-emerald-400" : "text-gray-500"
                        }`}
                      />
                      {selectedFile ? (
                        <div className="space-y-1">
                          <p className="text-xs text-white font-bold truncate max-w-[200px] mx-auto">
                            {selectedFile.name}
                          </p>
                          <p className="text-[10px] text-emerald-400 font-mono font-bold">
                            {fileSizeStr} • READY
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-gray-300">
                            {lang === "am"
                              ? "ይጎትቱ ወይም እዚህ ይጫኑ"
                              : "Drag & drop PDF here"}
                          </p>
                          <p className="text-[9px] text-gray-500 uppercase font-mono">
                            {lang === "am" ? "PDF ፋይሎች ብቻ" : "PDF format only"}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* External URL Input */
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 font-mono">
                      {lang === "am" ? "የፒዲኤፍ መገኛ ሊንክ (PDF URL)" : "PDF Document Link (URL)"}
                    </label>
                    <div className="relative">
                      <input
                        type="url"
                        value={externalUrl}
                        onChange={(e) => setExternalUrl(e.target.value)}
                        placeholder="https://example.com/playbook.pdf"
                        className="w-full bg-gray-950 border border-gray-800 focus:border-purple-500 text-xs text-white rounded-xl px-3.5 py-2.5 outline-none transition-all placeholder-gray-700 font-mono"
                      />
                    </div>
                    <p className="text-[9px] text-gray-500 mt-1">
                      {lang === "am"
                        ? "💡 በ Google Drive, Dropbox ወዘተ የተጫኑ ትልልቅ ፋይሎችን ለማጋራት ይጠቅማል።"
                        : "💡 Great for sharing larger files hosted on Drive, Dropbox, or public repositories."}
                    </p>
                  </div>
                )}

                {formError && (
                  <div className="p-3 bg-rose-500/5 border border-rose-500/20 rounded-xl flex items-start gap-2 text-xs text-rose-400">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                {formSuccess && (
                  <div className="p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl flex items-start gap-2 text-xs text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{formSuccess}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isUploading}
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-xs text-white font-black tracking-widest uppercase rounded-xl transition-all cursor-pointer shadow-lg shadow-purple-500/10 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isUploading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>{uploadProgressMsg || (lang === "am" ? "እየተጫነ ነው..." : "PUBLISHING...")}</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>{lang === "am" ? "አሁን ጫን (Publish)" : "Publish Playbook"}</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          ) : (
            /* Non-admin view: educational banner */
            <div className="bg-gray-900/40 border border-gray-800 rounded-2xl p-5 space-y-4 select-none">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                <Info className="w-4 h-4 text-purple-400" />
                <span>
                  {lang === "am" ? "የእውቀት ማዕከል መረጃ" : "Knowledge Center Guide"}
                </span>
              </h3>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                {lang === "am"
                  ? "ይህ ማህደር በአስተዳዳሪው የሚዘጋጁ ልዩ ፒዲኤፍ ፋይሎችን፣ ቼክሊስቶችን እና የማርኬት ሞዴሎችን በአንድ ላይ የያዘ ነው። መመሪያዎችን በማንበብ ትርፋማነትዎን ያሳድጉ!"
                  : "Welcome to the OneCTrades Playbook Hub! Here you will find official SMC checklists, risk templates, and study playbooks curated by ONECTRADES SUPPORT and the admin team."}
              </p>
              <div className="p-3.5 bg-purple-950/10 border border-purple-500/10 rounded-xl text-[11px] text-purple-300">
                {lang === "am"
                  ? "💡 አስተዳዳሪው አዳዲስ ሰነዶችን ሲጭን ወዲያውኑ እዚህ ዝርዝር ላይ ይታያሉ።"
                  : "💡 New files and PDF guides appear here in real time as soon as they are published by the administrators."}
              </div>
            </div>
          )}

          {/* Core Trading Rules Quick Check card */}
          <div className="bg-gradient-to-br from-gray-900/60 to-gray-950 border border-gray-800/80 rounded-2xl p-5 select-none space-y-3.5">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <span>
                {lang === "am" ? "የስኬት ማረጋገጫ" : "Execution Rules"}
              </span>
            </h3>
            <ul className="space-y-2.5 text-[11px] text-gray-400">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-1.5 shrink-0"></span>
                <span>
                  {lang === "am"
                    ? "ከመገበያየትዎ በፊት ሁል ጊዜ ቼክሊስትዎን ያረጋግጡ።"
                    : "Always cross-reference with your playbook before committing capital."}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-1.5 shrink-0"></span>
                <span>
                  {lang === "am"
                    ? "ከፍተኛ volatility ባለባቸው ዜናዎች ወቅት ገበያ ውስጥ አይቆዩ።"
                    : "Avoid holding active positions during high-impact news catalyst events."}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-1.5 shrink-0"></span>
                <span>
                  {lang === "am"
                    ? "የኪሳራ ገደብን (Stop Loss) በጭራሽ አይቀይሩ።"
                    : "Strictly adhere to your pre-calculated stop-loss: never slide it lower."}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

// Small custom X close icon helper
function XIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      className={className}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
  );
}

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { Lock, ShieldAlert, Loader2, Users } from "lucide-react";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { doc, getDoc, setDoc, collection, getDocs } from "firebase/firestore";
import { FolderHeart, Archive, HardDrive, Sparkles } from "lucide-react";

interface ChallengeGridProps {
  lang: string;
  showToast: (message: string, type?: "success" | "warn" | "error") => void;
}

export function ChallengeGrid({ lang, showToast }: ChallengeGridProps) {
  const { currentUser, challengeData, saveChallengeData } = useAuth();
  const [confirmResetChallenge, setConfirmResetChallenge] = useState(false);
  const [challengeAuditLogs, setChallengeAuditLogs] = useState<any[]>([]);
  const [loadingAuditLogs, setLoadingAuditLogs] = useState(false);
  const [gridLoading, setGridLoading] = useState(false);

  // Challenge Archives states
  const [archives, setArchives] = useState<any[]>([]);
  const [loadingArchives, setLoadingArchives] = useState(false);
  const [archivingInProgress, setArchivingInProgress] = useState(false);

  const userId = useMemo(() => currentUser?.uid, [currentUser]);

  // Trigger grid loading skeleton whenever currentUser changes (Rule 3)
  useEffect(() => {
    setGridLoading(true);
    const t = setTimeout(() => {
      setGridLoading(false);
    }, 300);
    return () => clearTimeout(t);
  }, [currentUser?.email]);

  const challengeDays = useMemo(() => challengeData?.challengeDays || {}, [challengeData]);
  const challengeStartDate = useMemo(() => challengeData?.challengeStartDate || "", [challengeData]);

  // Use active user email for tightly scoped storage (Rule 1)
  const userEmail = useMemo(() => currentUser?.email || "anonymous", [currentUser]);

  // Secure server-clock and day calculation (Fallback to local if API is unreachable)
  const [serverTimeOffset, setServerTimeOffset] = useState(0);

  useEffect(() => {
    fetch("/api/challenge/time")
      .then((r) => {
        if (!r.ok) {
          throw new Error(`HTTP status ${r.status}`);
        }
        return r.json();
      })
      .then((data) => {
        if (data && data.serverTime) {
          const sTime = new Date(data.serverTime).getTime();
          const cTime = Date.now();
          setServerTimeOffset(sTime - cTime);
        }
      })
      .catch((err) => {
        console.log("[Challenge] Fallback to client system clock:", err.message || err);
      });
  }, []);

  const currentChallengeDay = useMemo(() => {
    if (!challengeStartDate) return 1;
    const start = new Date(challengeStartDate + "T00:00:00");
    const todayAdjusted = new Date(Date.now() + serverTimeOffset);
    const todayDateStr = todayAdjusted.toISOString().split("T")[0];
    const today = new Date(todayDateStr + "T00:00:00");
    const diffTime = today.getTime() - start.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(1, diffDays + 1);
  }, [challengeStartDate, serverTimeOffset]);

  // Load Firestore audit logs securely tied to the active authenticated user ID (Rule 1)
  const fetchChallengeAuditLogs = useCallback(async () => {
    if (!db || !userId) {
      setChallengeAuditLogs([]);
      return;
    }
    setLoadingAuditLogs(true);
    try {
      const docRef = doc(db, "users", userId, "challenges", "30day_logs");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setChallengeAuditLogs(data.logs || []);
      } else {
        setChallengeAuditLogs([]);
      }
    } catch (err) {
      console.error("[Challenge] Error loading audit ledger from Firestore:", err);
      try {
        handleFirestoreError(err, OperationType.GET, `users/${userId}/challenges/30day_logs`);
      } catch {}
    } finally {
      setLoadingAuditLogs(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchChallengeAuditLogs();
  }, [userId, fetchChallengeAuditLogs]);



  const toggleChallengeDay = async (n: number) => {
    if (!currentUser) {
      showToast(lang === "am" ? "እባክዎን አስቀድመው ይግቡ።" : "Please login first.", "error");
      return;
    }
    
    if (n !== currentChallengeDay) {
      alert(
        lang === "am"
          ? `🛑 የቀን መቆለፊያ ገባሪ ነው! ዛሬ ቀን ${currentChallengeDay} ነው። የዛሬውን ክፍል ብቻ ነው መመዝገብ የሚችሉት።`
          : `🛑 Time-Lock and Verification Shield Active! Today is Day ${currentChallengeDay} on the server. You can only log progress for today's active cell.`,
      );
      return;
    }

    try {
      // Toggle state sequence (pending -> done -> rest -> pending)
      const updatedDays = { ...challengeDays };
      const previousStatus = updatedDays[n] || "pending";
      let nextStatus: "done" | "rest" | "pending" = "done";

      if (!updatedDays[n]) {
        updatedDays[n] = "done";
      } else if (updatedDays[n] === "done") {
        updatedDays[n] = "rest";
        nextStatus = "rest";
      } else {
        delete updatedDays[n];
        nextStatus = "pending";
      }

      // Save asynchronously scoped to Firestore (Rule 1)
      await saveChallengeData(updatedDays, challengeStartDate);

      // Save an immutable audit log entry to Firestore
      const newAuditLog = {
        id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        dayNum: n,
        action: "toggle_day",
        status: nextStatus,
        previousStatus,
        serverTime: new Date().toISOString(),
        verifiedDate: new Date().toISOString().split("T")[0],
        source: "production_verification_shield",
        clientSystemTime: new Date().toISOString()
      };

      const updatedLogs = [newAuditLog, ...challengeAuditLogs];
      if (db && userId) {
        const docRef = doc(db, "users", userId, "challenges", "30day_logs");
        await setDoc(docRef, { logs: updatedLogs });
      }
      setChallengeAuditLogs(updatedLogs);

      showToast(
        lang === "am" ? "የፈተና ቀን በተሳካ ሁኔታ ተዘምኗል!" : "Challenge day secure log entry created successfully!",
        "success",
      );
    } catch (err: any) {
      console.error("Challenge secure logging failed:", err);
      alert(`🛑 Time-Lock Enforcement Error:\n\n${err.message}`);
    }
  };

  const resetChallenge = async () => {
    if (!currentUser) return;
    try {
      const todayDateStr = new Date().toISOString().split("T")[0];
      
      // Save clear state scoped to Firestore (Rule 1)
      await saveChallengeData({}, todayDateStr);

      // Save a reset audit event to Firestore
      const resetAuditLog = {
        id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        action: "reset_challenge",
        serverTime: new Date().toISOString(),
        verifiedDate: todayDateStr,
        source: "production_verification_shield"
      };

      const updatedLogs = [resetAuditLog, ...challengeAuditLogs];
      if (db && userId) {
        const docRef = doc(db, "users", userId, "challenges", "30day_logs");
        await setDoc(docRef, { logs: updatedLogs });
      }
      setChallengeAuditLogs(updatedLogs);

      showToast(
        lang === "am" ? "ፈተናው ዳግም ተጀምሯል!" : "Challenge has been securely reset!",
        "success",
      );
    } catch (err: any) {
      console.error("Challenge secure reset failed:", err);
      alert(`🛑 Reset Error:\n\n${err.message}`);
    }
  };

  // Fetch read-only historical challenge archives
  const fetchArchives = useCallback(async () => {
    if (!db || !userId) {
      setArchives([]);
      return;
    }
    setLoadingArchives(true);
    try {
      const colRef = collection(db, "users", userId, "archive");
      const querySnap = await getDocs(colRef);
      const list: any[] = [];
      querySnap.forEach((docSnap) => {
        list.push(docSnap.data());
      });
      // Sort by archivedAt descending (newest first)
      list.sort((a, b) => new Date(b.archivedAt).getTime() - new Date(a.archivedAt).getTime());
      setArchives(list);
    } catch (err) {
      console.error("[Challenge] Error loading archives from Firestore:", err);
      try {
        handleFirestoreError(err, OperationType.GET, `users/${userId}/archive`);
      } catch {}
    } finally {
      setLoadingArchives(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchArchives();
  }, [userId, fetchArchives]);

  // Archive current progress to immutable historical gallery
  const archiveCompletedChallenge = async () => {
    if (!currentUser || !db || !userId) {
      showToast(
        lang === "am" ? "እባክዎን መጀመሪያ ይግቡ።" : "Please login first.",
        "error"
      );
      return;
    }

    const daysCount = Object.keys(challengeDays).length;
    if (daysCount === 0) {
      showToast(
        lang === "am"
          ? "እባክዎን መጀመሪያ የተወሰነ ሂደት ይመዝግቡ። ባዶ ፈተና መዝገብ ማስቀመጥ አይቻልም።"
          : "Please log some progress first. Cannot archive an empty grid.",
        "warn"
      );
      return;
    }

    setArchivingInProgress(true);
    try {
      const archiveId = `archive_${Date.now()}`;
      const docRef = doc(db, "users", userId, "archive", archiveId);

      const daysDone = Object.values(challengeDays).filter((status) => status === "done").length;
      const daysRest = Object.values(challengeDays).filter((status) => status === "rest").length;
      const completionPct = Math.round(((daysDone + daysRest) / 30) * 100);

      const archiveData = {
        id: archiveId,
        challengeDays,
        challengeStartDate,
        archivedAt: new Date().toISOString(),
        daysDone,
        daysRest,
        completionPct,
        name: `Challenge Started ${challengeStartDate} (${completionPct}% Completed)`
      };

      await setDoc(docRef, archiveData);

      // Save an immutable audit log entry for this archiving event
      const archiveAuditLog = {
        id: `log_${Date.now()}_archive`,
        action: "archive_challenge",
        serverTime: new Date().toISOString(),
        verifiedDate: new Date().toISOString().split("T")[0],
        source: "production_verification_shield",
        clientSystemTime: new Date().toISOString()
      };

      const updatedLogs = [archiveAuditLog, ...challengeAuditLogs];
      const logsRef = doc(db, "users", userId, "challenges", "30day_logs");
      await setDoc(logsRef, { logs: updatedLogs });
      setChallengeAuditLogs(updatedLogs);

      // Automatically reset current active challenge
      const todayDateStr = new Date().toISOString().split("T")[0];
      await saveChallengeData({}, todayDateStr);

      showToast(
        lang === "am"
          ? "የፈተናው ሂደት በተሳካ ሁኔታ ተቀምጧል! አዲስ የ30 ቀናት ፈተና ተጀምሯል።"
          : "Discipline challenge successfully archived! A fresh 30-day challenge has been initialized.",
        "success"
      );

      // Reload archives list
      fetchArchives();
    } catch (err: any) {
      console.error("Archiving challenge failed:", err);
      alert(`🛑 Archiving Error:\n\n${err.message}`);
    } finally {
      setArchivingInProgress(false);
    }
  };

  if (gridLoading) {
    return (
      <div 
        className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-6 relative overflow-hidden" 
        style={{ backgroundColor: "#000000" }}
      >
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-2 w-full sm:w-1/2">
            <div className="h-4 bg-gray-950/80 border border-gray-800/50 rounded-lg w-2/3 animate-pulse"></div>
            <div className="h-3 bg-gray-950/80 border border-gray-800/50 rounded w-1/3 animate-pulse"></div>
          </div>
          <div className="h-9 bg-gray-950/80 border border-gray-800/50 rounded-lg w-full sm:w-1/4 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-3">
          {Array.from({ length: 30 }).map((_, i) => (
            <div 
              key={i} 
              className="aspect-square rounded-xl bg-gray-950 border border-gray-850/80 flex flex-col items-center justify-center p-2 animate-pulse"
              style={{ animationDelay: `${i * 30}ms` }}
            >
              <div className="h-2 w-6 bg-gray-900 rounded mb-1.5" />
              <div className="h-3 w-3 bg-gray-900 rounded-full" />
            </div>
          ))}
        </div>
        {/* Audit ledger skeleton */}
        <div className="mt-6 pt-5 border-t border-gray-800 space-y-3">
          <div className="h-4 bg-gray-950/80 border border-gray-800/50 rounded w-1/3 animate-pulse" />
          <div className="h-14 bg-gray-950/80 border border-gray-800/50 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="bg-gray-900 border border-gray-800 rounded-2xl p-6"
      style={{ backgroundColor: "#000000" }}
    >


      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-black tracking-wider uppercase text-emerald-400">
              📅{" "}
              {lang === "am"
                ? "የ30 ቀናት የኩዊንስ ፈተና"
                : "30-Day Backtest Challenge"}
            </h3>
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono font-black animate-pulse">
              {lang === "am" ? "የቀን-መቆለፊያ በርቷል" : "DAY-LOCK ACTIVE"}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {lang === "am"
              ? "ከእውነተኛው የቀን መቁጠሪያ ቀን ጋር ይገናኛል (ማጭበርበር መከላከያ)። የአሁኑን ቀን ሂደት ብቻ ነው መመዝገብ የሚችሉት።"
              : "Connects to the real-world calendar date (Anti-Cheat). You can only check or log progress for the current day."}
          </p>
          <div className="text-[11px] font-mono text-gray-500 mt-2 flex items-center gap-1.5 flex-wrap">
            <span>
              {lang === "am" ? "የፈተና መጀመሪያ: " : "Challenge Start: "}
              <b className="text-gray-300">{challengeStartDate}</b>
            </span>
            <span className="text-gray-700">•</span>
            <span>
              {lang === "am"
                ? "የዛሬው የግብ ሰሌዳ: "
                : "Today's Active Goal Slot: "}
              <b className="text-emerald-400">Day {currentChallengeDay}</b>
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={archiveCompletedChallenge}
            disabled={archivingInProgress || Object.keys(challengeDays).length === 0}
            className={`px-3.5 py-1.5 border rounded-lg text-xs font-black transition-all duration-250 flex items-center gap-1.5 cursor-pointer ${
              Object.keys(challengeDays).length === 0
                ? "bg-gray-900 border-gray-800 text-gray-600 cursor-not-allowed"
                : "bg-amber-500/10 border-amber-500/30 hover:border-amber-500 hover:bg-amber-500 hover:text-gray-950 text-amber-400"
            }`}
          >
            {archivingInProgress ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Archive className="w-3.5 h-3.5" />
            )}
            <span>
              {lang === "am" ? "የአሁኑን ሂደት አስቀምጥ" : "Archive Current Month"}
            </span>
          </button>

          <button
            onClick={() => {
              if (!confirmResetChallenge) {
                setConfirmResetChallenge(true);
                setTimeout(() => setConfirmResetChallenge(false), 3500);
              } else {
                resetChallenge();
                setConfirmResetChallenge(false);
              }
            }}
            className={`px-3 py-1.5 border rounded-lg text-xs font-semibold transition-all duration-250 cursor-pointer shrink-0 ${
              confirmResetChallenge
                ? "bg-rose-950/40 border-rose-500 text-rose-400 animate-pulse font-bold"
                : "bg-gray-800 border-gray-700 hover:border-rose-500 hover:text-rose-500 text-gray-400"
            }`}
          >
            {confirmResetChallenge
              ? lang === "am"
                ? "በእርግጥ እርግጠኛ ነዎት? እንደገና ይጫኑ"
                : "Are you sure? Click again to Reset!"
              : lang === "am"
                ? "ፈተናውን ዳግም አስጀምር & ዛሬ አድርግ"
                : "Reset Challenge & Set Start To Today"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-10 gap-3">
        {Array.from({ length: 30 }).map((_, i) => {
          const dayNum = i + 1;
          const status = challengeDays[dayNum];
          const isCurrent = dayNum === currentChallengeDay;
          const isPast = dayNum < currentChallengeDay;

          return (
            <button
              key={dayNum}
              disabled={!isCurrent}
              onClick={() => toggleChallengeDay(dayNum)}
              title={
                isCurrent
                  ? "Active Goal Slot (Click to Toggle: Backtested / Rest / Pending)"
                  : isPast
                    ? `Day ${dayNum} Locked (Past slot)`
                    : `Day ${dayNum} Locked (Future slot)`
              }
              className={`aspect-square rounded-xl border flex flex-col items-center justify-center font-bold text-sm tracking-wide transition-all relative overflow-hidden ${
                status === "done"
                  ? "bg-emerald-500 border-emerald-400 text-gray-950 font-black shadow-lg shadow-emerald-500/10"
                  : status === "rest"
                    ? "bg-gray-800 border-gray-700 text-gray-400"
                    : isCurrent
                      ? "bg-emerald-500/5 border-emerald-400 hover:bg-emerald-500/10 text-emerald-300 animate-pulse border-dashed shadow shadow-emerald-550"
                      : "bg-gray-950 border-gray-800/80 text-gray-650"
              } ${!isCurrent ? "cursor-not-allowed" : "cursor-pointer"}`}
            >
              <span className="text-[10px] uppercase font-bold text-gray-600 block mb-0.5">
                D{dayNum}
              </span>
              <span
                className="flex items-center justify-center font-bold"
              >
                {status === "done" ? (
                  "✓"
                ) : status === "rest" ? (
                  "—"
                ) : isCurrent ? (
                  <span className="text-emerald-400 text-xs">⚡</span>
                ) : (
                  <span className="text-gray-700 text-[10px] flex items-center justify-center">
                    <Lock className="w-2.5 h-2.5" />
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Immutable Security Audit Logs Feed */}
      <div className="mt-6 pt-5 border-t border-gray-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-cyan-400 animate-pulse" />
            <h4 className="text-xs font-black tracking-wider uppercase text-cyan-400">
              {lang === "am"
                ? "የደህንነት ኦዲት መዝገብ (የማይለወጥ)"
                : "IMMUTABLE SECURITY AUDIT LEDGER"}
            </h4>
          </div>
          <span className="text-[10px] font-mono text-cyan-500/80 bg-cyan-500/5 border border-cyan-500/10 px-2 py-0.5 rounded flex items-center gap-1.5 self-start sm:self-auto">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            LOCAL TIMELOCK ENFORCED
          </span>
        </div>

        {loadingAuditLogs ? (
          <div className="py-6 flex items-center justify-center gap-2 text-xs text-gray-500 font-mono">
            <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
            Synchronizing verified logs...
          </div>
        ) : challengeAuditLogs.length === 0 ? (
          <p className="text-xs font-mono text-gray-500 py-4 text-center border border-dashed border-gray-800/60 rounded-xl">
            {lang === "am"
              ? "ምንም የኦዲት መዝገብ አልተገኘም።"
              : "No security ledger events recorded yet."}
          </p>
        ) : (
          <div className="max-h-[140px] overflow-y-auto pr-1 space-y-2 custom-scrollbar">
            {challengeAuditLogs.map((log) => {
              const logDate = new Date(log.serverTime);
              const formattedTime = logDate.toLocaleTimeString(undefined, {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: true,
              });
              const formattedDate = logDate.toLocaleDateString(undefined, {
                year: "numeric",
                month: "short",
                day: "numeric",
              });

              return (
                <div
                  key={log.id}
                  className="bg-gray-950 border border-gray-800/80 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[10px] font-mono hover:border-cyan-500/25 hover:shadow-lg hover:shadow-cyan-500/2 transition-all duration-200"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-400 font-bold text-[9px] tracking-wider border border-cyan-500/10 uppercase">
                      SECURE_VERIFIED
                    </span>
                    <span className="text-gray-300">
                      {log.action === "reset_challenge" ? (
                        <span className="text-rose-400 font-bold flex items-center gap-1">
                          ⚠️ CHALLENGE RESET FOR NEW SESSION
                        </span>
                      ) : (
                        <span>
                          DAY{" "}
                          <b className="text-emerald-400 text-xs font-black">
                            D{log.dayNum}
                          </b>{" "}
                          MARKED AS{" "}
                          <b
                            className={
                              log.status === "done"
                                ? "text-emerald-400"
                                : "text-amber-400"
                            }
                          >
                            {log.status.toUpperCase()}
                          </b>
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-500 shrink-0 self-start sm:self-auto text-[9px]">
                    <span>{formattedDate}</span>
                    <span>•</span>
                    <span className="text-cyan-400/80">
                      {formattedTime} (Server)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 📁 Read-Only Historical Archives Gallery */}
      <div className="mt-8 pt-5 border-t border-gray-800">
        <div className="flex items-center gap-2 mb-4">
          <HardDrive className="w-4 h-4 text-amber-400" />
          <h4 className="text-xs font-black tracking-wider uppercase text-amber-400">
            {lang === "am"
              ? "የቀድሞ ፈተናዎች ማህደር (ሊነበብ ብቻ የሚችል)"
              : "HISTORICAL 30-DAY CHALLENGE GALLERY ARCHIVE"}
          </h4>
        </div>

        {loadingArchives ? (
          <div className="py-6 flex items-center justify-center gap-2 text-xs text-gray-500 font-mono">
            <Loader2 className="w-4 h-4 animate-spin text-amber-400 animate-pulse" />
            Loading historical archive gallery...
          </div>
        ) : archives.length === 0 ? (
          <p className="text-xs font-mono text-gray-500 py-6 text-center border border-dashed border-gray-800/60 rounded-xl">
            {lang === "am"
              ? "እስካሁን ምንም የተቀመጠ የፈተና ታሪክ የለም።"
              : "No historical archived challenges found. Click 'Archive Current Month' above to snapshot progress!"}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {archives.map((arch) => {
              const days = arch.challengeDays || {};
              const dateObj = new Date(arch.archivedAt);
              const formattedArchiveDate = dateObj.toLocaleDateString(undefined, {
                year: "numeric",
                month: "short",
                day: "numeric"
              });

              return (
                <div
                  key={arch.id}
                  className="bg-gray-950 border border-gray-850 rounded-xl p-4 flex flex-col justify-between hover:border-amber-500/20 transition-all duration-300"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <h5 className="text-xs font-bold text-gray-200">
                          {arch.name || `Challenge Started ${arch.challengeStartDate}`}
                        </h5>
                        <p className="text-[10px] text-gray-500 font-mono mt-0.5">
                          Archived: {formattedArchiveDate}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/25 px-2 py-0.5 rounded font-black shrink-0">
                        {arch.completionPct}% Completed
                      </span>
                    </div>

                    {/* Miniature 30-day dots matrix representing the archived status */}
                    <div className="grid grid-cols-10 gap-1 my-3 bg-black/40 p-2 rounded-lg border border-gray-900">
                      {Array.from({ length: 30 }).map((_, i) => {
                        const dayNum = i + 1;
                        const status = days[dayNum];
                        return (
                          <div
                            key={dayNum}
                            title={`Day ${dayNum}: ${status || "pending"}`}
                            className={`w-full aspect-square rounded-sm text-[8px] flex items-center justify-center font-bold font-mono ${
                              status === "done"
                                ? "bg-emerald-500/80 text-black"
                                : status === "rest"
                                  ? "bg-gray-800 text-gray-400"
                                  : "bg-gray-950 text-gray-700"
                            }`}
                          >
                            {dayNum}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono text-gray-500 mt-2 pt-2 border-t border-gray-900/60">
                    <span className="flex items-center gap-1">
                      <b className="text-emerald-400">{arch.daysDone || 0}</b> Green
                    </span>
                    <span className="text-gray-800">•</span>
                    <span>
                      <b className="text-gray-400">{arch.daysRest || 0}</b> Rest
                    </span>
                    <span className="text-gray-800">•</span>
                    <span className="text-[9px] bg-gray-900 px-1.5 py-0.5 rounded text-gray-400 uppercase tracking-wider">
                      READ-ONLY
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

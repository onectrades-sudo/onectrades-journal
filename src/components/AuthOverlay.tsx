import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { compressImage } from '../utils/imageCompressor';
import { Lock, Mail, Phone, User, Key, KeyRound, Sparkles, RefreshCw, Eye, EyeOff, TrendingUp } from 'lucide-react';
import { doc, getDoc, collection, setDoc, updateDoc, getDocs, query, where } from 'firebase/firestore';
import emailjs from '@emailjs/browser';
import { BrandLogo } from './BrandLogo';
import { useAuth } from './AuthContext';

interface AuthOverlayProps {
  db: any;
  onGrantAccess: (profile: any) => void;
  userEmail: string; // From runtime environment metadata
  initialView?: 'access' | 'login' | 'setup' | 'forgot' | 'reset-otp' | 'new-pwd' | 'otp' | 'pending';
  onClose?: () => void;
  lang?: string;
}

const COUNTRIES_RAW = [
  { code: '+251', flag: '🇪🇹', iso: 'ET' },
  { code: '+1', flag: '🇺🇸', iso: 'US' },
  { code: '+1', flag: '🇨🇦', iso: 'CA' },
  { code: '+44', flag: '🇬🇧', iso: 'GB' },
  { code: '+971', flag: '🇦🇪', iso: 'AE' },
  { code: '+966', flag: '🇸🇦', iso: 'SA' },
  { code: '+974', flag: '🇶🇦', iso: 'QA' },
  { code: '+27', flag: '🇿🇦', iso: 'ZA' },
  { code: '+254', flag: '🇰🇪', iso: 'KE' },
  { code: '+49', flag: '🇩🇪', iso: 'DE' },
  { code: '+33', flag: '🇫🇷', iso: 'FR' },
  { code: '+46', flag: '🇸🇪', iso: 'SE' },
  { code: '+291', flag: '🇪🇷', iso: 'ER' },
  { code: '+249', flag: '🇸🇩', iso: 'SD' },
  { code: '+253', flag: '🇩🇯', iso: 'DJ' },
  { code: '+252', flag: '🇸🇴', iso: 'SO' },
  { code: '+91', flag: '🇮🇳', iso: 'IN' },
  { code: '+86', flag: '🇨🇳', iso: 'CN' },
  { code: '+81', flag: '🇯🇵', iso: 'JP' },
  { code: '+61', flag: '🇦🇺', iso: 'AU' },
  { code: '+55', flag: '🇧🇷', iso: 'BR' },
  { code: '+7', flag: '🇷🇺', iso: 'RU' },
  { code: '+234', flag: '🇳🇬', iso: 'NG' },
  { code: '+20', flag: '🇪🇬', iso: 'EG' },
  { code: '+39', flag: '🇮🇹', iso: 'IT' },
  { code: '+34', flag: '🇪🇸', iso: 'ES' },
  { code: '+52', flag: '🇲🇽', iso: 'MX' },
  { code: '+54', flag: '🇦🇷', iso: 'AR' },
  { code: '+90', flag: '🇹🇷', iso: 'TR' },
  { code: '+82', flag: '🇰🇷', iso: 'KR' },
  { code: '+41', flag: '🇨🇭', iso: 'CH' },
  { code: '+31', flag: '🇳🇱', iso: 'NL' },
  { code: '+32', flag: '🇧🇪', iso: 'BE' },
  { code: '+43', flag: '🇦🇹', iso: 'AT' },
  { code: '+65', flag: '🇸🇬', iso: 'SG' },
  { code: '+60', flag: '🇲🇾', iso: 'MY' },
  { code: '+62', flag: '🇮🇩', iso: 'ID' },
  { code: '+63', flag: '🇵🇭', iso: 'PH' },
  { code: '+66', flag: '🇹🇭', iso: 'TH' },
  { code: '+84', flag: '🇻🇳', iso: 'VN' },
  { code: '+92', flag: '🇵🇰', iso: 'PK' },
  { code: '+880', flag: '🇧🇩', iso: 'BD' },
  { code: '+94', flag: '🇱🇰', iso: 'LK' },
  { code: '+977', flag: '🇳🇵', iso: 'NP' },
  { code: '+64', flag: '🇳🇿', iso: 'NZ' },
  { code: '+353', flag: '🇮🇪', iso: 'IE' },
  { code: '+47', flag: '🇳🇴', iso: 'NO' },
  { code: '+45', flag: '🇩🇰', iso: 'DK' },
  { code: '+358', flag: '🇫🇮', iso: 'FI' },
  { code: '+48', flag: '🇵🇱', iso: 'PL' },
  { code: '+351', flag: '🇵🇹', iso: 'PT' },
  { code: '+30', flag: '🇬🇷', iso: 'GR' },
  { code: '+972', flag: '🇮🇱', iso: 'IL' },
  { code: '+380', flag: '🇺🇦', iso: 'UA' },
  { code: '+420', flag: '🇨🇿', iso: 'CZ' },
  { code: '+36', flag: '🇭🇺', iso: 'HU' },
  { code: '+40', flag: '🇷🇴', iso: 'RO' },
  { code: '+56', flag: '🇨🇱', iso: 'CL' },
  { code: '+57', flag: '🇨🇴', iso: 'CO' },
  { code: '+51', flag: '🇵🇪', iso: 'PE' },
  { code: '+58', flag: '🇻🇪', iso: 'VE' },
  { code: '+233', flag: '🇬🇭', iso: 'GH' },
  { code: '+256', flag: '🇺🇬', iso: 'UG' },
  { code: '+255', flag: '🇹🇿', iso: 'TZ' },
  { code: '+250', flag: '🇷🇼', iso: 'RW' },
  { code: '+257', flag: '🇧🇮', iso: 'BI' },
  { code: '+265', flag: '🇲🇼', iso: 'MW' },
  { code: '+260', flag: '🇿🇲', iso: 'ZM' },
  { code: '+263', flag: '🇿🇼', iso: 'ZW' },
  { code: '+244', flag: '🇦🇴', iso: 'AO' },
  { code: '+258', flag: '🇲🇿', iso: 'MZ' },
  { code: '+237', flag: '🇨🇲', iso: 'CM' },
  { code: '+221', flag: '🇸🇳', iso: 'SN' },
  { code: '+225', flag: '🇨🇮', iso: 'CI' },
  { code: '+213', flag: '🇩🇿', iso: 'DZ' },
  { code: '+212', flag: '🇲🇦', iso: 'MA' },
  { code: '+216', flag: '🇹🇳', iso: 'TN' },
  { code: '+218', flag: '🇱🇾', iso: 'LY' },
  { code: '+963', flag: '🇸🇾', iso: 'SY' },
  { code: '+962', flag: '🇯🇴', iso: 'JO' },
  { code: '+961', flag: '🇱🇧', iso: 'LB' },
  { code: '+965', flag: '🇰🇼', iso: 'KW' },
  { code: '+968', flag: '🇴🇲', iso: 'OM' },
  { code: '+967', flag: '🇾🇪', iso: 'YE' },
  { code: '+964', flag: '🇮🇶', iso: 'IQ' },
  { code: '+98', flag: '🇮🇷', iso: 'IR' },
  { code: '+93', flag: '🇦🇫', iso: 'AF' },
  { code: '+855', flag: '🇰🇭', iso: 'KH' },
  { code: '+856', flag: '🇱🇦', iso: 'LA' },
  { code: '+95', flag: '🇲🇲', iso: 'MM' },
  { code: '+976', flag: '🇲🇳', iso: 'MN' },
  { code: '+998', flag: '🇺🇿', iso: 'UZ' },
  { code: '+7', flag: '🇰🇿', iso: 'KZ' },
  { code: '+994', flag: '🇦🇿', iso: 'AZ' },
  { code: '+995', flag: '🇬🇪', iso: 'GE' },
  { code: '+374', flag: '🇦🇲', iso: 'AM' },
  { code: '+354', flag: '🇮🇸', iso: 'IS' },
  { code: '+352', flag: '🇱🇺', iso: 'LU' },
  { code: '+377', flag: '🇲🇨', iso: 'MC' },
  { code: '+385', flag: '🇭🇷', iso: 'HR' },
  { code: '+421', flag: '🇸🇰', iso: 'SK' },
  { code: '+359', flag: '🇧🇬', iso: 'BG' },
  { code: '+381', flag: '🇷🇸', iso: 'RS' },
  { code: '+506', flag: '🇨🇷', iso: 'CR' },
  { code: '+507', flag: '🇵🇦', iso: 'PA' },
  { code: '+1', flag: '🇯🇲', iso: 'JM' },
  { code: '+1', flag: '🇵🇷', iso: 'PR' },
  { code: '+53', flag: '🇨🇺', iso: 'CU' },
  { code: '+593', flag: '🇪🇨', iso: 'EC' },
  { code: '+591', flag: '🇧🇴', iso: 'BO' },
  { code: '+598', flag: '🇺🇾', iso: 'UY' },
  { code: '+595', flag: '🇵🇾', iso: 'PY' },
  { code: '+268', flag: '🇸🇿', iso: 'SZ' },
  { code: '+266', flag: '🇱🇸', iso: 'LS' },
  { code: '+264', flag: '🇳🇦', iso: 'NA' },
  { code: '+267', flag: '🇧🇼', iso: 'BW' },
  { code: '+261', flag: '🇲🇬', iso: 'MG' },
  { code: '+230', flag: '🇲🇺', iso: 'MU' }
];

const COUNTRIES = [...COUNTRIES_RAW].sort((a, b) => a.iso.localeCompare(b.iso));

export function AuthOverlay({ db, onGrantAccess, userEmail, initialView, onClose, lang }: AuthOverlayProps) {
  const { signInUser } = useAuth();
  const activeLang = lang || localStorage.getItem("oct-lang") || "am";
  // Panel state: 'access' | 'login' | 'setup' | 'forgot' | 'reset-otp' | 'new-pwd' | 'otp' | 'pending'
  const [view, setView] = useState<'access' | 'login' | 'setup' | 'forgot' | 'reset-otp' | 'new-pwd' | 'otp' | 'pending'>(initialView || 'access');
  const [activeAccessTab, setActiveAccessTab] = useState<'request' | 'code'>('request');
  const [matchedDocId, setMatchedDocId] = useState('');
  const [countryCode, setCountryCode] = useState('+251');
  
  // Profile / Password states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Access requests details
  const [reqName, setReqName] = useState('');
  const [reqEmail, setReqEmail] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqReason, setReqReason] = useState('forex trading');
  const [accessCodeInput, setAccessCodeInput] = useState('');
  const [accessError, setAccessError] = useState('');
  const [submittingAccess, setSubmittingAccess] = useState(false);

  // OTP Verification states
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [otpExpiry, setOtpExpiry] = useState(0);
  const [otpRemaining, setOtpRemaining] = useState('');
  const [otpExpired, setOtpExpired] = useState(false);
  const [docId, setDocId] = useState('');

  // Password reset states
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [sendingReset, setSendingReset] = useState(false);
  const [resetOtpCode, setResetOtpCode] = useState('');
  const [resetOtpDigits, setResetOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConf, setNewPasswordConfirm] = useState('');
  const [newPwdError, setNewPwdError] = useState('');
  const [showNewPwd, setShowNewPwd] = useState(false);

  // Setup Profile (First-Time User)
  const [setupName, setSetupName] = useState('');
  const [setupPwd, setSetupPassword] = useState('');
  const [setupConf, setSetupConfirm] = useState('');
  const [setupAvatar, setSetupAvatar] = useState<string | null>(null);
  const [setupError, setSetupError] = useState('');
  const [showSetupPwd, setShowSetupPwd] = useState(false);

  // Load baseline profile states from localStorage
  const [profileData, setProfileData] = useState<any>(null);

  useEffect(() => {
    const savedEmail = localStorage.getItem('oct-access-email') || '';
    if (savedEmail) {
      setLoginEmail(savedEmail);
    }
    const prof = localStorage.getItem('oct-profile');
    if (prof) {
      try {
        const parsed = JSON.parse(prof);
        setProfileData(parsed);
        if (parsed.email) {
          setLoginEmail(parsed.email);
        }
        if (!initialView) {
          setView('login');
        }
      } catch (e) {}
    } else {
      // Resume unverified or pending state if found in local storage
      const storedDocId = localStorage.getItem('oct-pending-docid');
      const storedEmail = localStorage.getItem('oct-pending-email');
      if (storedDocId && storedEmail) {
        setDocId(storedDocId);
        setReqEmail(storedEmail);
        checkRequestStatus(storedDocId);
      }
    }
  }, []);

  // Sync state if initialView changes dynamically
  useEffect(() => {
    if (initialView) {
      setView(initialView);
    }
  }, [initialView]);

  // Helper check status using Firebase DB
  const checkRequestStatus = async (pendingId: string) => {
    if (!db) {
      setView('login');
      return;
    }
    try {
      const docRef = doc(db, 'access_requests', pendingId);
      const snapshot = await getDoc(docRef);
      if (snapshot.exists()) {
        let data = snapshot.data();
        
        // Auto-approve Master admin email
        const isMaster = data.email && data.email.toLowerCase() === userEmail.toLowerCase();
        if (isMaster && data.status !== 'approved') {
          const autoCode = 'OCT-' + Math.floor(100000 + Math.random() * 900000);
          await updateDoc(docRef, {
            status: 'approved',
            code: autoCode,
            approvedAt: new Date(),
            emailVerified: true
          });
          // fetch refreshed data
          const freshSnap = await getDoc(docRef);
          data = freshSnap.data()!;
        }

        if (data.status === 'approved') {
          localStorage.setItem('oct-access-code', data.code);
          localStorage.setItem('oct-access-name', data.name);
          localStorage.setItem('oct-access-email', data.email);
          localStorage.removeItem('oct-pending-docid');
          localStorage.removeItem('oct-pending-email');
          setMatchedDocId(pendingId);

          if (data.passwordHash) {
            // User already has a custom password set up securely in Firestore!
            const prof = {
              name: data.profileName || data.name,
              hash: data.passwordHash,
              avatar: data.avatar || null,
              createdAt: data.approvedAt?.toDate?.()?.toISOString() || new Date().toISOString()
            };
            setProfileData(prof);
            localStorage.setItem('oct-profile', JSON.stringify(prof));
            setView('login');
          } else {
            // First time or password needs setup
            setView('setup');
          }
        } else if (data.status === 'pending') {
          setView('pending');
        } else if (data.status === 'unverified') {
          setReqEmail(data.email);
          setView('otp');
          const exp = data.otpExpiry?.toMillis ? data.otpExpiry.toMillis() : Date.now() + 5*60*1000;
          setOtpExpiry(exp);
        } else if (data.status === 'denied') {
          localStorage.removeItem('oct-pending-docid');
          localStorage.removeItem('oct-pending-email');
          setView('access');
          setAccessError('❌ Your previous request was denied. Please submit details again.');
        }
      }
    } catch (e) {}
  };

  // Secure Password Hashing with SHA-256
  const hashPassword = async (pwd: string): Promise<string> => {
    const encoder = new TextEncoder();
    const data = encoder.encode(pwd + 'oneCtradeS_salt_2024');
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
  };

  // Generate 6 Digit Code
  const genOtpCode = () => String(Math.floor(100000 + Math.random() * 900000));

  // EmailJS Verification Email
  const sendEmailOtp = async (toEmail: string, toName: string, otpCode: string, subjectLine?: string) => {
    // Check if EmailJS credentials exist/active in environment variables or localStorage
    const metaEnv = (import.meta as any).env || {};
    let serviceId = metaEnv.VITE_EMAILJS_SERVICE_ID || localStorage.getItem('emailjs-service-id');
    let templateId = metaEnv.VITE_EMAILJS_TEMPLATE_ID || localStorage.getItem('emailjs-template-id');
    let publicKey = metaEnv.VITE_EMAILJS_PUBLIC_KEY || localStorage.getItem('emailjs-public-key');

    const isInvalid = (val: string | null | undefined) => {
      if (!val) return true;
      const t = val.trim();
      return t === '' || t === 'YOUR_SERVICE_ID' || t === 'YOUR_PUBLIC_KEY' || t === 'YOUR_TEMPLATE_ID' || t === 'otp_template';
    };

    if (isInvalid(serviceId)) serviceId = 'service_onectrades';
    if (isInvalid(templateId)) templateId = 'template_2yfn04e';
    if (isInvalid(publicKey)) publicKey = 'ftxJ8AK7WgDPuNuPt';

    if (
      !serviceId || 
      !publicKey || 
      serviceId === 'YOUR_SERVICE_ID' || 
      publicKey === 'YOUR_PUBLIC_KEY' || 
      serviceId.trim() === '' || 
      publicKey.trim() === ''
    ) {
      console.warn('EmailJS Credentials are not set in settings yet. OTP auto-printed to log:', otpCode);
      return { skipped: true };
    }

    try {
      emailjs.init({ publicKey });
      await emailjs.send(serviceId, templateId, {
        email: toEmail,
        to_email: toEmail,
        to_name: toName,
        name: toName,
        passcode: otpCode,
        otp_code: otpCode,
        code: otpCode,
        subject: subjectLine || 'Your oneCtradeS Verification Code'
      });
      return { ok: true };
    } catch (err: any) {
      console.error('EmailJS Delivery Error: ', err);
      return { ok: false, error: err };
    }
  };

  // Telegram Notifications to ONECTRADES SUPPORT
  const sendTelegramAlert = async (text: string) => {
    const token = '8774554933:AAFKuoXBgfUjR6mOhtoZTGyUUY_z-r9zXmg';
    const chatId = '1008449162';
    try {
      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' })
      });
    } catch(e) {}
  };

  // Submission Form Access Request
  const handleSubmitAccess = async () => {
    setAccessError('');
    if (!reqName.trim()) { setAccessError('Please fill in your name.'); return; }
    if (!reqEmail.trim() || !reqEmail.includes('@')) { setAccessError('Please use a valid email.'); return; }
    
    const cleanNum = reqPhone.trim().replace(/^0+/, '').replace(/[^0-9]/g, '');
    
    if (!cleanNum) {
      const errMsg = activeLang === "am" ? 'እባክዎ ስልክ ቁጥር ያስገቡ። / Please enter your phone number.' : 'Please enter your phone number.';
      setAccessError(errMsg);
      return;
    }

    // 1. Smart Ethiopian phone number detection if another country code is selected
    if (countryCode !== '+251') {
      const isEthNumber = (cleanNum.length === 9 && (cleanNum.startsWith('9') || cleanNum.startsWith('7'))) || reqPhone.trim().startsWith('09') || reqPhone.trim().startsWith('07');
      if (isEthNumber) {
        const errMsg = activeLang === "am"
          ? 'የኢትዮጵያ ስልክ ቁጥር ለማስገባት እባክዎ የሀገር ኮድ ወደ +251 ይቀይሩ።'
          : 'To enter an Ethiopian phone number, please select country code +251.';
        setAccessError(errMsg);
        return;
      }
    }

    // 2. Specific country validations
    if (countryCode === '+251') {
      // Ethiopia numbers must be exactly 9 digits excluding leading 0, and start with 9, 7 or 1
      if (cleanNum.length !== 9) {
        const errMsg = activeLang === "am"
          ? 'የኢትዮጵያ ስልክ ቁጥር 9 ዲጂት መሆን አለበት (ከዜሮ ውጪ)። ምሳሌ፡ 911234567'
          : 'Ethiopian phone number must be exactly 9 digits (excluding leading 0). Example: 911234567';
        setAccessError(errMsg);
        return;
      }
      if (!['9', '7', '1'].includes(cleanNum[0])) {
        const errMsg = activeLang === "am"
          ? 'ስልክ ቁጥር ትክክል አይደለም! የኢትዮጵያ ሞባይል በ 9 ወይም በ 7 መጀመር አለበት።'
          : 'Invalid phone number! Ethiopian mobile numbers must start with 9 or 7.';
        setAccessError(errMsg);
        return;
      }
    } else if (countryCode === '+971') {
      // UAE: 9 digits starting with 5 (e.g. 50, 52, 54, 55, 56, 58)
      if (cleanNum.length !== 9) {
        const errMsg = activeLang === "am"
          ? 'የተባበሩት አረብ ኤምሬትስ (UAE) ስልክ ቁጥር 9 ዲጂት መሆን አለበት። ምሳሌ፡ 501234567'
          : 'UAE phone number must be exactly 9 digits. Example: 501234567';
        setAccessError(errMsg);
        return;
      }
      if (!cleanNum.startsWith('5')) {
        const errMsg = activeLang === "am"
          ? 'ስልክ ቁጥር ትክክል አይደለም! የ UAE ሞባይል በ 5 መጀመር አለበት።'
          : 'Invalid phone number! UAE mobile numbers must start with 5.';
        setAccessError(errMsg);
        return;
      }
    } else if (countryCode === '+966') {
      // Saudi Arabia: 9 digits starting with 5 (e.g. 5xxxxxxxx)
      if (cleanNum.length !== 9) {
        const errMsg = activeLang === "am"
          ? 'የሳውዲ አረቢያ ስልክ ቁጥር 9 ዲጂት መሆን አለበት።'
          : 'Saudi Arabian phone number must be exactly 9 digits.';
        setAccessError(errMsg);
        return;
      }
      if (!cleanNum.startsWith('5')) {
        const errMsg = activeLang === "am"
          ? 'ስልክ ቁጥር ትክክል አይደለም! የሳውዲ ሞባይል በ 5 መጀመር አለበት።'
          : 'Invalid Saudi phone number! Must start with 5.';
        setAccessError(errMsg);
        return;
      }
    } else if (countryCode === '+974') {
      // Qatar: 8 digits starting with 3, 5, 6, 7
      if (cleanNum.length !== 8) {
        const errMsg = activeLang === "am"
          ? 'የኳታር ስልክ ቁጥር 8 ዲጂት መሆን አለበት።'
          : 'Qatar phone number must be exactly 8 digits.';
        setAccessError(errMsg);
        return;
      }
      if (!['3', '5', '6', '7'].includes(cleanNum[0])) {
        const errMsg = activeLang === "am"
          ? 'የኳታር ስልክ ቁጥር በ 3፣ 5፣ 6 ወይም 7 መጀመር አለበት።'
          : 'Qatar mobile numbers must start with 3, 5, 6, or 7.';
        setAccessError(errMsg);
        return;
      }
    } else if (countryCode === '+1') {
      // USA / Canada: exactly 10 digits
      if (cleanNum.length !== 10) {
        const errMsg = activeLang === "am"
          ? 'የአሜሪካ/ካናዳ ስልክ ቁጥር 10 ዲጂት መሆን አለበት።'
          : 'USA/Canada phone number must be exactly 10 digits.';
        setAccessError(errMsg);
        return;
      }
    } else if (countryCode === '+254') {
      // Kenya: 9 digits starting with 7 or 1
      if (cleanNum.length !== 9) {
        const errMsg = activeLang === "am"
          ? 'የኬንያ ስልክ ቁጥር 9 ዲጂት መሆን አለበት።'
          : 'Kenyan phone number must be exactly 9 digits.';
        setAccessError(errMsg);
        return;
      }
      if (!['7', '1'].includes(cleanNum[0])) {
        const errMsg = activeLang === "am"
          ? 'የኬንያ ስልክ ቁጥር በ 7 ወይም 1 መጀመር አለበት።'
          : 'Kenyan mobile numbers must start with 7 or 1.';
        setAccessError(errMsg);
        return;
      }
    } else {
      // Generic length check: valid phone numbers are between 7 and 15 digits
      if (cleanNum.length < 7 || cleanNum.length > 15) {
        const errMsg = activeLang === "am" 
          ? 'ስልክ ቁጥር ትክክል አይደለም! እባክዎን ትክክለኛ ስልክ ያስገቡ። (ርዝመት ከ7 እስከ 15 ዲጂት መሆን አለበት)' 
          : 'Invalid phone number! Please enter a valid phone number. (Must be between 7 and 15 digits)';
        setAccessError(errMsg);
        return;
      }
    }

    // Suspicious repetitions checking (e.g. "999999999")
    const isAllSame = cleanNum.split('').every(char => char === cleanNum[0]);
    if (isAllSame && cleanNum.length > 4) {
      const errMsg = activeLang === "am"
        ? 'ስልክ ቁጥር ትክክል አይደለም! እባክዎን ትክክለኛ ስልክ ያስገቡ።'
        : 'Invalid phone number! Repeating digits are not allowed.';
      setAccessError(errMsg);
      return;
    }

    const formattedPhone = `${countryCode} ${cleanNum}`;

    if (!db) {
      // Local fallback bypass if Firestore is disconnected
      console.warn("Database connection inactive. Granting direct entry in preview mode.");
      localStorage.setItem('oct-access-code', 'ONECTRADES');
      localStorage.setItem('oct-access-name', reqName);
      setView('setup');
      return;
    }

    setSubmittingAccess(true);

    try {
      // Check if email already exists in access_requests
      const existingSnap = await getDocs(query(collection(db, 'access_requests'), where('email', '==', reqEmail.trim())));
      if (!existingSnap.empty) {
        setAccessError(activeLang === 'am' 
          ? '⚠️ ይህ ኢሜይል ቀደም ሲል ተመዝግቧል! እባክዎን በ "Log In" በኩል ይግቡ።' 
          : '⚠️ This email is already registered! Please log in instead.');
        setSubmittingAccess(false);
        return;
      }

      const otp = genOtpCode();
      const expiryMs = Date.now() + 5 * 60 * 1000;

      // Create request in Firestore
      const docRef = doc(collection(db, 'access_requests'));
      await setDoc(docRef, {
        name: reqName.trim(),
        email: reqEmail.trim(),
        phone: formattedPhone,
        reason: reqReason,
        status: 'unverified',
        code: '',
        otp,
        otpExpiry: new Date(expiryMs),
        requestedAt: new Date(),
      });

      setDocId(docRef.id);
      localStorage.setItem('oct-pending-docid', docRef.id);
      localStorage.setItem('oct-pending-email', reqEmail);

      // Call EmailJS
      const mailRes = await sendEmailOtp(reqEmail.trim(), reqName.trim(), otp);

      setView('otp');
      setOtpExpiry(expiryMs);
      if (mailRes.skipped) {
        setOtpDigits(otp.split(''));
        setAccessError('⚠️ EmailJS is not configured. The security OTP verification code has been auto-filled for easy testing.');
      } else if (!mailRes.ok) {
        setOtpDigits(otp.split(''));
        setAccessError(`⚠️ Email delivery failed: ${String((mailRes as any).error?.text || (mailRes as any).error || 'Unknown error')}. Code auto-filled.`);
      } else {
        setOtpDigits(['', '', '', '', '', '']);
      }
    } catch (err: any) {
      setAccessError(`Firestore database error: ${err.message}. Standard fallback enabled.`);
    } finally {
      setSubmittingAccess(false);
    }
  };

  // OTP Countdown Engine
  useEffect(() => {
    if (view !== 'otp' || otpExpiry <= 0) return;

    const timer = setInterval(() => {
      const remaining = Math.max(0, otpExpiry - Date.now());
      const mins = Math.floor(remaining / 60000);
      const secs = Math.floor((remaining % 60000) / 1000);
      setOtpRemaining(`${mins}:${String(secs).padStart(2, '0')}`);

      if (remaining <= 0) {
        setOtpExpired(true);
        clearInterval(timer);
      } else {
        setOtpExpired(false);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [view, otpExpiry]);

  // Resend Access OTP
  const handleResendOtp = async () => {
    if (!docId) return;
    const otp = genOtpCode();
    const expiry = Date.now() + 5 * 60 * 1000;
    try {
      await updateDoc(doc(db, 'access_requests', docId), {
        otp,
        otpExpiry: new Date(expiry),
        status: 'unverified'
      });
      setOtpExpiry(expiry);
      setOtpExpired(false);
      const mailRes = await sendEmailOtp(reqEmail, reqName || 'User', otp);
      if (mailRes.skipped) {
        setOtpDigits(otp.split(''));
        setAccessError('⚠️ EmailJS is not configured. Fresh verification code has been auto-filled.');
      } else if (!mailRes.ok) {
        setOtpDigits(otp.split(''));
        setAccessError(`⚠️ Email delivery failed: ${String((mailRes as any).error?.text || (mailRes as any).error || 'Unknown error')}. Code auto-filled.`);
      } else {
        setOtpDigits(['', '', '', '', '', '']);
        setAccessError('✅ Fresh 6-digit code has been delivered.');
      }
    } catch (e) {}
  };

  // OTP digit handling
  const handleOtpInput = (val: string, index: number, isReset: boolean) => {
    const filtered = val.replace(/[^0-9]/g, '').slice(-1);
    const targetArr = isReset ? [...resetOtpDigits] : [...otpDigits];
    targetArr[index] = filtered;
    
    if (isReset) {
      setResetOtpDigits(targetArr);
    } else {
      setOtpDigits(targetArr);
    }

    if (filtered && index < 5) {
      const inputs = document.querySelectorAll(isReset ? '.reset-otp-inputs input' : '.otp-inputs input');
      (inputs[index + 1] as HTMLElement)?.focus();
    }
  };

  const handleOtpKeydown = (e: React.KeyboardEvent, index: number, isReset: boolean) => {
    if (e.key === 'Backspace') {
      const targetArr = isReset ? [...resetOtpDigits] : [...otpDigits];
      if (!targetArr[index] && index > 0) {
        const inputs = document.querySelectorAll(isReset ? '.reset-otp-inputs input' : '.otp-inputs input');
        (inputs[index - 1] as HTMLElement)?.focus();
      }
    }
  };

  // Verify Access OTP
  const verifyAccessOtp = async () => {
    const entered = otpDigits.join('');
    if (entered.length !== 6) { setAccessError('Please fill in all 6 numbers.'); return; }
    if (otpExpired) { setAccessError('Verification code expired. Click resend.'); return; }
    
    try {
      const snap = await getDoc(doc(db, 'access_requests', docId));
      if (snap.exists()) {
        const data = snap.data();
        if (data.otp === entered) {
          const isMaster = data.email && data.email.toLowerCase() === userEmail.toLowerCase();
          if (isMaster) {
            const autoCode = 'OCT-' + Math.floor(100000 + Math.random() * 900000);
            await updateDoc(doc(db, 'access_requests', docId), {
              status: 'approved',
              code: autoCode,
              approvedAt: new Date(),
              emailVerified: true
            });
            
            localStorage.setItem('oct-access-code', autoCode);
            localStorage.setItem('oct-access-name', data.name);
            localStorage.setItem('oct-access-email', data.email);
            localStorage.removeItem('oct-pending-docid');
            localStorage.removeItem('oct-pending-email');
            setMatchedDocId(docId);
            
            if (data.passwordHash) {
              const prof = {
                name: data.profileName || data.name,
                hash: data.passwordHash,
                avatar: data.avatar || null,
                createdAt: new Date().toISOString()
              };
              setProfileData(prof);
              localStorage.setItem('oct-profile', JSON.stringify(prof));
              setView('login');
            } else {
              setView('setup');
            }
            sendTelegramAlert(`👑 <b>Master Admin Logged In</b>\n\n👤 <b>Name:</b> ${data.name}\n📧 <b>Email:</b> ${data.email}\n🔓 <b>Access:</b> Auto-Approved Master console.`);
          } else {
            await updateDoc(doc(db, 'access_requests', docId), {
              status: 'pending',
              emailVerified: true
            });
            setView('pending');
            sendTelegramAlert(`🆕 <b>New Pending Acknowledgment</b>\n\n👤 <b>Name:</b> ${data.name}\n📧 <b>Email:</b> ${data.email}\n📞 <b>Phone:</b> ${data.phone}\n💬 <b>Reason:</b> ${data.reason}\n\n<i>Waiting for approval code.</i>`);
          }
        } else {
          setAccessError('❌ Incorrect verification code. Double-check your inbox or spam folder.');
        }
      }
    } catch (e) {}
  };

  // Manual code check input
  const handleCheckAccessCodeInput = async () => {
    const val = accessCodeInput.trim().toUpperCase();
    if (!val) { setAccessError('Please enter access code.'); return; }

    try {
      // Query Firebase
      let matchName = 'ONECTRADES';
      let matchEmail = userEmail;
      let matchedId = '';
      let hasPassword = false;
      let foundData: any = null;

      if (db) {
        const snap = await getDocs(query(collection(db, 'access_requests'), where('code', '==', val), where('status', '==', 'approved')));
        if (!snap.empty) {
          const docDoc = snap.docs[0];
          matchedId = docDoc.id;
          const docData = docDoc.data();
          foundData = docData;
          matchName = docData.name;
          matchEmail = docData.email;
          if (docData.passwordHash) {
            hasPassword = true;
          }
        } else {
          // If Firestore code matches preset fallback
          if (val === 'ONECTRADES') {
            matchName = 'ONECTRADES';
          } else {
            setAccessError('❌ Invalid access code.');
            return;
          }
        }
      }
      
      localStorage.setItem('oct-access-code', val);
      localStorage.setItem('oct-access-name', matchName);
      localStorage.setItem('oct-access-email', matchEmail);
      if (matchedId) {
        setMatchedDocId(matchedId);
        setDocId(matchedId);
      }

      if (hasPassword && foundData) {
        const prof = {
          name: foundData.profileName || foundData.name,
          hash: foundData.passwordHash,
          avatar: foundData.avatar || null,
          createdAt: foundData.approvedAt?.toDate?.()?.toISOString() || new Date().toISOString()
        };
        setProfileData(prof);
        localStorage.setItem('oct-profile', JSON.stringify(prof));
        setView('login');
      } else {
        setView('setup');
      }
    } catch (e) {
      setAccessError('Database connection error. Falling back.');
    }
  };

  // Perform Hashed Login securely supporting Email + Password
  const handleLogin = async () => {
    setLoginError('');
    if (!loginEmail.trim()) { setLoginError('Please enter your email address.'); return; }
    if (!loginPassword) { setLoginError('Please enter your password.'); return; }

    const enteredEmail = loginEmail.trim().toLowerCase();
    const hashed = await hashPassword(loginPassword);

    // 1. If we have a local cached profile matching this email, do a fast offline comparison
    if (profileData && profileData.email && profileData.email.toLowerCase() === enteredEmail) {
      if (hashed === profileData.hash) {
        const expiry = rememberMe ? Date.now() + 7 * 24 * 60 * 60 * 1000 : Date.now() + 8 * 60 * 60 * 1000;
        localStorage.setItem('oct-session', 'active');
        localStorage.setItem('oct-session-expiry', String(expiry));
        await signInUser(enteredEmail, loginPassword);
        onGrantAccess(profileData);
        return;
      }
    }

    // 2. Query Firestore db to make login completely multi-device and cache-neutral
    if (db) {
      try {
        const snap = await getDocs(query(collection(db, 'access_requests'), where('email', '==', loginEmail.trim()), where('status', '==', 'approved')));
        if (snap.empty) {
          const isMaster = enteredEmail === userEmail.toLowerCase();
          if (isMaster) {
            setLoginError('👑 Master admin detected. Since you do not have an approved request yet, please click "Sign Up" first. It will auto-approve instantly!');
          } else {
            setLoginError('❌ No approved access request matches this email address.');
          }
          return;
        }

        const docDoc = snap.docs[0];
        const docData = docDoc.data();

        if (!docData.passwordHash) {
          setLoginError('⚠️ Your request is approved, but you have not created a password yet. Please enter your secret code inside the "Enter Code" tab to set up your profile/password.');
          setAccessCodeInput(docData.code || '');
          setActiveAccessTab('code');
          setView('access');
          return;
        }

        if (hashed === docData.passwordHash) {
          const prof = {
            name: docData.profileName || docData.name,
            hash: docData.passwordHash,
            avatar: docData.avatar || null,
            createdAt: docData.approvedAt?.toDate?.()?.toISOString() || new Date().toISOString(),
            email: docData.email
          };

          localStorage.setItem('oct-access-code', docData.code);
          localStorage.setItem('oct-access-name', prof.name);
          localStorage.setItem('oct-access-email', docData.email);
          localStorage.setItem('oct-profile', JSON.stringify(prof));

          const expiry = rememberMe ? Date.now() + 7 * 24 * 60 * 60 * 1000 : Date.now() + 8 * 60 * 60 * 1000;
          localStorage.setItem('oct-session', 'active');
          localStorage.setItem('oct-session-expiry', String(expiry));

          setProfileData(prof);
          await signInUser(docData.email, loginPassword);
          onGrantAccess(prof);
        } else {
          setLoginError('❌ Incorrect password. Please try again.');
        }
      } catch (err: any) {
        setLoginError(`Database verification failed: ${err.message}`);
      }
    } else {
      // Offline fallback: if Firestore is disconnected, fall back to locally saved profileData
      if (profileData && hashed === profileData.hash) {
        const expiry = rememberMe ? Date.now() + 7 * 24 * 60 * 60 * 1000 : Date.now() + 8 * 60 * 60 * 1000;
        localStorage.setItem('oct-session', 'active');
        localStorage.setItem('oct-session-expiry', String(expiry));
        await signInUser(enteredEmail, loginPassword);
        onGrantAccess(profileData);
      } else {
        setLoginError('❌ Offline fallback: Correct password mismatch.');
      }
    }
  };

  // First-Time Setup save profile
  const handleSetupProfile = async () => {
    setSetupError('');
    const finalName = setupName.trim().toUpperCase() || 'ONECTRADES';
    
    // Strong password validation requirements
    if (setupPwd.length < 6) { 
      setSetupError(activeLang === 'am'
        ? '⚠️ የይለፍ ቃል ቢያንስ 6 ፊደላት መሆን አለበት።'
        : '⚠️ Password must be at least 6 characters long.'); 
      return; 
    }
    const hasNum = /\d/.test(setupPwd);
    const hasAlpha = /[a-zA-Z]/.test(setupPwd);
    if (!hasNum || !hasAlpha) {
      setSetupError(activeLang === 'am'
        ? '⚠️ የይለፍ ቃል ጠንካራ እንዲሆን ፊደላትና ቁጥሮችን መያዝ አለበት።'
        : '⚠️ Include both letters and numbers for a strong password.');
      return;
    }
    if (setupPwd !== setupConf) { 
      setSetupError(activeLang === 'am'
        ? '⚠️ የይለፍ ቃሎቹ ተመሳሳይ አይደሉም።'
        : '⚠️ Passwords do not match.'); 
      return; 
    }

    const hash = await hashPassword(setupPwd);
    const email = localStorage.getItem('oct-access-email') || reqEmail || '';
    const profile = {
      name: finalName,
      hash,
      avatar: setupAvatar,
      createdAt: new Date().toISOString(),
      email
    };

    // Save to Firestore so it is stored safely in Cloud Database (prevents multi-device loss)
    const currentDocId = matchedDocId || docId || localStorage.getItem('oct-pending-docid');
    if (db && currentDocId) {
      try {
        await updateDoc(doc(db, 'access_requests', currentDocId), {
          passwordHash: hash,
          profileName: finalName,
          avatar: setupAvatar || '',
          hasSetupProfile: true
        });
      } catch (err) {
        console.warn("Failed to synchronize setup profile with Firestore database:", err);
      }
    }

    localStorage.setItem('oct-profile', JSON.stringify(profile));
    localStorage.setItem('oct-session', 'active');
    localStorage.setItem('oct-session-expiry', String(Date.now() + 7 * 24 * 60 * 60 * 1000));
    
    setProfileData(profile);
    await signInUser(email, setupPwd);
    onGrantAccess(profile);
  };

  // File picker Profile picture
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        if (event.target?.result) {
          const compressed = await compressImage(event.target?.result as string, 400, 400, 0.7);
          setSetupAvatar(compressed);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Forgot password OTP Request
  const handleResetRequest = async () => {
    setForgotError('');
    const email = forgotEmail.trim();
    if (!email || !email.includes('@')) { setForgotError('Please enter a valid email.'); return; }

    setSendingReset(true);
    const otp = genOtpCode();
    setResetOtpCode(otp);

    let foundProfileName = 'Trader';
    let targetDocId = '';

    if (db) {
      try {
        const snap = await getDocs(query(collection(db, 'access_requests'), where('email', '==', email), where('status', '==', 'approved')));
        if (snap.empty) {
          setForgotError('❌ No approved access request matches this email address.');
          setSendingReset(false);
          return;
        }
        const docDoc = snap.docs[0];
        targetDocId = docDoc.id;
        setDocId(docDoc.id);
        setMatchedDocId(docDoc.id);
        const docData = docDoc.data();
        foundProfileName = docData.profileName || docData.name || 'Trader';
      } catch (err: any) {
        setForgotError(`Database query failed: ${err.message}`);
        setSendingReset(false);
        return;
      }
    } else {
      if (profileData && profileData.email === email) {
        foundProfileName = profileData.name;
      } else {
        setForgotError('Offline fallback: No locally cached profile matches this email.');
        setSendingReset(false);
        return;
      }
    }

    const sent = await sendEmailOtp(email, foundProfileName, otp, 'oneCtradeS Admin password reset request');
    setSendingReset(false);
    
    setOtpExpiry(Date.now() + 5 * 60 * 1000);
    setView('reset-otp');
    if (sent.skipped) {
      setResetOtpDigits(otp.split(''));
      setForgotError('⚠️ EmailJS sandbox bypass active. The reset code has been pre-filled for convenience.');
    } else if (!sent.ok) {
      setResetOtpDigits(otp.split(''));
      setForgotError(`⚠️ Email delivery failed: ${String((sent as any).error?.text || (sent as any).error || 'Unknown error')}. Pre-filled code.`);
    } else {
      setResetOtpDigits(['', '', '', '', '', '']);
      setForgotError('✅ OTP sent successfully. Please check your inbox.');
    }
  };

  // Reset verify & Save Password
  const verifyResetPassword = () => {
    setForgotError('');
    const entered = resetOtpDigits.join('');
    if (entered.length !== 6) { setForgotError('Fill 6-digit OTP code.'); return; }
    if (entered !== resetOtpCode) { setForgotError('❌ Incorrect verification code matches. Please try again.'); return; }

    setView('new-pwd');
    setNewPassword('');
    setNewPasswordConfirm('');
  };

  const handleUpdatePassword = async () => {
    setNewPwdError('');
    if (newPassword.length < 6) { 
      setNewPwdError(activeLang === 'am'
        ? '⚠️ የይለፍ ቃል ቢያንስ 6 ፊደላት መሆን አለበት።'
        : '⚠️ Password must be at least 6 characters long.'); 
      return; 
    }
    const hasNum = /\d/.test(newPassword);
    const hasAlpha = /[a-zA-Z]/.test(newPassword);
    if (!hasNum || !hasAlpha) {
      setNewPwdError(activeLang === 'am'
        ? '⚠️ የይለፍ ቃል ጠንካራ እንዲሆን ፊደላትና ቁጥሮችን መያዝ አለበት።'
        : '⚠️ Include both letters and numbers for a strong password.');
      return;
    }
    if (newPassword !== newPasswordConf) { 
      setNewPwdError(activeLang === 'am'
        ? '⚠️ የይለፍ ቃሎቹ ተመሳሳይ አይደሉም።'
        : '⚠️ Passwords do not match.'); 
      return; 
    }

    const hash = await hashPassword(newPassword);

    // Save to Firestore
    const currentDocId = matchedDocId || docId || localStorage.getItem('oct-pending-docid');
    if (db && currentDocId) {
      try {
        await updateDoc(doc(db, 'access_requests', currentDocId), {
          passwordHash: hash
        });
      } catch (err) {
        console.warn("Failed to update password hash in Firestore:", err);
      }
    }

    const updatedProfile = { 
      ...(profileData || { name: 'ONECTRADES', createdAt: new Date().toISOString() }), 
      hash 
    };
    localStorage.setItem('oct-profile', JSON.stringify(updatedProfile));
    
    setNewPwdError('✅ Password changed. Navigating to login...');
    setTimeout(() => {
      setProfileData(updatedProfile);
      setView('login');
    }, 1500);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop Close Click */}
      <div className="absolute inset-0 cursor-default" onClick={onClose} />

      {/* Centered Modal Card with Neon Mint/Watery Highlight Border */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ 
          duration: 0.15, 
          ease: 'easeOut'
        }}
        className="relative w-full max-w-[800px] h-auto md:h-[500px] bg-[#0c1017] border border-[#06b6d4]/35 rounded-[20px] flex flex-col md:flex-row overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.18)] z-10 select-none"
      >
        
        {/* Close Button on the Card */}
        {onClose && (
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 z-20 text-gray-500 hover:text-white transition-colors cursor-pointer p-1.5 hover:bg-gray-800/50 rounded-full"
            title={activeLang === 'am' ? 'ወደኋላ ይመለሱ' : 'Close'}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}

        {/* Left Panel: High-fidelity visual branding with custom glowing green cyber waves */}
        <div className="hidden md:flex md:w-1/2 bg-gradient-to-b from-[#0a0f18] via-[#05070a] to-[#020305] relative h-full flex-col justify-center p-10 overflow-hidden border-r border-gray-900/60">
          
          {/* Cyber Glowing Background Orbs */}
          <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-[#06b6d4]/15 blur-[60px] pointer-events-none z-0" />
          <div className="absolute -bottom-12 -right-12 w-48 h-48 rounded-full bg-[#1D9E75]/10 blur-[60px] pointer-events-none z-0" />
          <div className="absolute top-1/2 left-1/4 w-36 h-36 rounded-full bg-[#38bdf8]/10 blur-[50px] pointer-events-none z-0" />
          
          {/* Glowing Green/Watery Abstract Waves SVG */}
          <div className="absolute inset-x-0 bottom-0 h-40 pointer-events-none z-0 opacity-80">
            <svg className="w-full h-full" viewBox="0 0 300 150" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M-20,130 C60,145 140,85 320,125" stroke="#06b6d4" strokeWidth="1.8" strokeOpacity="0.85" fill="none" className="blur-[0.5px]" />
              <path d="M-20,120 C70,105 150,135 320,110" stroke="#1D9E75" strokeWidth="1" strokeOpacity="0.5" fill="none" />
              <path d="M-20,140 C80,120 160,110 320,135" stroke="#38bdf8" strokeWidth="2.5" strokeOpacity="0.6" fill="none" className="blur-[1.5px]" />
            </svg>
          </div>

          {/* Centered Logo Block and text */}
          <div className="relative z-10 flex flex-col items-center justify-center space-y-5 text-center">
            {/* Logo Group */}
            <div className="flex items-center gap-3.5 bg-black/60 border border-gray-800/70 px-5 py-3 rounded-2xl shadow-xl shadow-black/30">
              <BrandLogo className="w-10 h-10" />
              <div className="text-left leading-none">
                <span className="font-sans font-black text-xl tracking-tight text-white">OneC<span className="text-[#1D9E75]">Trades</span></span>
                <p className="text-[9px] text-gray-500 font-mono tracking-widest font-extrabold mt-1 uppercase">TRADING WORKSPACE</p>
              </div>
            </div>

            {/* Title & Slogan */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-mono font-bold tracking-[0.2em] text-[#1D9E75] uppercase">
                Trading Evolution V3.0
              </p>
              <h2 className="text-2xl font-black text-white tracking-tight leading-none uppercase font-sans">
                {view === 'login' ? 'WELCOME BACK' : 'START BUILD YOUR EDGE NOW'}
              </h2>
            </div>
          </div>
        </div>

        {/* Right Panel: Form container */}
        <div className="flex-1 bg-[#090d14]/95 flex flex-col justify-center p-8 md:p-10 relative h-full">
          
          {/* Segmented Control - Tab Toggler */}
          {(view === 'access' || view === 'login') && (
            <div className="flex bg-[#050709] p-1 border border-gray-800/80 rounded-full mb-8 max-w-[240px] mx-auto w-full relative z-10 shadow-inner">
              <button
                onClick={() => { setView('access'); setActiveAccessTab('request'); }}
                className={`flex-1 py-1.5 text-[10px] font-extrabold uppercase tracking-wider rounded-full transition-all cursor-pointer border-none ${
                  view === 'access'
                    ? 'bg-[#1D9E75] text-black shadow-lg shadow-[#1D9E75]/30 font-black'
                    : 'bg-transparent text-gray-400 hover:text-white'
                }`}
              >
                Sign Up
              </button>
              <button
                onClick={() => setView('login')}
                className={`flex-1 py-1.5 text-[10px] font-extrabold uppercase tracking-wider rounded-full transition-all cursor-pointer border-none ${
                  view === 'login'
                    ? 'bg-[#1D9E75] text-black shadow-lg shadow-[#1D9E75]/30 font-black'
                    : 'bg-transparent text-gray-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* ──────── VIEW: ACCESS REQUEST (SIGN UP) ──────── */}
            {view === 'access' && (
              <motion.div
                key="access"
                initial={{ opacity: 0, scale: 0.97, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.03, y: -6 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="space-y-4"
              >
                {activeAccessTab === 'request' ? (
                  <div className="space-y-4">
                    <div className="relative">
                      <User className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                      <input
                        type="text"
                        placeholder="full name"
                        value={reqName}
                        onChange={(e) => setReqName(e.target.value)}
                        className="w-full bg-[#050709] border border-gray-800/80 focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]/30 rounded-xl pl-11 pr-4 py-3 text-sm text-gray-100 outline-none transition-all font-semibold lowercase"
                      />
                    </div>

                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                      <input
                        type="email"
                        placeholder="email address"
                        value={reqEmail}
                        onChange={(e) => setReqEmail(e.target.value)}
                        className="w-full bg-[#050709] border border-gray-800/80 focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]/30 rounded-xl pl-11 pr-4 py-3 text-sm text-gray-100 outline-none transition-all font-semibold lowercase"
                      />
                    </div>

                    <div className="flex gap-2">
                      <div className="relative shrink-0 w-[84px]">
                        <select
                          value={countryCode}
                          onChange={(e) => setCountryCode(e.target.value)}
                          className="w-full h-full bg-[#050709] border border-gray-800/80 focus:border-[#1D9E75] rounded-xl pl-2 pr-5 py-3 text-[10px] md:text-xs text-gray-200 outline-none transition-all font-medium select-none appearance-none cursor-pointer tracking-tight"
                        >
                          {COUNTRIES.map((c, idx) => (
                            <option key={`${c.code}-${idx}`} value={c.code} className="bg-[#0d1117] text-gray-200 text-xs py-2 font-normal">
                              {c.iso} {c.code}
                            </option>
                          ))}
                        </select>
                        <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-gray-400 w-0 h-0"></div>
                      </div>
                      <div className="relative flex-1">
                        <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                        <input
                          type="tel"
                          placeholder="phone number"
                          value={reqPhone}
                          onChange={(e) => setReqPhone(e.target.value.replace(/[^0-9]/g, ''))}
                          className="w-full bg-[#050709] border border-gray-800/80 focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]/30 rounded-xl pl-11 pr-4 py-3 text-sm text-gray-100 outline-none transition-all font-semibold lowercase"
                        />
                      </div>
                    </div>

                    <select
                      value={reqReason}
                      onChange={(e) => setReqReason(e.target.value)}
                      className="w-full bg-[#050709] border border-gray-800/80 focus:border-[#1D9E75] rounded-xl px-4 py-3 text-sm text-gray-400 outline-none transition-all font-semibold cursor-pointer"
                    >
                      <option value="forex trading" className="bg-[#0d1117]">
                        {activeLang === 'am' ? '📈 ፎሬክስ መገበያያ' : '📈 Forex Trading'}
                      </option>
                      <option value="learning" className="bg-[#0d1117]">
                        {activeLang === 'am' ? '📚 ትምህርት' : '📚 Learning to Trade'}
                      </option>
                      <option value="backtesting" className="bg-[#0d1117]">
                        {activeLang === 'am' ? '🔍 ስልት መሞከሪያ' : '🔍 Backtesting'}
                      </option>
                    </select>

                    {accessError && <p className="text-xs text-rose-500 font-bold mt-1 text-center">{accessError}</p>}

                    <button
                      onClick={handleSubmitAccess}
                      disabled={submittingAccess}
                      className="w-full mt-4 py-3 bg-[#1D9E75] hover:bg-[#168260] font-black text-sm text-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#1D9E75]/10"
                    >
                      {submittingAccess ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Complete Sign Up'}
                    </button>

                    <p className="text-[10px] text-center text-gray-500 mt-2">
                      Have an access code?{' '}
                      <span className="text-gray-300 font-bold hover:underline cursor-pointer" onClick={() => setActiveAccessTab('code')}>
                        Activate Code →
                      </span>
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-xs text-gray-400 text-center leading-relaxed">
                      Have an approved active code from ONECTRADES? Enforce it here.
                    </p>
                    <div className="relative">
                      <Key className="absolute left-3.5 top-3.5 w-4 h-4 text-[#1D9E75]" />
                      <input
                        type="text"
                        placeholder="secret access code"
                        maxLength={12}
                        value={accessCodeInput}
                        onChange={(e) => setAccessCodeInput(e.target.value)}
                        className="w-full bg-[#050709] border border-gray-800 text-[#1D9E75] placeholder-[#1D9E75]/30 font-mono tracking-widest text-center text-lg font-black rounded-xl pl-11 pr-4 py-3 outline-none focus:border-[#1D9E75] transition-all uppercase"
                      />
                    </div>

                    {accessError && <p className="text-xs text-rose-500 font-bold text-center mt-1">{accessError}</p>}

                    <button
                      onClick={handleCheckAccessCodeInput}
                      className="w-full mt-4 py-3 bg-[#1D9E75] hover:bg-[#168260] font-black text-sm text-black rounded-xl transition-all cursor-pointer shadow-lg"
                    >
                      Verify & Access Portal
                    </button>

                    <div className="text-center mt-2">
                      <button
                        onClick={() => setActiveAccessTab('request')}
                        className="text-[10px] text-gray-500 hover:text-gray-300 font-bold cursor-pointer transition-colors bg-transparent border-none"
                      >
                        ← Back to Request Form
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ──────── VIEW: OTP VERIFICATION ──────── */}
            {view === 'otp' && (
              <motion.div
                key="otp"
                initial={{ opacity: 0, scale: 0.97, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.03, y: -6 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="space-y-4 text-center"
              >
                <h2 className="text-base font-bold text-gray-100">Verify Your Email</h2>
                <p className="text-xs text-gray-400">
                  A 6-digit OTP code has been dispatched to <span className="text-[#1D9E75] font-bold">{reqEmail}</span>
                </p>

                <div className="flex gap-2 justify-center py-2 otp-inputs">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpInput(e.target.value, idx, false)}
                      onKeyDown={(e) => handleOtpKeydown(e, idx, false)}
                      className="w-10 h-12 bg-[#050709] border border-gray-800 focus:border-[#1D9E75] rounded-xl text-center text-lg font-bold font-mono text-[#1D9E75] outline-none transition-all"
                    />
                  ))}
                </div>

                <div className="text-center">
                  <span className={`text-lg font-bold font-mono ${otpExpired ? 'text-rose-500' : 'text-amber-500'}`}>
                    {otpRemaining}
                  </span>
                  <p className="text-[9px] text-gray-500 uppercase tracking-wider">Code Expiry Clock</p>
                </div>

                {accessError && <p className="text-xs text-rose-500 font-bold mt-1">{accessError}</p>}

                <button
                  onClick={verifyAccessOtp}
                  className="w-full py-3 bg-[#1D9E75] hover:bg-[#168260] font-black text-sm text-black rounded-xl transition-all cursor-pointer"
                >
                  Verify OTP Code
                </button>

                <div className="text-xs text-gray-400 mt-3 flex items-center justify-between px-2">
                  <div>
                    <button
                      onClick={handleResendOtp}
                      className="text-[#1D9E75] font-bold hover:underline cursor-pointer bg-transparent border-none p-0 text-[11px]"
                    >
                      Resend Code
                    </button>
                  </div>
                  <button
                    onClick={() => setView('access')}
                    className="text-gray-500 hover:text-gray-300 font-bold hover:underline cursor-pointer bg-transparent border-none p-0 text-[11px]"
                  >
                    ← Return
                  </button>
                </div>
              </motion.div>
            )}

            {/* ──────── VIEW: PENDING REVIEW ──────── */}
            {view === 'pending' && (
              <motion.div
                key="pending"
                initial={{ opacity: 0, scale: 0.97, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.03, y: -6 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="space-y-4 text-center"
              >
                <div className="w-12 h-12 rounded bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center text-2xl mx-auto mb-2 animate-pulse">
                  ⏳
                </div>
                <h2 className="text-base font-bold text-gray-100">Verification Pending</h2>
                <p className="text-xs text-gray-400 leading-relaxed max-w-xs mx-auto">
                  Your details are registered. ONECTRADES will evaluate requests and allocate your access passcode shortly.
                </p>
                <button
                  onClick={() => checkRequestStatus(docId || localStorage.getItem('oct-pending-docid') || '')}
                  className="w-full py-2.5 bg-gray-900 hover:bg-gray-850 text-xs font-bold border border-gray-850 text-gray-200 mt-4 rounded-xl transition-all cursor-pointer"
                >
                  Refresh / Check Status
                </button>
                <button
                  onClick={() => setView('access')}
                  className="w-full py-2.5 bg-[#050709] hover:bg-gray-900 hover:text-white text-xs border border-gray-800 text-gray-400 mt-2 rounded-xl transition-all font-bold cursor-pointer"
                >
                  ← Return to Access
                </button>
              </motion.div>
            )}

            {/* ──────── VIEW: SETUP PROFILE ──────── */}
            {view === 'setup' && (
              <motion.div
                key="setup"
                initial={{ opacity: 0, scale: 0.97, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.03, y: -6 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="space-y-3 max-h-[400px] overflow-y-auto pr-1"
              >
                <h2 className="text-base font-bold text-center text-gray-100 mb-2">Set Up Trader Profile</h2>
                
                <div className="flex flex-col items-center mb-2">
                  <div className="relative w-16 h-16 rounded-xl border border-gray-800 overflow-hidden bg-[#050709] flex items-center justify-center shadow-md">
                    {setupAvatar ? (
                      <img src={setupAvatar} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-6 h-6 text-gray-600" />
                    )}
                  </div>
                  <input
                    type="file"
                    id="avatar-picker"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => document.getElementById('avatar-picker')?.click()}
                    className="text-[10px] font-bold text-[#1D9E75] mt-1.5 hover:underline bg-transparent border-none p-0 cursor-pointer"
                  >
                    📷 Upload Photo
                  </button>
                </div>

                <div className="relative">
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    placeholder="trader alias / user nickname"
                    value={setupName}
                    onChange={(e) => setSetupName(e.target.value)}
                    className="w-full bg-[#050709] border border-gray-800 rounded-xl pl-11 pr-4 py-2.5 text-sm text-gray-100 outline-none focus:border-[#1D9E75] transition-all font-semibold lowercase"
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
                  <input
                    type={showSetupPwd ? 'text' : 'password'}
                    placeholder="password (min 6 chars)"
                    value={setupPwd}
                    onChange={(e) => setSetupPassword(e.target.value)}
                    className="w-full bg-[#050709] border border-gray-800 rounded-xl pl-11 pr-11 py-2.5 text-sm text-gray-100 outline-none focus:border-[#1D9E75] transition-all font-semibold lowercase"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSetupPwd(!showSetupPwd)}
                    className="absolute right-3.5 top-3 text-gray-500 hover:text-gray-300 bg-transparent border-none p-0 cursor-pointer"
                  >
                    {showSetupPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
                  <input
                    type={showSetupPwd ? 'text' : 'password'}
                    placeholder="confirm password"
                    value={setupConf}
                    onChange={(e) => setSetupConfirm(e.target.value)}
                    className="w-full bg-[#050709] border border-gray-800 rounded-xl pl-11 pr-4 py-2.5 text-sm text-gray-100 outline-none focus:border-[#1D9E75] transition-all font-semibold lowercase"
                  />
                </div>

                {setupError && <p className="text-xs text-rose-500 font-bold text-center">{setupError}</p>}

                <button
                  onClick={handleSetupProfile}
                  className="w-full py-3 bg-[#1D9E75] hover:bg-[#168260] font-black text-sm text-black rounded-xl transition-all cursor-pointer shadow-lg shadow-[#1D9E75]/10"
                >
                  Save Profile & Enter
                </button>
              </motion.div>
            )}

            {/* ──────── VIEW: LOGIN (SIGN IN) ──────── */}
            {view === 'login' && (
              <motion.div
                key="login"
                initial={{ opacity: 0, scale: 0.97, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.03, y: -6 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="space-y-4"
              >
                {/* Email/Username Field with user outline icon inside */}
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                  <input
                    type="email"
                    placeholder="email/username"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-[#050709] border border-gray-800 focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]/30 rounded-xl pl-11 pr-4 py-3.5 text-sm text-gray-100 outline-none transition-all font-semibold lowercase"
                  />
                </div>

                {/* Password Field with lock outline icon inside */}
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                  <input
                    type={showLoginPwd ? 'text' : 'password'}
                    placeholder="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleLogin();
                    }}
                    className="w-full bg-[#050709] border border-gray-800 focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]/30 rounded-xl pl-11 pr-11 py-3.5 text-sm text-gray-100 outline-none transition-all font-semibold lowercase"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPwd(!showLoginPwd)}
                    className="absolute right-3.5 top-3.5 text-gray-500 hover:text-gray-300 bg-transparent border-none p-0 cursor-pointer"
                  >
                    {showLoginPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {loginError && <p className="text-xs text-rose-500 font-bold mt-1 text-center">{loginError}</p>}

                {/* Vibrant Green Login Button */}
                <button
                  onClick={handleLogin}
                  className="w-full py-3.5 bg-[#1D9E75] hover:bg-[#168260] font-extrabold text-sm text-black rounded-xl transition-all cursor-pointer shadow-lg shadow-[#1D9E75]/15 font-sans uppercase tracking-wider"
                >
                  Login
                </button>

                {/* Forgot Password Link */}
                <div className="text-center py-1">
                  <span onClick={() => {
                    if (loginEmail) {
                      setForgotEmail(loginEmail);
                    }
                    setView('forgot');
                  }} className="text-gray-500 hover:text-white text-xs cursor-pointer transition-colors font-medium">
                    Forgot Password?
                  </span>
                </div>
              </motion.div>
            )}

            {/* ──────── VIEW: FORGOT PASSWORD ──────── */}
            {view === 'forgot' && (
              <motion.div
                key="forgot"
                initial={{ opacity: 0, scale: 0.97, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.03, y: -6 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="space-y-4"
              >
                <h2 className="text-base font-bold text-center text-gray-100">Reset Password</h2>
                <p className="text-xs text-gray-400 text-center leading-relaxed max-w-xs mx-auto">
                  Enter registered email address and we'll transmit a password-reset code.
                </p>

                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                  <input
                    type="email"
                    placeholder="your email address"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className="w-full bg-[#050709] border border-gray-800 rounded-xl pl-11 pr-4 py-3 text-sm text-gray-100 outline-none focus:border-[#1D9E75] transition-all font-semibold lowercase"
                  />
                </div>

                {forgotError && <p className="text-xs text-[#1D9E75] font-bold text-center mt-1">{forgotError}</p>}

                <button
                  onClick={handleResetRequest}
                  disabled={sendingReset}
                  className="w-full py-3 bg-[#1D9E75] hover:bg-[#168260] font-black text-sm text-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  {sendingReset ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Dispatch Code'}
                </button>

                <p onClick={() => setView('login')} className="text-xs hover:underline cursor-pointer text-center text-gray-500 pt-1 font-semibold">
                  ← Return to Login
                </p>
              </motion.div>
            )}

            {/* ──────── VIEW: PASSWORD OTP VERIFY ──────── */}
            {view === 'reset-otp' && (
              <motion.div
                key="reset-otp"
                initial={{ opacity: 0, scale: 0.97, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.03, y: -6 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="space-y-4 text-center"
              >
                <h2 className="text-base font-bold text-gray-100">Verify Reset Code</h2>
                <p className="text-xs text-gray-400">
                  Paste code sent to <span className="text-[#1D9E75] font-bold">{forgotEmail}</span>
                </p>

                <div className="flex gap-2 justify-center py-2 reset-otp-inputs">
                  {resetOtpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpInput(e.target.value, idx, true)}
                      onKeyDown={(e) => handleOtpKeydown(e, idx, true)}
                      className="w-11 h-12 bg-[#050709] border border-gray-800 focus:border-[#1D9E75] rounded-xl text-center text-lg font-bold font-mono text-[#1D9E75] outline-none transition-all"
                    />
                  ))}
                </div>

                {forgotError && <p className="text-xs text-rose-500 font-bold mt-1">{forgotError}</p>}

                <button
                  onClick={verifyResetPassword}
                  className="w-full py-3 bg-[#1D9E75] hover:bg-[#168260] font-black text-sm text-black rounded-xl transition-all cursor-pointer shadow-lg"
                >
                  Verify Reset OTP
                </button>
              </motion.div>
            )}

            {/* ──────── VIEW: SET NEW PASSWORD ──────── */}
            {view === 'new-pwd' && (
              <motion.div
                key="new-pwd"
                initial={{ opacity: 0, scale: 0.97, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.03, y: -6 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="space-y-4"
              >
                <h2 className="text-base font-bold text-center text-gray-100">Create New Password</h2>
                
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                  <input
                    type={showNewPwd ? 'text' : 'password'}
                    placeholder="new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-[#050709] border border-gray-800 rounded-xl pl-11 pr-11 py-3 text-sm text-gray-100 outline-none focus:border-[#1D9E75] transition-all font-semibold lowercase"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPwd(!showNewPwd)}
                    className="absolute right-3.5 top-3.5 text-gray-500 hover:text-gray-300 bg-transparent border-none p-0 cursor-pointer"
                  >
                    {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                  <input
                    type={showNewPwd ? 'text' : 'password'}
                    placeholder="confirm new password"
                    value={newPasswordConf}
                    onChange={(e) => setNewPasswordConfirm(e.target.value)}
                    className="w-full bg-[#050709] border border-gray-800 rounded-xl pl-11 pr-4 py-3 text-sm text-gray-100 outline-none focus:border-[#1D9E75] transition-all font-semibold lowercase"
                  />
                </div>

                {newPwdError && <p className="text-xs text-[#1D9E75] font-bold text-center mt-1">{newPwdError}</p>}

                <button
                  onClick={handleUpdatePassword}
                  className="w-full py-3 bg-[#1D9E75] hover:bg-[#168260] font-black text-sm text-black rounded-xl transition-all cursor-pointer shadow-lg"
                >
                  Save New Password
                </button>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </motion.div>
    </motion.div>
  );
}

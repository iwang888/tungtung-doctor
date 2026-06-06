import * as React from "react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ShieldCheck, ScanFace, CreditCard, User, Phone, MapPin, CheckCircle2, ChevronRight } from "lucide-react";
import { UserProfile } from "../types";

interface AuthModalProps {
  onSuccess: (profile: UserProfile) => void;
  currentProfile: UserProfile | null;
}

export default function AuthModal({ onSuccess, currentProfile }: AuthModalProps) {
  const [step, setStep] = useState<"onboarding" | "biometric" | "success">("onboarding");
  const [nationalId, setNationalId] = useState(currentProfile?.nationalId || "");
  const [fullName, setFullName] = useState(currentProfile?.fullName || "");
  const [phone, setPhone] = useState(currentProfile?.phone || "");
  const [address, setAddress] = useState(currentProfile?.address || "");
  const [province, setProvince] = useState(currentProfile?.province || "กรุงเทพมหานคร");
  
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");

  const formatNationalId = (val: string) => {
    // Format 1-1009-01234-56-7
    const clean = val.replace(/\D/g, "").slice(0, 13);
    if (clean.length <= 1) return clean;
    if (clean.length <= 5) return `${clean[0]}-${clean.slice(1)}`;
    if (clean.length <= 10) return `${clean[0]}-${clean.slice(1, 5)}-${clean.slice(5)}`;
    if (clean.length <= 12) return `${clean[0]}-${clean.slice(1, 5)}-${clean.slice(5, 10)}-${clean.slice(10)}`;
    return `${clean[0]}-${clean.slice(1, 5)}-${clean.slice(5, 10)}-${clean.slice(10, 12)}-${clean[12]}`;
  };

  const handleIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNationalId(formatNationalId(e.target.value));
  };

  const handleSubmitOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    const rawId = nationalId.replace(/\D/g, "");
    if (rawId.length !== 13) {
      setErrorMsg("กรุณากรอกเลขบัตรประชาชนให้ครบ 13 หลัก");
      return;
    }
    if (!fullName || !phone || !address) {
      setErrorMsg("กรุณากรอกข้อมูลส่วนบุคคลให้ครบถ้วน");
      return;
    }
    setErrorMsg("");
    setStep("biometric");
  };

  // Simulate High-Security Biometric Facial Scanner
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isScanning) {
      setProgress(0);
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsScanning(false);
            // Approved and move to success step
            setStep("success");
            return 100;
          }
          return prev + 4;
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isScanning]);

  const handleStartScan = () => {
    setIsScanning(true);
  };

  const handleCompleteSetup = async () => {
    // Send updated user profile node to our backend API to save the registration state
    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nationalId,
          fullName,
          phone,
          address,
          province,
          verifiedFace: true
        })
      });
      if (response.ok) {
        const savedProfile = await response.json();
        onSuccess(savedProfile);
      }
    } catch (e) {
      console.error(e);
      // Fallback
      onSuccess({
        id: "user-999",
        nationalId,
        fullName,
        phone,
        address,
        province,
        latitude: 13.736717,
        longitude: 100.560416,
        verifiedFace: true,
        weight: 72,
        height: 175,
        bmi: 23.5,
        bmiCategory: "overweight",
        updatedAt: new Date().toISOString()
      });
    }
  };

  return (
    <div id="auth-modal-container" className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
      <motion.div
        id="auth-card"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden"
      >
        {/* Progress header bar */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-500 py-6 px-8 text-white relative">
          <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full text-xs font-mono">
            <ShieldCheck size={14} />
            <span>mydoctor SECURE ID</span>
          </div>
          <h2 className="text-2xl font-sans font-bold tracking-tight">ลงทะเบียนเข้าสู่ระบบ</h2>
          <p className="text-emerald-50/90 text-sm mt-1.5 font-light">
            ยินดีต้อนรับสู่ระบบตรวจโรคและสั่งยาทางไกล เครือข่ายสุขภาพ mydoctor
          </p>

          <div className="flex gap-2 mt-6">
            <div className={`h-1.5 flex-1 rounded-full ${step === 'onboarding' ? 'bg-white' : 'bg-white/40'}`} />
            <div className={`h-1.5 flex-1 rounded-full ${step === 'biometric' ? 'bg-white' : 'bg-white/40'}`} />
            <div className={`h-1.5 flex-1 rounded-full ${step === 'success' ? 'bg-white' : 'bg-white/40'}`} />
          </div>
        </div>

        <div className="p-8">
          <AnimatePresence mode="wait">
            {step === "onboarding" && (
              <motion.form
                id="onboarding-form"
                key="onboarding"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleSubmitOnboarding}
                className="space-y-4"
              >
                <div className="border-b border-gray-100 pb-3 mb-4">
                  <span className="text-xs tracking-wider uppercase font-mono font-bold text-teal-600">ขั้นตอนที่ 1</span>
                  <h3 className="text-lg font-sans font-semibold text-gray-800 mt-0.5">กรอกข้อมูลส่วนบุคคลเพื่อยืนยันสิทธิรักษา</h3>
                </div>

                {errorMsg && (
                  <div className="p-3.5 text-xs text-rose-600 bg-rose-50 border border-rose-100 rounded-xl">
                    ⚠️ {errorMsg}
                  </div>
                )}

                {/* Full name */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    ชื่อ-นามสกุลจริง (ตรงตามบัตรประชาชน) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-2.5 text-gray-400" size={18} />
                    <input
                      id="input-fullname"
                      type="text"
                      className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      placeholder="เช่น สมชาย สุขเจริญจิต"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* National ID */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    เลขประจำตัวประชาชน 13 หลัก <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <CreditCard className="absolute left-3.5 top-2.5 text-gray-400" size={18} />
                    <input
                      id="input-nationalId"
                      type="text"
                      className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent font-mono"
                      placeholder="x-xxxx-xxxxx-xx-x"
                      value={nationalId}
                      onChange={handleIdChange}
                      required
                    />
                  </div>
                </div>

                {/* Telephone */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    เบอร์โทรศัพท์มือถือที่ติดต่อได้ <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-2.5 text-gray-400" size={18} />
                    <input
                      id="input-phone"
                      type="tel"
                      className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      placeholder="เช่น 089xxxxxxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Address & Province */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      บ้านเลขที่ และถนนที่อาศัยจริงในปัจจุบัน <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-2.5 text-gray-400" size={18} />
                      <input
                        id="input-address"
                        type="text"
                        className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        placeholder="เลขที่ หมู่ ซอย ถนน"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      จังหวัดที่ตั้ง <span className="text-rose-500">*</span>
                    </label>
                    <select
                      id="select-province"
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white"
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                    >
                      <option value="กรุงเทพมหานคร">กรุงเทพฯ</option>
                      <option value="นนทบุรี">นนทบุรี</option>
                      <option value="ปทุมธานี">ปทุมธานี</option>
                      <option value="สมุทรปราการ">สมุทรปราการ</option>
                      <option value="นครปฐม">นครปฐม</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    id="btn-goto-biometric"
                    type="submit"
                    className="w-full flex items-center justify-center gap-1.5 py-3 text-sm font-semibold text-white bg-slate-900 duration-150 hover:bg-slate-800 rounded-xl shadow-lg border border-transparent"
                  >
                    <span>ขั้นถัดไป: สแกนใบหน้าและบัตรประจำตัว</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              </motion.form>
            )}

            {step === "biometric" && (
              <motion.div
                id="face-biometric-panel"
                key="biometric"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="flex flex-col items-center text-center space-y-4"
              >
                <div className="border-b border-gray-100 pb-3 w-full mb-2">
                  <span className="text-xs tracking-wider uppercase font-mono font-bold text-teal-600">ขั้นตอนที่ 2</span>
                  <h3 className="text-lg font-sans font-semibold text-gray-800 mt-0.5">การตรวจสอบชีวมิติผ่านใบหน้า (Biometric Core Scan)</h3>
                </div>

                <p className="text-xs text-gray-500 max-w-sm">
                  เพื่อรักษาข้อมูลทางการแพทย์ของคุณให้อยู่ในมาตรฐาน HIPAA โปรดจ้องหน้าจอและถือแนวราบของกล้องเพื่อทำการจัดเก็บใบหน้าร่วมกับเลขบัตรประชาชน
                </p>

                {/* Circular face scan window simulator */}
                <div className="relative w-48 h-48 rounded-full border-4 border-slate-900 overflow-hidden flex items-center justify-center bg-slate-100 shadow-inner group">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-100/30 via-transparent to-transparent" />
                  
                  {/* Camera view placeholder with nice vector patterns */}
                  {isScanning ? (
                    <div className="w-full h-full relative">
                      <img 
                        src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop" 
                        alt="Scanning Face" 
                        className="w-full h-full object-cover filter blur-[1px] opacity-80"
                      />
                      {/* Scanning neon line */}
                      <motion.div 
                        initial={{ y: 0 }}
                        animate={{ y: 192 }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                        className="absolute left-0 right-0 h-1 bg-emerald-400 shadow-[0_0_8px_#34d399]"
                      />
                      {/* Grid overlap lines */}
                      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,186,156,0.07)_1px,_transparent_1px),_linear-gradient(90deg,_rgba(18,186,156,0.07)_1px,_transparent_1px)] bg-[size:16px_16px]" />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-gray-400 gap-1.5">
                      <ScanFace size={48} className="text-slate-700 animate-pulse" />
                      <span className="text-xs font-mono font-medium text-slate-600">กล้องตรวจจับใบหน้า</span>
                    </div>
                  )}

                  {/* Pulsing scan box border */}
                  <div className="absolute inset-2 border-2 border-dashed border-teal-500/30 rounded-full animate-[spin_20s_linear_infinite]" />
                </div>

                {isScanning ? (
                  <div className="w-full max-w-xs space-y-2">
                    <div className="flex justify-between text-xs font-mono text-gray-500 px-1">
                      <span>กำลังวิเคราะห์รูปพรรณ...</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                      <div className="bg-emerald-500 h-2 rounded-full transition-all duration-100" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                ) : (
                  <div className="pt-2 w-full space-y-2">
                    <button
                      id="btn-start-scan"
                      onClick={handleStartScan}
                      className="w-full py-3 text-sm font-semibold text-white bg-slate-900 duration-150 hover:bg-slate-800 rounded-xl shadow-md"
                    >
                      เริ่มการประเมินสแกนใบหน้าเดี๋ยวนี้
                    </button>
                    <button
                      id="btn-back-onboard"
                      onClick={() => setStep("onboarding")}
                      className="text-xs text-gray-500 hover:text-slate-700 underline font-medium block mx-auto"
                    >
                      ย้อนกลับไปแก้ไขข้อมูลส่วนบุคคล
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            {step === "success" && (
              <motion.div
                id="auth-success-panel"
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center text-center space-y-5"
              >
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                  <CheckCircle2 size={36} />
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xl font-sans font-bold text-gray-800">ระบบคอมมิตสิทธิดิจิทัลเรียบร้อย !</h3>
                  <p className="text-sm text-gray-500 max-w-sm mx-auto">
                    ขอต้อนรับผู้ป่วย <b className="text-gray-800">{fullName}</b> สำหรับเชื่อมโยงกับฐานข้อมูลเวชระเบียนโรงพยาบาล สิทธิบัตรทองหรือประกันตรงของคุณเริ่มทำงานแล้ว
                  </p>
                </div>

                <div className="w-full grid grid-cols-2 bg-slate-50 border border-gray-100 rounded-2xl p-4 text-left divide-x divide-gray-200">
                  <div className="pr-2">
                    <span className="text-[10px] text-gray-400 block font-mono font-bold uppercase">เวชระเบียน ID (HN)</span>
                    <span className="text-xs font-semibold text-gray-700 font-mono">HN-{Math.floor(Math.random() * 800000 + 100000)}</span>
                  </div>
                  <div className="pl-4">
                    <span className="text-[10px] text-gray-400 block font-mono font-bold uppercase">ความปลอดภัยสูงสุด</span>
                    <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 mt-0.5">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                      Face Verified
                    </span>
                  </div>
                </div>

                <button
                  id="btn-complete-setup"
                  onClick={handleCompleteSetup}
                  className="w-full py-3 text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-500 duration-150 hover:brightness-105 rounded-xl shadow-lg"
                >
                  เข้าสู่แดชบอร์ดหลักของ mydoctor
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

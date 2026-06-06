/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from "react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Stethoscope, HeartPulse, Baby, Activity, Users, Flame, 
  MapPin, Phone, Globe, Compass, Edit3, ChevronRight, Check, Loader2, 
  ShoppingCart, ShieldCheck, Scale, ArrowRight, Ambulance, Heart,
  Send, Bot, BookOpen, AlertCircle, Sparkles, X, PlusCircle, CheckCircle2
} from "lucide-react";
import { UserProfile, MedicalDepartment, Doctor, Appointment, Prescription, HomeCareRequest, HospitalPartner, ChatMessage } from "./types";
import { DEPARTMENTS, DOCTORS } from "./data";
import AuthModal from "./components/AuthModal";
import CardLocation from "./components/CardLocation";

export default function App() {
  // Profiles & Onboarding State
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Active Menu / Slots State
  const [departments] = useState<MedicalDepartment[]>(DEPARTMENTS);
  const [doctors] = useState<Doctor[]>(DOCTORS);
  const [hospitals, setHospitals] = useState<HospitalPartner[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [homeCares, setHomeCares] = useState<HomeCareRequest[]>([]);
  
  // Slot Interaction States
  const [selectedDept, setSelectedDept] = useState<MedicalDepartment | null>(null);
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);
  const [bookingReason, setBookingReason] = useState("");
  const [isBooking, setIsBooking] = useState(false);
  
  // Pharmacy Delivery State
  const [orderingRx, setOrderingRx] = useState<Prescription | null>(null);
  const [rxDeliveryAddress, setRxDeliveryAddress] = useState("");
  const [isOrderingRx, setIsOrderingRx] = useState(false);

  // BMI Slot State
  const [weight, setWeight] = useState<number>(72);
  const [height, setHeight] = useState<number>(175);
  const [dynamicBmi, setDynamicBmi] = useState<number>(23.5);
  const [bmiCat, setBmiCat] = useState<string>("overweight");

  // Home Care Slot State
  const [homeCareName, setHomeCareName] = useState("");
  const [homeCareService, setHomeCareService] = useState<"ambulance" | "homecare_nurse" | "bedridden_care">("bedridden_care");
  const [homeCareSymptoms, setHomeCareSymptoms] = useState("");
  const [homeCarePhone, setHomeCarePhone] = useState("");
  const [homeCareAddress, setHomeCareAddress] = useState("");
  const [submittingHomeCare, setSubmittingHomeCare] = useState(false);

  // Chatbot State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessageInput, setChatMessageInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-msg",
      sender: "ai",
      text: "สวัสดีครับคุณผู้ป่วย ผม 'AI คุณหมอ อัจฉริยะ' ของโรงพยาบาล mydoctor ยินดีให้คำปรึกษาอาการป่วยเบื้องต้น โดยอ้างอิงข้อมูลล้ำสมัยและปลอดภัยจากอินเทอร์เน็ตเพื่อคุณโดยเฉพาะ วันนี้คุณมีอาการไม่สบายใจตรงไหน สอบถามได้ทันทีครับ",
      timestamp: new Date().toLocaleTimeString("th-TH")
    }
  ]);
  const [isPendingAi, setIsPendingAi] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Initialize and load basic data
  useEffect(() => {
    fetchProfile();
    fetchPrescriptions();
    fetchHomeCareTickets();
  }, []);

  useEffect(() => {
    if (profile) {
      calculateHospitalsProximity(profile.latitude, profile.longitude);
      setWeight(profile.weight || 72);
      setHeight(profile.height || 175);
      setHomeCarePhone(profile.phone || "");
      setHomeCareAddress(profile.address || "");
    }
  }, [profile]);

  useEffect(() => {
    recalculateLocalBmi();
  }, [weight, height]);

  // Scroll to bottom of chat
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, isChatOpen]);

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/profile");
      if (res.ok) {
        const data = await res.json();
        // If nationalId/face verification already exist, count as logged-in
        if (data && data.fullName) {
          setProfile(data);
        } else {
          setShowAuthModal(true);
        }
      }
    } catch (e) {
      console.warn("Using offline fallback or default auth requirement", e);
      setShowAuthModal(true);
    }
  };

  const fetchPrescriptions = async () => {
    try {
      const res = await fetch("/api/prescriptions");
      if (res.ok) {
        setPrescriptions(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchHomeCareTickets = async () => {
    try {
      const res = await fetch("/api/bedridden");
      if (res.ok) {
        setHomeCares(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const calculateHospitalsProximity = async (lat: number, lng: number) => {
    try {
      const res = await fetch(`/api/hospitals?lat=${lat}&lng=${lng}`);
      if (res.ok) {
        setHospitals(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const recalculateLocalBmi = () => {
    if (weight > 0 && height > 0) {
      const hM = height / 100;
      const res = parseFloat((weight / (hM * hM)).toFixed(1));
      setDynamicBmi(res);
      if (res < 18.5) setBmiCat("underweight");
      else if (res >= 18.5 && res < 23.0) setBmiCat("normal");
      else if (res >= 23.0 && res < 25.0) setBmiCat("overweight");
      else setBmiCat("obesity");
    }
  };

  const saveBmiToProfile = async () => {
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weight,
          height
        })
      });
      if (res.ok) {
        const updated = await res.json();
        setProfile(updated);
        alert("บันทึกข้อมูลดัชนีมวลกายเข้าบัญชีผู้ป่วยของท่านสำเร็จ!");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Register & Book Appointment (Slot 2) -> dynamic prescription generated on success !
  const handleBookDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !bookingDoctor || !selectedDept) return;
    setIsBooking(true);

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          departmentId: selectedDept.id,
          doctorName: bookingDoctor.nameTh,
          departmentTh: selectedDept.nameTh,
          symptoms: bookingReason || "ปรึกษาทั่วไปเร่งด่วน",
          reason: bookingReason
        })
      });

      if (res.ok) {
        const responseData = await res.json();
        // Immediately fetch updated prescriptions so Slot 4 lights up automatically!
        await fetchPrescriptions();
        alert(`นัดตรวจออนไลน์กับ ${bookingDoctor.nameTh} เรียบร้อยแล้ว!\nทางคุณหมอได้ทำการประเมินโรคเบื้องต้นและส่งใบสั่งยาไปยัง Slot 4 เรียบร้อยแล้ว`);
        setBookingDoctor(null);
        setSelectedDept(null);
        setBookingReason("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsBooking(false);
    }
  };

  // Order Medicine (Slot 4)
  const handleOrderPrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderingRx) return;
    setIsOrderingRx(true);

    try {
      const res = await fetch("/api/prescriptions/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prescriptionId: orderingRx.id,
          shippingAddress: rxDeliveryAddress || profile?.address
        })
      });

      if (res.ok) {
        alert("ยืนยันการชำระเงินและสั่งซื้อยาออนไลน์เรียบร้อยแล้ว! เภสัชกรกำลังจัดเตรียมและจัดส่งด่วนภายใน 1 ชั่วโมง");
        setOrderingRx(null);
        fetchPrescriptions();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsOrderingRx(false);
    }
  };

  // Home Care request (Slot 6)
  const handleRequestHomeCare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!homeCareSymptoms) {
      alert("กรุณากรอกข้อมูลเพื่อแจ้งความประสงค์การพยาบาล");
      return;
    }
    setSubmittingHomeCare(true);

    try {
      const res = await fetch("/api/bedridden", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceType: homeCareService,
          patientName: homeCareName || profile?.fullName,
          symptoms: homeCareSymptoms,
          phone: homeCarePhone || profile?.phone,
          address: homeCareAddress || profile?.address
        })
      });

      if (res.ok) {
        alert("ยื่นคำร้องเรียบร้อย! เจ้าหน้าที่แพทย์ฉุกเฉินและรถพยาบาลในระบบ mydoctor กำลังเริ่มประสานงานเดินทางไปยังที่อยู่ของคุณโดยด่วนที่สุด");
        setHomeCareSymptoms("");
        setHomeCareName("");
        fetchHomeCareTickets();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingHomeCare(false);
    }
  };

  // Simulate ambulance status update (Slot 6 helper)
  const handleSimulateStatus = async (ticketId: string, currentStatus: string) => {
    let next: string = "dispatched";
    if (currentStatus === "pending") next = "dispatched";
    else if (currentStatus === "dispatched") next = "arrived";
    else if (currentStatus === "arrived") next = "completed";
    else return;

    try {
      const res = await fetch("/api/bedridden/simulate-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId, nextStatus: next })
      });
      if (res.ok) {
        fetchHomeCareTickets();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Chat message submit (AI Medical Consultant)
  const handleSendChatMessage = async () => {
    if (!chatMessageInput.trim()) return;
    const userText = chatMessageInput;
    setChatMessageInput("");

    const userMsg: ChatMessage = {
      id: "msg-" + Date.now(),
      sender: "user",
      text: userText,
      timestamp: new Date().toLocaleTimeString("th-TH")
    };
    setChatMessages(prev => [...prev, userMsg]);
    setIsPendingAi(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText })
      });
      if (response.ok) {
        const data = await response.json();
        const aiMsg: ChatMessage = {
          id: "msg-" + Date.now() + "-ai",
          sender: "ai",
          text: data.reply,
          timestamp: new Date().toLocaleTimeString("th-TH"),
          sources: data.sources || []
        };
        setChatMessages(prev => [...prev, aiMsg]);
      }
    } catch (e) {
      console.error("AI chat communication error", e);
    } finally {
      setIsPendingAi(false);
    }
  };

  const getBmiDesc = (cat: string) => {
    if (cat === "underweight") return "น้ำหนักนอยกว่าเกณฑ์มาตรฐาน (BMI < 18.5)";
    if (cat === "normal") return "น้ำหนักเป็นไปตามเกณฑ์ปกติ มีสุขภาพดีเยี่ยม (BMI 18.5 - 22.9)";
    if (cat === "overweight") return "เริ่มมีน้ำหนักเกินเกณฑ์เล็กน้อย ควบคุมอาหารเชิงรุก (BMI 23.0 - 24.9)";
    return "ภาวะอ้วน ควรหลีกเลี่ยงของมันของทอดและปรึกษาโภชนาการ (BMI ≥ 25.0)";
  };

  const currentPendingRx = prescriptions.find(p => p.status === "pending");

  return (
    <div className="w-[1024px] h-[768px] bg-slate-50 font-sans flex flex-col overflow-hidden text-slate-800 border-4 border-slate-700/10 rounded-[32px] shadow-2xl relative">
      
      {/* 1. Onboarding / High-Security Registration Modal */}
      {showAuthModal && (
        <AuthModal 
          onSuccess={(newProfile) => {
            setProfile(newProfile);
            setShowAuthModal(false);
          }}
          currentProfile={profile}
        />
      )}

      {/* Header Bar */}
      <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between shadow-sm flex-shrink-0 z-40">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
            <Stethoscope className="text-white" size={24} strokeWidth={2.5} />
          </div>
          <span className="text-2xl font-black tracking-tight text-slate-900">my<span className="text-blue-600">doctor</span></span>
          <span className="bg-blue-100 text-blue-700 font-mono text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase ml-1.5 align-middle">
            Telemed Plus
          </span>
        </div>
        
        <div className="flex items-center space-x-6">
          <div className="flex items-center bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse mr-2"></div>
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wide">
              {profile ? "Verified: Thai National ID & Biometric" : "Unverified Patient"}
            </span>
          </div>
          
          {profile && (
            <div className="flex items-center space-x-3.5">
              <div className="text-right">
                <p className="text-sm font-bold text-slate-900">{profile.fullName}</p>
                <p className="text-[10px] text-slate-500 font-mono">
                  ID: {profile.nationalId.slice(0, 6)}XXXXX-XX-{profile.nationalId.slice(-1)}
                </p>
              </div>
              <button
                id="btn-edit-profile-trigger"
                onClick={() => setShowAuthModal(true)}
                title="แก้ไขข้อมูลโปรไฟล์การตรวจสอบสิทธิ์"
                className="w-11 h-11 rounded-full bg-blue-50 hover:bg-blue-100 border-2 border-white shadow-sm overflow-hidden flex items-center justify-center text-blue-600 font-extrabold text-sm duration-100"
              >
                {profile.fullName.split(" ").slice(0,2).map(n => n[0]).join("") || "MD"}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Grid View Dashboard Container (Exactly 6 slots as specified) */}
      <main className="flex-1 p-6 grid grid-cols-3 gap-5 overflow-y-auto bg-slate-50">
        
        {/* SLOT 1 [สถานที่อยู่]: Displays current coordinate, verified address and map locator */}
        <div id="slot-1" className="h-full">
          {profile ? (
            <CardLocation 
              profile={profile} 
              onUpdateProfile={(updated) => {
                setProfile(updated);
                calculateHospitalsProximity(updated.latitude, updated.longitude);
              }} 
            />
          ) : (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 h-full flex flex-col justify-center items-center">
              <MapPin size={32} className="text-gray-300 animate-bounce" />
              <p className="text-xs text-gray-500 mt-2">กำลังดึงข้อมูลตำแหน่งที่อยู่อาศัย...</p>
            </div>
          )}
        </div>

        {/* SLOT 2 [ติดต่อหมอแต่ละแผนก]: Medical department lists, Booking triggers, and diagnostic prescriptions */}
        <div id="slot-2" className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex flex-col justify-between hover:border-blue-200 transition-all">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                  <Stethoscope size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">ช่องที่ 2: ติดต่อหมอแต่ละแผนก</h3>
                  <span className="text-[10px] text-slate-400 block font-mono">BOOK DOCTOR & DIAGNOSTICS</span>
                </div>
              </div>
            </div>

            {selectedDept ? (
              <div className="bg-emerald-50/50 rounded-xl p-3 border border-emerald-100 text-xs">
                <div className="flex items-center justify-between pb-1.5 border-b border-emerald-100/50">
                  <span className="font-bold text-emerald-800">จองคิวออนไลน์: {selectedDept.nameTh}</span>
                  <button 
                    id="btn-cancel-dept-select"
                    onClick={() => { setSelectedDept(null); setBookingDoctor(null); }} 
                    className="text-[10px] font-bold text-emerald-600 underline"
                  >
                    เปลี่ยนแผนก
                  </button>
                </div>

                <form onSubmit={handleBookDoctor} className="space-y-3.5 mt-2.5">
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 mb-1">เลือกแพทย์เฉพาะทางเวรประจำวัน</label>
                    <select
                      id="select-doctor"
                      className="w-full p-2 bg-white rounded-lg border border-gray-200 text-xs text-gray-700"
                      value={bookingDoctor?.id || ""}
                      onChange={(e) => {
                        const doc = doctors.find(d => d.id === e.target.value);
                        setBookingDoctor(doc || null);
                      }}
                      required
                    >
                      <option value="">-- โปรดระบุคุณหมอ --</option>
                      {doctors.filter(d => d.departmentId === selectedDept.id).map(doc => (
                        <option key={doc.id} value={doc.id}>{doc.nameTh} ({doc.title})</option>
                      ))}
                    </select>
                  </div>

                  {bookingDoctor && (
                    <div className="bg-white p-2.5 rounded-lg border border-gray-100 flex items-center gap-2 text-[11px]">
                      <img src={bookingDoctor.image} className="w-10 h-10 rounded-full object-cover border" alt="Doctor" />
                      <div>
                        <p className="font-bold text-gray-800">{bookingDoctor.nameTh}</p>
                        <p className="text-gray-500 font-medium">{bookingDoctor.availability}</p>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-semibold text-gray-500 mb-1">ระบุอาการป่วยเบื้องต้นเพื่อวินิจฉัย</label>
                    <input
                      id="input-symptoms-booking"
                      type="text"
                      className="w-full p-2 bg-white rounded-lg border border-gray-200 text-xs text-gray-750 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      placeholder="เช่น มีผื่นคัน ปวดใจ แน่นหน้าอก เจ็บคอ"
                      value={bookingReason}
                      onChange={(e) => setBookingReason(e.target.value)}
                      required
                    />
                  </div>

                  <button
                    id="btn-submit-booking"
                    type="submit"
                    disabled={isBooking || !bookingDoctor}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs rounded-lg duration-150 flex items-center justify-center gap-1.5"
                  >
                    {isBooking ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <CheckCircle2 size={13} />
                    )}
                    <span>ยืนยันนัดตรวจ & สั่งยากลุ่มออนไลน์</span>
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-slate-500 font-medium">โปรดคลิกเลือกแผนกการรักษาเพื่อติดต่อแพทย์ผู้เชี่ยวชาญแบบ Real-Time:</p>
                <div className="grid grid-cols-2 gap-2 max-h-[170px] overflow-y-auto pr-1">
                  {departments.map((dept) => (
                    <button
                      id={`btn-select-dept-${dept.id}`}
                      key={dept.id}
                      onClick={() => {
                        setSelectedDept(dept);
                        const firstDoc = doctors.find(d => d.departmentId === dept.id);
                        if (firstDoc) setBookingDoctor(firstDoc);
                      }}
                      className="p-2.5 border border-slate-100 hover:border-emerald-300 hover:bg-emerald-50/20 text-left rounded-xl transition duration-150 focus:outline-none"
                    >
                      <span className="text-xs font-bold text-slate-800 block text-ellipsis overflow-hidden whitespace-nowrap">{dept.nameTh}</span>
                      <span className="text-[9px] text-gray-400 font-mono mt-0.5 block">{dept.nameEn}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-50 mt-2 flex items-center justify-between text-[11px] text-emerald-600 font-semibold font-mono">
            <span>● 5 SPECIALISTS AVAILABLE RIGHT NOW</span>
            <span className="animate-pulse">ONLINE</span>
          </div>
        </div>

        {/* SLOT 3 [โรงพยาบาลใกล้ฉัน]: Dyn proximity search based on user profile coordinates */}
        <div id="slot-3" className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex flex-col justify-between hover:border-slate-200 transition-colors">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center">
                <Flame size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">ช่องที่ 3: โรงพยาบาลใกล้ฉัน</h3>
                <span className="text-[10px] text-slate-400 block font-mono">REAL-TIME PROXIMITY SORTING</span>
              </div>
            </div>

            <p className="text-xs text-slate-500 font-medium">คำนวณจากพิกัด "สถานที่อยู่อาศัย" เพื่อค้นหาโรงพยาบาลเอกชนพันธมิตรที่อยู่ใกล้ที่สุด:</p>

            <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
              {hospitals.length > 0 ? (
                hospitals.map((hosp, idx) => (
                  <div key={hosp.id} className={`p-2.5 rounded-xl border flex items-center justify-between ${hosp.isMainBranch ? 'bg-rose-50/40 border-rose-100' : 'bg-slate-50/50 border-gray-100'}`}>
                    <div className="space-y-0.5 max-w-[150px]">
                      <h4 className="text-[11px] font-bold text-slate-900 block truncate">{hosp.nameTh}</h4>
                      <p className="text-[9px] text-slate-400 block truncate">{hosp.address}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="text-[11px] font-black text-rose-600 block">{hosp.distanceKm} กม.</span>
                      <span className="text-[9px] font-mono text-gray-400">{idx === 0 ? "ใกล้ที่สุด 📍" : "พันธมิตร"}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-[11px] text-gray-500 text-center py-2">กำลังคำนวณระยะพิกัดโรงพยาบาล...</p>
              )}
            </div>
          </div>

          <div className="bg-rose-50 border border-rose-100/40 p-2 rounded-xl flex items-center justify-between mt-1 text-[11px] text-rose-800">
            <span className="font-bold">ฉุกเฉิน โทร: 02-111-2222</span>
            <span className="font-mono bg-white px-2 py-0.5 rounded-md font-bold text-[9px] shadow-xs">24 HRS SERVICE</span>
          </div>
        </div>

        {/* SLOT 4 [เช็คยากับสั่งยา]: Pharmacy items, ordered & pending rx checking, and immediate checkout */}
        <div id="slot-4" className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex flex-col justify-between border-l-4 border-l-blue-500 relative">
          
          {currentPendingRx && (
            <div className="absolute top-5 right-5">
              <span className="flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
              </span>
            </div>
          )}

          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                <ShoppingCart size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">ช่องที่ 4: เช็คยากับสั่งยาออนไลน์</h3>
                <span className="text-[10px] text-slate-400 block font-mono">PHARMACY DISPATCH & MEDICAL LINK</span>
              </div>
            </div>

            {/* REACTIVE SYSTEM DIALOGUE: Shown when Slot 2 doctor issues new diagnostics */}
            {currentPendingRx ? (
              <div className="bg-blue-50 rounded-xl p-3 border border-blue-100 space-y-2.5">
                <div>
                  <div className="flex justify-between items-center text-[10px] text-blue-800 font-bold font-mono">
                    <span>มีใบสั่งยาค้างชำระ ({currentPendingRx.id})</span>
                    <span>สั่งจ่ายโดย: {currentPendingRx.doctorName}</span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-800 mt-1">วินิจฉัยละเอียด: <span className="text-blue-700 italic">"{currentPendingRx.diagnosisText}"</span></p>
                </div>

                <div className="bg-white p-2 rounded-lg border border-blue-100/50 space-y-1.5 max-h-[85px] overflow-y-auto">
                  {currentPendingRx.medicines.map((m, idx) => (
                    <div key={idx} className="flex justify-between items-center text-[11px] border-b border-gray-50 pb-1 last:border-b-0 last:pb-0">
                      <div>
                        <span className="font-bold text-indigo-950">{m.nameTh}</span>
                        <p className="text-[9px] text-gray-500">{m.dosage} - {m.frequency}</p>
                      </div>
                      <span className="font-mono text-gray-500">x{m.quantity} เล่ม/เม็ด</span>
                    </div>
                  ))}
                </div>

                {orderingRx?.id === currentPendingRx.id ? (
                  <form onSubmit={handleOrderPrescription} className="space-y-2 pt-1 border-t border-blue-100/50">
                    <label className="block text-[9px] font-bold text-gray-500">พิมพ์ที่อยู่จัดส่งด่วนปริมณฑล</label>
                    <input
                      id="input-delivery-address"
                      type="text"
                      className="w-full p-2 bg-white border border-gray-200 rounded-lg text-xs"
                      placeholder="ป้อนจุดหมาย หรือคลิกปุ่มด้านขวา"
                      value={rxDeliveryAddress}
                      onChange={(e) => setRxDeliveryAddress(e.target.value)}
                      required
                    />
                    <div className="flex gap-1.5 pt-1">
                      <button
                        id="btn-use-home-addr"
                        type="button"
                        onClick={() => setRxDeliveryAddress(profile?.address || "")}
                        className="px-2 py-1 bg-slate-200 text-slate-800 font-bold text-[9px] rounded hover:bg-slate-300"
                      >
                        ใช้ที่อยู่บ้านเวชระเบียน
                      </button>
                      <button
                        id="btn-submit-order-pharmacy"
                        type="submit"
                        disabled={isOrderingRx}
                        className="flex-1 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] rounded flex items-center justify-center"
                      >
                        {isOrderingRx ? "กำลังตัดเงิน..." : `ยืนยันชำระ ${currentPendingRx.totalAmount} บาท`}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-center justify-between pt-1 border-t border-blue-100/40">
                    <span className="text-[11px] font-mono font-black text-rose-600">{currentPendingRx.totalAmount} THB</span>
                    <button
                      id="btn-initiate-checkout"
                      onClick={() => { setOrderingRx(currentPendingRx); setRxDeliveryAddress(profile?.address || ""); }}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-lg duration-150 shadow-sm"
                    >
                      กดซื้อและสั่งจัดส่งยาเข้าบ้านทันที &rarr;
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-slate-100/60 rounded-2xl p-4 text-center divide-y divide-slate-200/50">
                <div className="pb-3 text-xs text-slate-500 font-medium leading-relaxed">
                  🩺 ปัจจุบันไม่พบคิวใบสั่งยาตกค้าง<br/>
                  <span className="text-[10px] text-gray-400">เมื่อทำนัดพบคุณหมอใน ช่องที่ 2 และได้รับการตรวจวินิจฉัยแล้ว รายการยาของท่านจะปรากฏขึ้นที่นี้แบบอัตโนมัติเพื่อให้ท่านกดยืนยันชำระเงิน</span>
                </div>
                <div className="pt-3 text-[10px] text-gray-400 flex items-center justify-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                  เภสัชกรรมกลางของโรงพยาบาลเปิดตลอด 24 ชั่วโมง
                </div>
              </div>
            )}
          </div>

          <div className="pt-2.5 border-t border-slate-50 flex items-center justify-between text-[11px] text-blue-600 font-bold">
            <span>ประวัติรายการรับยาล่าสุด</span>
            <span className="text-gray-400 pointer-events-none">[ {prescriptions.filter(p => p.status === 'completed').length} รายการ ]</span>
          </div>
        </div>

        {/* SLOT 5 [เช็คโภชนาการตามน้ำหนัก]: BMI calculation & personalized diet meals advice */}
        <div id="slot-5" className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex flex-col justify-between hover:border-slate-200 transition-colors">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-green-50 text-green-600 rounded-xl flex items-center justify-center">
                <Scale size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">ช่องที่ 5: เช็คโภชนาการตามน้ำหนัก</h3>
                <span className="text-[10px] text-slate-400 block font-mono font-bold">BMI & NUTRITION CALCULATOR</span>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 flex items-center justify-between text-xs">
              <div className="w-[45%] space-y-1.5">
                <label className="block text-[10px] font-bold text-gray-400 uppercase font-mono">น้ำหนักตัว (Weight: kg)</label>
                <div className="flex items-center gap-1.5 bg-white border rounded-lg px-2 py-0.5">
                  <input
                    id="input-weight-bmi"
                    type="number"
                    className="w-full text-xs font-mono font-bold text-gray-800"
                    value={weight}
                    onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                  />
                  <span className="text-[10px] text-gray-400">กก.</span>
                </div>
              </div>

              <div className="w-[45%] space-y-1.5">
                <label className="block text-[10px] font-bold text-gray-400 uppercase font-mono">ส่วนสูง (Height: cm)</label>
                <div className="flex items-center gap-1.5 bg-white border rounded-lg px-2 py-0.5">
                  <input
                    id="input-height-bmi"
                    type="number"
                    className="w-full text-xs font-mono font-bold text-gray-800"
                    value={height}
                    onChange={(e) => setHeight(parseFloat(e.target.value) || 0)}
                  />
                  <span className="text-[10px] text-gray-400">ซม.</span>
                </div>
              </div>
            </div>

            {/* Live indicator output */}
            <div className="flex items-end justify-between border-b pb-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-slate-900 font-mono">{dynamicBmi}</span>
                <span className="text-xs font-bold font-mono text-gray-400">BMI</span>
              </div>
              <span className={`text-xs font-black px-2.5 py-1 rounded-full ${
                bmiCat === 'underweight' ? 'bg-amber-100 text-amber-700' :
                bmiCat === 'normal' ? 'bg-emerald-100 text-emerald-700' :
                bmiCat === 'overweight' ? 'bg-orange-100 text-orange-700' :
                'bg-red-100 text-red-700'
              }`}>
                {getBmiDesc(bmiCat).split(" ")[0]}
              </span>
            </div>

            {/* Menu suggestions block */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-gray-400 uppercase block tracking-wider">เมนูแนะนำสารอาหารเพื่อคุณโดยเฉพาะ:</span>
              <div className="space-y-1 text-xs max-h-[85px] overflow-y-auto pr-1">
                {bmiCat === 'underweight' && (
                  <>
                    <p className="text-[11px] text-slate-700 font-semibold">• ข้าวกล้องสะโพกไก่ย่างอบอบสมุนไพรพาวเวอร์ (650 kcal, โปรตีน 42g)</p>
                    <p className="text-[11px] text-slate-700 font-semibold">• สมูทตี้เวย์โปรตีนเนยถั่วผลไม้รวมเพิ่มมวล (450 kcal)</p>
                  </>
                )}
                {bmiCat === 'normal' && (
                  <>
                    <p className="text-[11px] text-slate-700 font-semibold">• แกงส้มผักและกุ้งแม่น้ำ เสิร์ฟพร้อมข้าวหอมมะลิ (380 kcal)</p>
                    <p className="text-[11px] text-slate-700 font-semibold">• อกไก่ผัดขิงแกงอ่อมกะหล่ำปลีเบา (420 kcal)</p>
                  </>
                )}
                {bmiCat === 'overweight' && (
                  <>
                    <p className="text-[11px] text-slate-700 font-semibold">• ผักต้มจิ้มแจ่วอีสานกับไข่ต้มยางมะตูม 2 ฟอง (350 kcal)</p>
                    <p className="text-[11px] text-slate-700 font-semibold">• ยำพริกแกงจืดปลาช่อนย่างสมุนไพร (290 kcal)</p>
                  </>
                )}
                {bmiCat === 'obesity' && (
                  <>
                    <p className="text-[11px] text-slate-700 font-semibold">• สุกี้แห้งอกไก่วุ้นเส้นเน้นบล็อกโคลี่ (310 kcal)</p>
                    <p className="text-[11px] text-slate-700 font-semibold">• ข้าวไรซ์เบอร์รี่ปลากะพงดองนึ่งบ๊วยสไตล์กวางตุ้ง (280 kcal)</p>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex gap-2.5">
            <button
              id="btn-sync-bmi"
              onClick={saveBmiToProfile}
              className="w-full py-2 bg-slate-900 border text-white font-bold text-xs rounded-xl hover:bg-slate-800 duration-150 cursor-pointer text-center"
            >
              บันทึกดัชนีลงโปรไฟล์เวชระเบียน
            </button>
          </div>
        </div>

        {/* SLOT 6 [บริการผู้ป่วยติดเตียง]: Bedridden aid requester, real ambulance monitoring & simulations */}
        <div id="slot-6" className="bg-slate-900 text-white rounded-3xl p-5 shadow-sm overflow-hidden flex flex-col justify-between group hover:brightness-105 duration-200">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 bg-white/10 text-emerald-400 rounded-xl flex items-center justify-center">
                  <Ambulance size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">ช่องที่ 6: บริการผู้ป่วยติดเตียง</h3>
                  <span className="text-[10px] text-indigo-200 block font-mono">HOME CARE & EMERGENCY DISPATCH</span>
                </div>
              </div>
            </div>

            {/* List active bedridden tickets */}
            {homeCares.length > 0 ? (
              <div className="space-y-2">
                <span className="text-[9px] uppercase tracking-wider text-slate-400 font-mono font-bold block">สถานะบริการโฮมแคร์ปัจจุบัน:</span>
                <div className="space-y-1.5 max-h-[105px] overflow-y-auto pr-1">
                  {homeCares.map((ticket) => (
                    <div key={ticket.id} className="bg-slate-800 rounded-xl p-2.5 border border-slate-700/50 flex flex-col justify-between gap-1 text-[11px]">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-emerald-300 truncate">{ticket.patientName}</p>
                          <p className="text-slate-400 text-[10px] truncate">{ticket.symptoms}</p>
                        </div>
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                          ticket.status === 'pending' ? 'bg-amber-500 text-black' :
                          ticket.status === 'dispatched' ? 'bg-blue-500 text-white animate-pulse' :
                          ticket.status === 'arrived' ? 'bg-indigo-500 text-white' :
                          'bg-emerald-500 text-white'
                        }`}>
                          {ticket.status === 'pending' ? 'รอดำเนินการ' :
                           ticket.status === 'dispatched' ? 'กำลังส่งเจ้าหน้าที่' :
                           ticket.status === 'arrived' ? 'ถึงที่หมายแล้ว' : 'เสร็จสมบูรณ์'}
                        </span>
                      </div>
                      
                      {ticket.status !== 'completed' && (
                        <button
                          id={`btn-simulate-${ticket.id}`}
                          onClick={() => handleSimulateStatus(ticket.id, ticket.status)}
                          className="mt-1 text-[9px] font-bold bg-slate-700 hover:bg-slate-600 text-slate-200 py-1 px-2 rounded-lg text-center cursor-pointer"
                        >
                          จำลองอัปเดตตำแหน่งรถพยาบาล 🚑 &rarr;
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">ไม่พบคำร้องขอรับบริการโฮมแคร์ค้างอยู่</p>
            )}

            {/* Quick request form */}
            <form onSubmit={handleRequestHomeCare} className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-750 space-y-2">
              <span className="text-[9px] font-bold text-emerald-300 font-mono block">ส่งรถพยาบาลด่วน / พยาบาลเยี่ยมบ้าน</span>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  id="select-homecare-type"
                  className="p-1 px-1.5 bg-slate-900 text-xs text-white rounded border border-slate-700"
                  value={homeCareService}
                  onChange={(e) => setHomeCareService(e.target.value as any)}
                >
                  <option value="bedridden_care">ดูแลคนชราติดเตียง</option>
                  <option value="ambulance">บริการรถกู้ชีพบาสิค</option>
                  <option value="homecare_nurse">พยาบาลล้างแผลถึงบ้าน</option>
                </select>
                <input
                  id="input-homecare-name"
                  type="text"
                  className="p-1 bg-slate-900 border text-xs text-white rounded border-slate-700"
                  placeholder="ชื่อผู้ป่วยหลัก"
                  value={homeCareName}
                  onChange={(e) => setHomeCareName(e.target.value)}
                />
              </div>
              <input
                id="input-homecare-symptoms"
                type="text"
                className="w-full p-1.5 bg-slate-900 text-xs text-white rounded border border-slate-700"
                placeholder="ระบุความช่วยเหลือเร่งด่วน..."
                value={homeCareSymptoms}
                onChange={(e) => setHomeCareSymptoms(e.target.value)}
                required
              />
              <button
                id="btn-submit-homecare"
                type="submit"
                disabled={submittingHomeCare}
                className="w-full py-1 text-[10px] font-bold bg-emerald-500 text-black hover:bg-emerald-400 rounded duration-150 flex items-center justify-center gap-1"
              >
                {submittingHomeCare ? "โปรดรอ..." : "ส่งเจ้าหน้าที่ไปที่บ้านเดี๋ยวนี้"}
              </button>
            </form>
          </div>

          <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400 mt-2">
            <span>mydoctor HOME SERVICE</span>
            <span>24/7 INTERACTIVE</span>
          </div>
        </div>

      </main>

      {/* FOOTER BAR */}
      <footer className="h-12 bg-white border-t border-slate-200 px-8 flex items-center justify-between text-[11px] font-semibold text-slate-500 flex-shrink-0 z-45">
        <div className="flex space-x-6">
          <span className="flex items-center">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-2"></span>
            ระบบเชื่อมต่อฐานข้อมูลเวชระเบียน mydoctor ปลอดภัยและเรียลไทม์
          </span>
          <span>เวอร์ชันแอป: 2.4.0 (Stable release)</span>
        </div>
        <div className="flex items-center space-x-4">
          <a href="#" className="hover:text-blue-600">พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคลทางการแพทย์ (PDPA / HIPAA)</a>
          <span className="text-slate-300">|</span>
          <span>&copy; 2026 mydoctor Co., Ltd.</span>
        </div>
      </footer>

      {/* FIXED FLOATING AI CHAT WIDGET (AI คุณหมอ - Card-style as requested) */}
      <div className="absolute bottom-16 right-8 flex flex-col items-end space-y-3 z-50">
        
        {/* Chat Widget Panel */}
        <AnimatePresence>
          {isChatOpen && (
            <motion.div
              id="ai-chat-window"
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white p-5 rounded-3xl shadow-2xl border border-blue-100 w-[350px] h-[450px] flex flex-col justify-between overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 flex-shrink-0">
                <div className="flex items-center space-x-2.5">
                  <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-200">
                    <Bot size={20} />
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-800">AI คุณหมอ อัจฉริยะ</h4>
                    <span className="text-[9px] font-mono font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full flex items-center gap-0.5 mt-0.5 leading-none">
                      <span className="w-1 h-1 bg-emerald-500 rounded-full" />
                      GROUNDING ACTIVE
                    </span>
                  </div>
                </div>
                <button
                  id="btn-close-chat"
                  onClick={() => setIsChatOpen(false)}
                  className="p-1 px-1.5 text-gray-400 hover:text-slate-700 hover:bg-slate-100 rounded-full text-xs font-semibold duration-100 pointer-events-auto"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Chat dialogue messages box */}
              <div className="flex-1 overflow-y-auto py-4 space-y-3 px-1">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[85%] ${msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                  >
                    <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === 'user' 
                        ? 'bg-blue-600 text-white rounded-br-none' 
                        : 'bg-slate-100 text-slate-800 rounded-bl-none'
                    }`}>
                      {msg.text}
                    </div>

                    {/* Grounded Web references rendering if provided */}
                    {msg.sender === 'ai' && msg.sources && msg.sources.length > 0 && (
                      <div className="mt-1.5 p-2 bg-blue-50/50 rounded-xl border border-blue-100/40 w-full space-y-1">
                        <span className="text-[8px] font-extrabold text-blue-700 uppercase font-mono block tracking-wider flex items-center gap-1">
                          <BookOpen size={10} />
                          แหล่งข้อมูลทางการแพทย์อ้างอิง:
                        </span>
                        <div className="grid grid-cols-1 gap-1 text-[9px] text-blue-600">
                          {msg.sources.map((src, i) => (
                            <a
                              key={i}
                              href={src.url}
                              target="_blank"
                              rel="noreferrer"
                              className="hover:underline flex items-center gap-1 font-sans font-semibold block truncate"
                            >
                              • {src.title || "เปิดลิงก์ข้อมูลความรู้"}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <span className="text-[9px] text-gray-400 mt-0.5 font-mono">{msg.timestamp}</span>
                  </div>
                ))}

                {isPendingAi && (
                  <div className="flex flex-col items-start gap-1 max-w-[85%]">
                    <div className="bg-slate-100 text-slate-500 font-medium text-xs leading-relaxed p-3 rounded-2xl rounded-bl-none flex items-center gap-2">
                      <Loader2 size={12} className="animate-spin text-blue-600" />
                      คุณหมอกำลังวิเคราะห์อาการและค้นหาข้อมูลอ้างอิง...
                    </div>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Chat Input */}
              <div className="flex-shrink-0 pt-3 border-t border-gray-100 flex items-center gap-2">
                <input
                  id="chat-input-text"
                  type="text"
                  placeholder="พิมพ์ถ้อยคำ เช่น เจ็บ แน่นหน้าอก, เมนูความสูง..."
                  className="flex-1 text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={chatMessageInput}
                  onChange={(e) => setChatMessageInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleSendChatMessage(); }}
                  disabled={isPendingAi}
                />
                <button
                  id="btn-send-message"
                  onClick={handleSendChatMessage}
                  disabled={!chatMessageInput.trim() || isPendingAi}
                  className="p-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl shadow-md duration-150 cursor-pointer"
                >
                  <Send size={15} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Toggle Button */}
        <button
          id="btn-toggle-chatbot"
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="w-14 h-14 bg-blue-600 rounded-2xl shadow-xl flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-transform duration-100 cursor-pointer border border-blue-500/20"
        >
          {isChatOpen ? <X size={26} /> : <Bot size={28} className="animate-pulse" />}
        </button>
      </div>

    </div>
  );
}


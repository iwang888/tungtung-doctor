import { useState } from "react";
import { motion } from "motion/react";
import { MapPin, Globe, Edit3, Check, Loader2, Compass } from "lucide-react";
import { UserProfile } from "../types";

interface CardLocationProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
}

export default function CardLocation({ profile, onUpdateProfile }: CardLocationProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [address, setAddress] = useState(profile.address);
  const [province, setProvince] = useState(profile.province);
  const [lat, setLat] = useState(profile.latitude?.toString() || "");
  const [lng, setLng] = useState(profile.longitude?.toString() || "");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address,
          province,
          latitude: parseFloat(lat) || profile.latitude,
          longitude: parseFloat(lng) || profile.longitude,
        }),
      });
      if (response.ok) {
        const data = await response.json();
        onUpdateProfile(data);
        setIsEditing(false);
      }
    } catch (err) {
      console.error("Failed to update profile location", err);
    } finally {
      setIsSaving(false);
    }
  };

  // Simulate grabbing user GPS location
  const handleGPSLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLat(position.coords.latitude.toFixed(6));
          setLng(position.coords.longitude.toFixed(6));
        },
        (error) => {
          console.warn("Geolocation issue", error);
          // Standard mock coordinate helper (central Bangkok)
          setLat("13.7563");
          setLng("100.5018");
        }
      );
    } else {
      setLat("13.7563");
      setLng("100.5018");
    }
  };

  return (
    <div id="card-location" className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden h-full flex flex-col justify-between">
      {/* Header section */}
      <div className="p-5 border-b border-gray-50 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600">
            <MapPin size={20} />
          </div>
          <div>
            <h3 className="text-sm font-sans font-semibold text-gray-800">ช่องที่ 1: สถานที่อยู่อาศัย</h3>
            <span className="text-[10px] text-gray-400 font-mono block">GPS COORDINATES & HOME PROFILE</span>
          </div>
        </div>
        
        <button
          id="btn-edit-location"
          onClick={() => setIsEditing(!isEditing)}
          className="text-xs text-gray-500 hover:text-slate-800 duration-150 flex items-center gap-1 bg-white border border-gray-100 px-2.5 py-1 rounded-lg"
        >
          {isEditing ? "ยกเลิก" : (
            <>
              <Edit3 size={12} />
              <span>แก้ไขสถานที่</span>
            </>
          )}
        </button>
      </div>

      {/* Main detail panel */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        {isEditing ? (
          <div className="space-y-3 pt-1">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase font-mono mb-1">
                ที่อยู่โดยละเอียดและซอยถนนอาศัยจริง
              </label>
              <textarea
                id="edit-address"
                className="w-full p-2.5 text-xs text-gray-700 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-orange-500 max-h-16"
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase font-mono mb-1">
                  ละติจูด (Lat)
                </label>
                <input
                  id="edit-lat"
                  type="number"
                  step="any"
                  className="w-full px-2 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500 font-mono"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase font-mono mb-1">
                  ลองจิจูด (Lng)
                </label>
                <input
                  id="edit-lng"
                  type="number"
                  step="any"
                  className="w-full px-2 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500 font-mono"
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-2 pt-1.5 justify-between">
              <button
                id="btn-gps-simulate"
                type="button"
                onClick={handleGPSLocation}
                className="flex items-center gap-1 px-3 py-1.5 text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg duration-150 border border-transparent"
              >
                <Compass size={12} />
                <span>จำลองจากพิกัดจริง</span>
              </button>

              <button
                id="btn-save-location"
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-1 px-4 py-1.5 text-[11.5px] font-semibold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-50 rounded-lg duration-150"
              >
                {isSaving ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : (
                  <Check size={12} />
                )}
                <span>บันทึกที่ตั้ง</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3.5">
            {/* Display static address */}
            <div className="space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-gray-400 font-mono font-bold block">ที่อยู่อาศัยในการจัดส่งยา</span>
              <p className="text-xs text-gray-700 leading-relaxed font-sans font-medium">
                {profile.address || "ยังไม่ได้บันทึกกรุณาระบุที่ตั้งที่ถูกต้อง"}
              </p>
            </div>

            {/* Display Coordinates (Lat/Lng) badges */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100/50 flex flex-col justify-between">
                <span className="text-[9px] text-gray-400 font-bold uppercase font-mono tracking-wider">LATITUDE (พิกัดเหนือ)</span>
                <span className="text-xs font-mono font-bold text-gray-800 mt-1 flex items-center gap-1">
                  <Globe size={11} className="text-orange-500" />
                  {profile.latitude?.toFixed(6) || "N/A"}
                </span>
              </div>
              <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100/50 flex flex-col justify-between">
                <span className="text-[9px] text-gray-400 font-bold uppercase font-mono tracking-wider">LONGITUDE (พิกัดตะวันออก)</span>
                <span className="text-xs font-mono font-bold text-gray-800 mt-1 flex items-center gap-1">
                  <Globe size={11} className="text-orange-500" />
                  {profile.longitude?.toFixed(6) || "N/A"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Static Map Render Overlay */}
        <div className="relative h-28 w-full bg-slate-100 rounded-xl border border-gray-100 overflow-hidden mt-2">
          {/* Mock Hospital Vector Grid */}
          <div className="absolute inset-0 bg-[#f4f3f0] bg-[radial-gradient(#e5e7eb_1px,_transparent_1px)] bg-[size:10px_10px] flex items-center justify-center">
            {/* Grid graphic resembling location layout */}
            <div className="absolute top-8 left-12 w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping" />
            <div className="absolute top-8 left-12 w-1.5 h-1.5 bg-rose-500 rounded-full" />
            <div className="absolute bottom-6 right-16 w-2 h-2 bg-slate-400 rounded-full" />
            <div className="absolute top-4 right-10 w-1.5 h-1.5 bg-slate-400 rounded-full" />
            {/* Main user pin */}
            <motion.div 
              animate={{ y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="z-10 flex flex-col items-center"
            >
              <MapPin size={28} className="text-orange-600 drop-shadow-md" />
              <span className="text-[9px] font-sans font-bold bg-white text-gray-700 border border-gray-200 px-2.5 py-0.5 rounded-full drop-shadow-xs mt-0.5 whitespace-nowrap">
                บ้านเวชระเบียนของท่าน
              </span>
            </motion.div>
          </div>
          {/* Mini overlay indicator flag */}
          <div className="absolute bottom-2 left-2 bg-slate-900/85 backdrop-blur-xs text-[9px] text-orange-200 font-mono py-0.5 px-2 rounded-md">
            MAPPING RADAR ACTIVE
          </div>
        </div>
      </div>
    </div>
  );
}

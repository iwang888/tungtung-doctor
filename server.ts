import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dns from "dns";

// Set standard localhost resolution
dns.setDefaultResultOrder("ipv4first");

const app = express();
const PORT = 3000;

app.use(express.json());

// --- IN-MEMORY DATABASE (Demonstrates the schema in real action) ---

// Patient Profile Node
let userProfile = {
  id: "user-999",
  nationalId: "1-1009-01234-56-7",
  fullName: "สมเกียรติ สุขใจดี",
  phone: "081-234-5678",
  address: "99/1 ซอยสุขุมวิท 23 แขวงคลองเตยเหนือ เขตวัฒนา กรุงเทพฯ 10110",
  province: "กรุงเทพมหานคร",
  latitude: 13.736717,  // Near Sukhumvit main office
  longitude: 100.560416,
  verifiedFace: true,   // Biometric facial scan confirmation
  weight: 72,
  height: 175,
  bmi: 23.5,
  bmiCategory: "overweight", // BMI categories: underweight, normal, overweight, obesity
  updatedAt: new Date().toISOString()
};

// Initial Bedridden / Home care requests
let homeCareRequests = [
  {
    id: "req-001",
    patientId: "user-999",
    patientName: "นาย สมจิตต์ สุขใจดี (ผู้ป่วยติดเตียงหลัก)",
    serviceType: "bedridden_care",
    phone: "081-234-5678",
    address: "99/1 ซอยสุขุมวิท 23 แขวงคลองเตยเหนือ เขตวัฒนา กรุงเทพฯ 10110",
    symptoms: "ผู้ป่วยติดเตียงอายุ 82 ปี มีแผลกดทับที่บริเวณสะโพก ต้องการพยาบาลเข้ามาช่วยประเมิน ทำแผล และเปลี่ยนสายปัสสาวะ",
    status: "dispatched",
    requestedAt: "2026-06-06T10:00:00.000Z"
  }
];

// Initial Prescriptions
let prescriptions = [
  {
    id: "pres-801",
    appointmentId: "appt-301",
    patientId: "user-999",
    doctorName: "นพ. วิชัย เกียรติเกริกไกร",
    departmentTh: "แผนกอายุรกรรมทั่วไป",
    diagnosedDate: "2026-06-05 14:30",
    symptoms: "ปวดศีรษะต่อเนื่อง มีไข้ต่ำๆ อ่อนเพลีย",
    diagnosisText: "ไข้หวัดจากการเปลี่ยนแปลงของสภาพอากาศ พักผ่อนไม่เพียงพอ",
    status: "completed", // pending, ordered, completed
    medicines: [
      {
        medicineId: "med-paracetamol",
        nameTh: "ยาพาราเซตามอล (500 มก.)",
        nameEn: "Paracetamol (500mg)",
        dosage: "1-2 เม็ด",
        frequency: "หลังอาหาร ทุก 4-6 ชั่วโมง เมื่อมีไข้หรือปวด",
        quantity: 10,
        pricePerUnit: 2,
        totalPrice: 20
      },
      {
        medicineId: "med-cetirizine",
        nameTh: "ยาเซทิริซีน (10 มก.)",
        nameEn: "Cetirizine (10mg)",
        dosage: "1 เม็ด",
        frequency: "หลังอาหารเย็น หรือก่อนนอน",
        quantity: 10,
        pricePerUnit: 4,
        totalPrice: 40
      }
    ],
    totalAmount: 60,
    shippingAddress: "99/1 ซอยสุขุมวิท 23 แขวงคลองเตยเหนือ เขตวัฒนา กรุงเทพฯ 10110",
    orderedAt: "2026-06-05T15:00:00.000Z"
  }
];

// Hospital Partner Coordinates (Base for distance calculation)
const PARTNERS = [
  {
    id: "hosp-main",
    nameTh: "โรงพยาบาลเอกชน mydoctor (สาขาใหญ่ สุขุมวิท)",
    nameEn: "mydoctor Private Hospital (Main Sukhumvit)",
    address: "123 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพมหานคร 10110",
    phone: "02-111-2222",
    latitude: 13.7319,
    longitude: 100.5694,
    isMainBranch: true
  },
  {
    id: "hosp-rama9",
    nameTh: "โรงพยาบาลพันธมิตร mydoctor (พระราม 9)",
    nameEn: "mydoctor Partner Hospital (Rama 9)",
    address: "99 ถนนพระราม 9 แขวงบางกะปิ เขตห้วยขวาง กรุงเทพมหานคร 10110",
    phone: "02-222-3333",
    latitude: 13.7541,
    longitude: 100.5752,
    isMainBranch: false
  },
  {
    id: "hosp-ladprao",
    nameTh: "โรงพยาบาลพันธมิตร mydoctor (ลาดพร้าว)",
    nameEn: "mydoctor Partner Hospital (Ladprao)",
    address: "155 ถนนลาดพร้าว แขวงจอมพล เขตจตุจักร กรุงเทพมหานคร 10900",
    phone: "02-333-4444",
    latitude: 13.8052,
    longitude: 100.5739,
    isMainBranch: false
  },
  {
    id: "hosp-pinklao",
    nameTh: "โรงพยาบาลพันธมิตร mydoctor (ปิ่นเกล้า)",
    nameEn: "mydoctor Partner Hospital (Pinklao)",
    address: "45 ถนนบรมราชชนนี แขวงอรุณอมรินทร์ เขตบางกอกน้อย กรุงเทพมหานคร 10700",
    phone: "02-444-5555",
    latitude: 13.7781,
    longitude: 100.4795,
    isMainBranch: false
  },
  {
    id: "hosp-bangna",
    nameTh: "โรงพยาบาลพันธมิตร mydoctor (บางนา-ตราด)",
    nameEn: "mydoctor Partner Hospital (Bangna)",
    address: "109 ถนนเทพรัตน แขวงบางนา เขตบางนา กรุงเทพมหานคร 10260",
    phone: "02-555-6666",
    latitude: 13.6687,
    longitude: 100.6695,
    isMainBranch: false
  }
];

// Helper to calculate Haversine Distance (Proximity Search)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
}

// Lazy Gemini API client initializer to prevent system load crashes
let aiClient: GoogleGenAI | null = null;
function getGeminiAI() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is not defined.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// --- API ENDPOINTS ---

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", mode: process.env.NODE_ENV, time: new Date().toISOString() });
});

// GET Profile
app.get("/api/profile", (req, res) => {
  res.json(userProfile);
});

// POST Profile (Save/Amend Profile)
app.post("/api/profile", (req, res) => {
  const { nationalId, fullName, phone, address, province, latitude, longitude, verifiedFace, weight, height } = req.body;
  
  if (nationalId) userProfile.nationalId = nationalId;
  if (fullName) userProfile.fullName = fullName;
  if (phone) userProfile.phone = phone;
  if (address) userProfile.address = address;
  if (province) userProfile.province = province;
  if (latitude !== undefined) userProfile.latitude = parseFloat(latitude);
  if (longitude !== undefined) userProfile.longitude = parseFloat(longitude);
  if (verifiedFace !== undefined) userProfile.verifiedFace = verifiedFace;
  
  if (weight !== undefined) userProfile.weight = parseFloat(weight);
  if (height !== undefined) userProfile.height = parseFloat(height);
  
  // Calculate BMI dynamically
  if (userProfile.weight && userProfile.height) {
    const heightMeters = userProfile.height / 100;
    userProfile.bmi = parseFloat((userProfile.weight / (heightMeters * heightMeters)).toFixed(1));
    
    // Classify
    if (userProfile.bmi < 18.5) {
      userProfile.bmiCategory = "underweight";
    } else if (userProfile.bmi >= 18.5 && userProfile.bmi < 23.0) {
      userProfile.bmiCategory = "normal";
    } else if (userProfile.bmi >= 23.0 && userProfile.bmi < 25.0) {
      userProfile.bmiCategory = "overweight";
    } else {
      userProfile.bmiCategory = "obesity";
    }
  }

  userProfile.updatedAt = new Date().toISOString();
  res.json(userProfile);
});

// GET Close Hospitals (Card 3: Calculations dynamically based on user coordinate map profile)
app.get("/api/hospitals", (req, res) => {
  const { lat, lng } = req.query;
  const userLat = lat ? parseFloat(lat as string) : userProfile.latitude;
  const userLng = lng ? parseFloat(lng as string) : userProfile.longitude;
  
  const mapped = PARTNERS.map(hosp => {
    const distanceKm = calculateDistance(userLat, userLng, hosp.latitude, hosp.longitude);
    return {
      ...hosp,
      distanceKm
    };
  }).sort((a, b) => a.distanceKm - b.distanceKm);
  
  res.json(mapped);
});

// GET Prescriptions (Card 4)
app.get("/api/prescriptions", (req, res) => {
  res.json(prescriptions);
});

// POST Prescriptions (Patient clicking order on Card 4)
app.post("/api/prescriptions/order", (req, res) => {
  const { prescriptionId, shippingAddress } = req.body;
  const rx = prescriptions.find(p => p.id === prescriptionId);
  if (!rx) {
    return res.status(404).json({ error: "ไม่พบใบสั่งยาดังกล่าว" });
  }

  rx.status = "ordered";
  rx.shippingAddress = shippingAddress || userProfile.address;
  rx.orderedAt = new Date().toISOString();
  
  res.json({ success: true, prescription: rx });
});

// POST Appointment (Card 2: Doctor bookings)
// Special feature: Creating appointment triggers a diagnostics and creates a dynamic prescription
// which links Card 2 & Card 4 together instantly!
app.post("/api/appointments", (req, res) => {
  const { departmentId, doctorName, departmentTh, symptoms, reason } = req.body;
  
  const formattedDate = new Date().toISOString().slice(0, 10);
  const time = new Date().toLocaleTimeString("th-TH", { hour: '2-digit', minute: '2-digit' });
  
  // Create a randomized diagnosis and medications based on department to link Cards 2 and 4
  const randomRxId = "pres-" + Math.floor(Math.random() * 900 + 100);
  let medList: any[] = [];
  let diagnosisText = "";

  if (departmentId === "dept-gen") {
    diagnosisText = `อาการเกร็งกล้ามเนื้อ หรือความเครียดทางระบบประสาทจากการทำงานหนัก`;
    medList = [
      {
        medicineId: "med-paracetamol",
        nameTh: "ยาพาราเซตามอล (500 มก.)",
        nameEn: "Paracetamol (500mg)",
        dosage: "1 เม็ด",
        frequency: "หลังอาหาร 3 มื้อ และก่อนนอนเมื่อมีอาการปวด",
        quantity: 20,
        pricePerUnit: 2,
        totalPrice: 40
      },
      {
        medicineId: "med-cetirizine",
        nameTh: "ยาเซทิริซีน (10 มก.)",
        nameEn: "Cetirizine (10mg)",
        dosage: "1 เม็ด",
        frequency: "หลังอาหารเย็น หรือก่อนนอน",
        quantity: 10,
        pricePerUnit: 4,
        totalPrice: 40
      }
    ];
  } else if (departmentId === "dept-cardio") {
    diagnosisText = `ภาวะความดันโลหิตสูงและคอเลสเตอรอลผิดปกติในหลอดเลือดเบื้องต้น`;
    medList = [
      {
        medicineId: "med-losartan",
        nameTh: "ยาลอซาร์แทน (50 มก.)",
        nameEn: "Losartan (50mg)",
        dosage: "1 เม็ด",
        frequency: "หลังอาหารเช้าทุกวันทันที",
        quantity: 30,
        pricePerUnit: 15,
        totalPrice: 450
      },
      {
        medicineId: "med-atorvastatin",
        nameTh: "ยาอะทอร์วาสแตติน (20 มก.)",
        nameEn: "Atorvastatin (20mg)",
        dosage: "1 เม็ด",
        frequency: "ก่อนนอนทันที",
        quantity: 30,
        pricePerUnit: 25,
        totalPrice: 750
      }
    ];
  } else {
    diagnosisText = `การอักเสบระดับเฉียบพลันบริเวณกล้ามเนื้อ หรือเนื้อเยื่อเกี่ยวพันทั่วไป`;
    medList = [
      {
        medicineId: "med-paracetamol",
        nameTh: "ยาพาราเซตามอล (500 มก.)",
        nameEn: "Paracetamol (500mg)",
        dosage: "1 เม็ด",
        frequency: "หลังอาหาร 3 มื้อ",
        quantity: 10,
        pricePerUnit: 2,
        totalPrice: 20
      }
    ];
  }

  const totalAmount = medList.reduce((acc, current) => acc + current.totalPrice, 0);

  const newPrescription = {
    id: randomRxId,
    appointmentId: "appt-" + Math.floor(Math.random() * 1000),
    patientId: userProfile.id,
    doctorName: doctorName || "นพ. วิชัย เกียรติเกริกไกร",
    departmentTh: departmentTh || "แผนกอายุรกรรมทั่วไป",
    diagnosedDate: `${formattedDate} ${time}`,
    symptoms: symptoms || reason || "รู้สึกเมื่อยล้า คลื่นไส้ มีตึงบริเวณคอบ่าไหล่",
    diagnosisText: diagnosisText,
    status: "pending" as const,
    medicines: medList,
    totalAmount: totalAmount,
    shippingAddress: userProfile.address,
    orderedAt: ""
  };

  // Push to local DB
  prescriptions.unshift(newPrescription);

  res.json({
    success: true,
    prescription: newPrescription,
    message: "การพบแพทย์และประเมินโรคออนไลน์เสร็จสมบูรณ์ ระบบสร้างใบวินิจฉัยและใบสั่งยาเพื่อส่งไปยังแผนกสั่งยาออนไลน์แล้ว"
  });
});

// GET Home Care requests
app.get("/api/bedridden", (req, res) => {
  res.json(homeCareRequests);
});

// POST Home Care/Aids Service (Card 6)
app.post("/api/bedridden", (req, res) => {
  const { serviceType, patientName, symptoms, phone, address } = req.body;
  if (!serviceType || !symptoms) {
    return res.status(400).json({ error: "โปรดป้อนรายละเอียดบริการและอาการป่วย" });
  }

  const newTicket = {
    id: "req-" + Math.floor(Math.random() * 900 + 100),
    patientId: userProfile.id,
    patientName: patientName || userProfile.fullName,
    serviceType: serviceType, // ambulance, homecare_nurse, bedridden_care
    phone: phone || userProfile.phone,
    address: address || userProfile.address,
    symptoms: symptoms,
    status: "pending" as const,
    requestedAt: new Date().toISOString()
  };

  homeCareRequests.unshift(newTicket);
  res.json({ success: true, ticket: newTicket });
});

// POLLING / ACTIONS for hospital emergency simulation
app.post("/api/bedridden/simulate-status", (req, res) => {
  const { ticketId, nextStatus } = req.body;
  const ticket = homeCareRequests.find(t => t.id === ticketId);
  if (ticket) {
    ticket.status = nextStatus || "dispatched";
    return res.json({ success: true, ticket });
  }
  res.status(404).json({ error: "Ticket not found" });
});

// POST AI Chat Consultant Endpoint with Google Search Grounding (AI คุณหมอ)
app.post("/api/chat", async (req, res) => {
  const { message, chatHistory } = req.body;
  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  try {
    const ai = getGeminiAI();

    // Setup conversational prompt, medical directives
    const systemInstruction = 
      "คุณคือบอทสุขภาพอัจฉริยะ 'AI คุณหมอ' ของโรงพยาบาลเอกชน mydoctor " +
      "หน้าที่คุณคือให้ข้อมูลและประเมินอาการป่วยเบื้องต้นแก่ผู้ป่วยอย่างสุภาพ อ่อนน้อม ใส่ใจ (empathy) และให้ความเป็นมืออาชีพ " +
      "ข้อมูลทั้งหมดที่คุณตอบต้องเป็นความจริงและมีหลักวิทยาศาสตร์การแพทย์อ้างอิง " +
      "โดยระบบได้เปิดใช้งานเครื่องมือ Google Search Grounding เพื่อให้คุณค้นหาข้อมูลล่าสุดจากอินเทอร์เน็ต " +
      "โปรดจัดลำดับความรู้ที่น่าเชื่อถือ อธิบายอย่างเข้าใจง่ายเป็นภาษาไทย " +
      "ความปลอดภัยเป็นสิ่งสำคัญที่สุด: อย่าเพิ่งระบุวินิจฉัยที่รุนแรงเกินจริง แต่คอยแยกแยะอาการฉุกเฉินระดับอันตราย " +
      "และ 'กฎเหล็กสูงสุด': ทุกคำตอบที่คุณส่งให้ผู้ใช้ จะต้องลงท้ายด้วยการแนะนำให้ผู้เข้าปรึกษาแพทย์ผู้เชี่ยวชาญ คลินิก หรือโรงพยาบาลหลัก (เช่น เครือข่าย mydoctor) เพื่อทำการตรวจประเมินร่างกายและแล็บ (Laboratory) อย่างเป็นทางการด้วยความสุภาพ อบอุ่น เสมอ!";

    // Generate response with grounding
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: message,
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }]
      }
    });

    const replyText = response.text || "ขออภัยด้วยครับคุณผู้ไข้ ขณะนี้ระบบขัดข้องทางเทคนิคเล็กน้อย โปรดรักษาสุขภาพและปรึกษาแพทย์ผู้เชี่ยวชาญได้ครับ";

    // Extract search grounding metadata
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources: Array<{ title: string; url: string }> = [];

    if (groundingChunks && Array.isArray(groundingChunks)) {
      groundingChunks.forEach(chunk => {
        if (chunk.web && chunk.web.uri && chunk.web.title) {
          sources.push({
            title: chunk.web.title,
            url: chunk.web.uri
          });
        }
      });
    }

    // Limit to top 4 unique sources
    const uniqueSources = Array.from(new Map(sources.map(item => [item.url, item])).values()).slice(0, 4);

    res.json({
      reply: replyText,
      sources: uniqueSources
    });
  } catch (error: any) {
    console.error("Gemini API Error in /api/chat:", error);
    // Provide a graceful explanation fallback that implements safety
    res.json({
      reply: `สวัสดีครับ ผม 'AI คุณหมอ' จากเครือข่าย mydoctor ครับ ขออภัยอย่างสูงเนื่องจากช่องสัญญาณเชื่อมต่อระบบปัญญาประดิษฐ์ทางการแพทย์เกิดเหตุขัดข้องชั่วคราว (${error.message || "Network Timeout"}) อย่างไรก็ตาม จากอาการเบื้องต้นที่คุณพิมพ์เข้ามา โปรดดูแลรักษาร่างกายให้อบอุ่น ดื่มน้ำสะอาดให้เพียงพอ และผมขอแนะนำเป็นอย่างยิ่งให้เข้าไปที่แผนกตรวจโรคของโรงพยาบาล mydoctor เพื่อให้ผู้เชี่ยวชาญได้ใช้เครื่องมือแพทย์วินิจฉัยอย่างละเอียดรอบคอบและปลอดภัยที่สุดครับ`,
      sources: []
    });
  }
});

// --- VITE MIDDLEWARE SETUP ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`mydoctor Full-Stack Server running on port ${PORT}`);
  });
}

startServer();

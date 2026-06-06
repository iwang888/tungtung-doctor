import { MedicalDepartment, Doctor, HospitalPartner, Medicine } from './types';

export const DEPARTMENTS: MedicalDepartment[] = [
  {
    id: 'dept-gen',
    nameTh: 'แผนกอายุรกรรมทั่วไป',
    nameEn: 'General Medicine',
    descriptionTh: 'ตรวจวินิจฉัยและรักษาโรคทั่วไป ไข้หวัด เบาหวาน ความดันโลหิต และการตรวจคัดกรองสุขภาพ',
    icon: 'Stethoscope',
    doctorsCount: 4
  },
  {
    id: 'dept-cardio',
    nameTh: 'แผนกโรคหัวใจ',
    nameEn: 'Cardiology Department',
    descriptionTh: 'วินิจฉัยและรักษาความผิดปกติของระบบหัวใจ สัญญาณเตือนเจ็บแน่นหน้าอก และภาวะหลอดเลือดหัวใจ',
    icon: 'HeartPulse',
    doctorsCount: 3
  },
  {
    id: 'dept-ped',
    nameTh: 'แผนกกุมารเวชกรรม',
    nameEn: 'Pediatrics Department',
    descriptionTh: 'การดูแลรักษาสุขภาพ พัฒนาการ และวัคซีนสำหรับทารกและเด็กอย่างรอบด้าน',
    icon: 'Baby',
    doctorsCount: 3
  },
  {
    id: 'dept-ortho',
    nameTh: 'แผนกกระดูกและข้อ',
    nameEn: 'Orthopedics Department',
    descriptionTh: 'รักษาอาการปวดทางระบบกระดูก ข้อต่อ กล้ามเนื้อ และการบาดเจ็บจากการเล่นกีฬาหรืออุบัติเหตุ',
    icon: 'Activity',
    doctorsCount: 3
  },
  {
    id: 'dept-ger',
    nameTh: 'แผนกรักษาสุขภาพผู้สูงอายุ',
    nameEn: 'Geriatric Medicine',
    descriptionTh: 'บริการดูแลสุขภาพผู้สูงอายุแบบองค์รวม วางแผนรักษาโรคเรื้อรัง และภาวะเสื่อมตามวัย',
    icon: 'Users',
    doctorsCount: 2
  },
  {
    id: 'dept-emerg',
    nameTh: 'แผนกฉุกเฉินและอุบัติเหตุ',
    nameEn: 'Emergency & Trauma Care',
    descriptionTh: 'บริการช่วยเหลือฉุกเฉินตลอด 24 ชั่วโมง พร้อมทหารเสนารักษ์และรถพยาบาลกู้ชีพขั้นสูง',
    icon: 'Flame',
    doctorsCount: 5
  }
];

export const DOCTORS: Doctor[] = [
  {
    id: 'doc-md-01',
    nameTh: 'นพ. วิชัย เกียรติเกริกไกร',
    nameEn: 'Dr. Wichai Kiatkirkkrai',
    title: 'แพทย์ผู้เชี่ยวชาญอายุรกรรมทั่วไปและต่อมไร้ท่อ',
    departmentId: 'dept-gen',
    availability: 'จันทร์ - ศุกร์ (09:00 - 16:00)',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=260&auto=format&fit=crop',
    phone: '02-111-2222 ต่อ 101'
  },
  {
    id: 'doc-md-02',
    nameTh: 'พญ. พรทิพย์ สวัสดิ์มงคล',
    nameEn: 'Dr. Pornthip Sawadmongkol',
    title: 'แพทย์ผู้วินิจฉัยเบาหวานและไขมันในเลือดสูง',
    departmentId: 'dept-gen',
    availability: 'พุธ - อาทิตย์ (10:00 - 18:00)',
    image: 'https://images.unsplash.com/photo-1594824813573-246434e33963?q=80&w=260&auto=format&fit=crop',
    phone: '02-111-2222 ต่อ 102'
  },
  {
    id: 'doc-cardio-01',
    nameTh: 'นพ. สมชาย มานะดี',
    nameEn: 'Dr. Somchai Manadee',
    title: 'ศัลยแพทย์หัวใจและหลอดเลือดหัวใจตีบ',
    departmentId: 'dept-cardio',
    availability: 'อังคาร, พฤหัสบดี (13:00 - 17:00)',
    image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?q=80&w=260&auto=format&fit=crop',
    phone: '02-111-2222 ต่อ 201'
  },
  {
    id: 'doc-ortho-01',
    nameTh: 'นพ. ธนา อัครเดชาภพ',
    nameEn: 'Dr. Thana Akharadechapop',
    title: 'แพทย์ผู้เชี่ยวชาญผ่าตัดข้อเข่าและกระดูกสันหลัง',
    departmentId: 'dept-ortho',
    availability: 'จันทร์, พุธ, เสาร์ (09:00 - 15:00)',
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=260&auto=format&fit=crop',
    phone: '02-111-2222 ต่อ 301'
  },
  {
    id: 'doc-ped-01',
    nameTh: 'พญ. ณิชา อารีย์วงศา',
    nameEn: 'Dr. Nicha Areewongsa',
    title: 'กุมารแพทย์ผู้เชี่ยวชาญโรคภูมิแพ้และพัฒนาการทางสมองเด็ก',
    departmentId: 'dept-ped',
    availability: 'อังคาร, ศุกร์, อาทิตย์ (09:30 - 16:30)',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=260&auto=format&fit=crop',
    phone: '02-111-2222 ต่อ 401'
  },
  {
    id: 'doc-ger-01',
    nameTh: 'พญ. นงนุช รักวิจิตร',
    nameEn: 'Dr. Nongnuch Rakwijit',
    title: 'อายุรแพทย์โรคผู้สูงอายุและเวชศาสตร์ฟื้นฟู',
    departmentId: 'dept-ger',
    availability: 'พุธ, ศุกร์, เสาร์ (08:30 - 12:00, 13:00 - 16:00)',
    image: 'https://images.unsplash.com/photo-1614608682850-e0d6ed316d47?q=80&w=260&auto=format&fit=crop',
    phone: '02-111-2222 ต่อ 501'
  }
];

export const PARTNERS: HospitalPartner[] = [
  {
    id: 'hosp-main',
    nameTh: 'โรงพยาบาลเอกชน mydoctor (สาขาใหญ่ สุขุมวิท)',
    nameEn: 'mydoctor Private Hospital (Main Sukhumvit)',
    address: '123 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพมหานคร 10110',
    phone: '02-111-2222',
    latitude: 13.7319,
    longitude: 100.5694,
    isMainBranch: true
  },
  {
    id: 'hosp-rama9',
    nameTh: 'โรงพยาบาลพันธมิตร mydoctor (พระราม 9)',
    nameEn: 'mydoctor Partner Hospital (Rama 9)',
    address: '99 ถนนพระราม 9 แขวงบางกะปิ เขตห้วยขวาง กรุงเทพมหานคร 10310',
    phone: '02-222-3333',
    latitude: 13.7541,
    longitude: 100.5752,
    isMainBranch: false
  },
  {
    id: 'hosp-ladprao',
    nameTh: 'โรงพยาบาลพันธมิตร mydoctor (ลาดพร้าว)',
    nameEn: 'mydoctor Partner Hospital (Ladprao)',
    address: '155 ถนนลาดพร้าว แขวงจอมพล เขตจตุจักร กรุงเทพมหานคร 10900',
    phone: '02-333-4444',
    latitude: 13.8052,
    longitude: 100.5739,
    isMainBranch: false
  },
  {
    id: 'hosp-pinklao',
    nameTh: 'โรงพยาบาลพันธมิตร mydoctor (ปิ่นเกล้า)',
    nameEn: 'mydoctor Partner Hospital (Pinklao)',
    address: '45 ถนนบรมราชชนนี แขวงอรุณอมรินทร์ เขตบางกอกน้อย กรุงเทพมหานคร 10700',
    phone: '02-444-5555',
    latitude: 13.7781,
    longitude: 100.4795,
    isMainBranch: false
  },
  {
    id: 'hosp-bangna',
    nameTh: 'โรงพยาบาลพันธมิตร mydoctor (บางนา-ตราด)',
    nameEn: 'mydoctor Partner Hospital (Bangna)',
    address: '109 ถนนเทพรัตน แขวงบางนา เขตบางนา กรุงเทพมหานคร 10260',
    phone: '02-555-6666',
    latitude: 13.6687,
    longitude: 100.6695,
    isMainBranch: false
  }
];

export const MEDICINES: Medicine[] = [
  {
    id: 'med-paracetamol',
    nameTh: 'ยาพาราเซตามอล (500 มก.)',
    nameEn: 'Paracetamol (500mg)',
    genericName: 'Paracetamol',
    category: 'ยาแก้ปวดและลดไข้',
    pricePerUnit: 2,
    unit: 'เม็ด',
    instructions: 'รับประทานครั้งละ 1-2 เม็ด ทุก 4-6 ชั่วโมง เมื่อมีอาการไข้หรือปวด ไม่ควรรับประทานเกินวันละ 8 เม็ด',
    description: 'ยาลดไข้ บรรเทาอาการปวดหัว และปวดกล้ามเนื้อระยะเฉียบพลัน ปลอดภัยสำหรับหญิงตั้งครรภ์ภายใต้คำแนะนำของแพทย์'
  },
  {
    id: 'med-amoxicillin',
    nameTh: 'ยาอะม็อกซีซิลลิน (500 มก.)',
    nameEn: 'Amoxicillin (500mg)',
    genericName: 'Amoxicillin Trihydrate',
    category: 'ยาปฏิชีวนะ',
    pricePerUnit: 12,
    unit: 'แคปซูล',
    instructions: 'รับประทานครั้งละ 1 เม็ด วันละ 3 ครั้ง หลังอาหาร เช้า-กลางวัน-เย็น ต้องรับประทานติดต่อกันจนหมดตามคำแนะนำสุทธิของแพทย์เพื่อป้องกันเชื้อดื้อยา',
    description: 'ยารักษาอาการติดเชื้อแบคทีเรีย ยาปะติชีวนะในระบบทางเดินหายใจ ทางเดินปัสสาวะ และผิวหนังเบื้องต้น'
  },
  {
    id: 'med-metformin',
    nameTh: 'ยาเมทฟอร์มิน (500 มก.)',
    nameEn: 'Metformin (500mg)',
    genericName: 'Metformin Hydrochloride',
    category: 'ยารักษาโรคเบาหวาน',
    pricePerUnit: 5,
    unit: 'เม็ด',
    instructions: 'รับประทานครั้งละ 1 เม็ด สองเวลา เช้า-เย็น พร้อมอาหารหรือหลังอาหารทันทีเพื่อลดผลข้างเคียงต่อระบบทางเดินอาหาร',
    description: 'ยาควบคุมระดับน้ำตาลในเลือดสำหรับผู้ป่วยเบาหวานชนิดที่ 2 ช่วยเพิ่มความไวต่อฮอร์โมนอินซูลิน'
  },
  {
    id: 'med-losartan',
    nameTh: 'ยาลอซาร์แทน (50 มก.)',
    nameEn: 'Losartan (50mg)',
    genericName: 'Losartan Potassium',
    category: 'ยาลดความดันโลหิต',
    pricePerUnit: 15,
    unit: 'เม็ด',
    instructions: 'รับประทานครั้งละ 1 เม็ด วันละ 1 ครั้ง ในเวลาเช้า (ควรทานเวลาเดิมรักษาความเข้มข้นของยาในกระแสเลือด)',
    description: 'ยาต้านอิมพัลส์กลุ่ม ARBs สำหรับลดความดันโลหิตสูงและรักษาเสถียรภาพการทำงานของไตในผู้ป่วยความดันเรื้อรัง'
  },
  {
    id: 'med-atorvastatin',
    nameTh: 'ยาอะทอร์วาสแตติน (20 มก.)',
    nameEn: 'Atorvastatin (20mg)',
    genericName: 'Atorvastatin Calcium',
    category: 'ยาควบคุมระดับไขมันในเลือด',
    pricePerUnit: 25,
    unit: 'เม็ด',
    instructions: 'รับประทานครั้งละ 1 เม็ด วันละ 1 ครั้ง ก่อนนอน (ร่างกายมักสังเคราะห์คอเลสเตอรอลสูงสุดในช่วงกลางคืน)',
    description: 'ยาลดระดับไขมันเลว LDL และไตรกลีเซอไรด์ เพิ่มไขมันดี HDL ป้องกันไขมันอุดตันในเส้นเลือดหลัก'
  },
  {
    id: 'med-cetirizine',
    nameTh: 'ยาเซทิริซีน (10 มก.)',
    nameEn: 'Cetirizine (10mg)',
    genericName: 'Cetirizine Dihydrochloride',
    category: 'ยาแก้แพ้ แก้คัน',
    pricePerUnit: 4,
    unit: 'เม็ด',
    instructions: 'รับประทานวันละ 1 เม็ด ในช่วงเย็นหรือก่อนนอน เมื่อมีอาการแพ้ ผื่นคัน น้ำมูกไหล จามบ่อย',
    description: 'ยาต้านสารฮีสตามีนรุ่นที่สอง มีผลข้างเคียงทำให้ง่วงซึมน้อยลง หลีกเลี่ยงการดื่มสุราร่วมกับยา'
  }
];

export const NUTRITION_TIPS = {
  underweight: {
    title: 'น้ำหนักน้อยกว่าเกณฑ์ (BMI < 18.5)',
    recommendation: 'ความหนาแน่นพลังงานต่ำ ควรเน้นอาหารโปรตีนคุณภาพสูงเพื่อสร้างมวลกล้ามเนื้อ ควบคู่กับไขมันดี และคาร์โบไฮเดรตเชิงซ้อน ทานอาหารมื้อเล็กในความถี่ที่บ่อยขึ้น',
    meals: [
      { name: 'ข้าวกล้องสะโพกไก่ย่างอบสมุนไพรและอโวคาโดครึ่งซีก', calories: 650, protein: '42g', carb: '60g', fat: '22g' },
      { name: 'แซนวิชขนมปังโฮลวีตไข่ดาวต้ม ยัดไส้ปลาทูน่ายอร์สและชีสไขมันต่ำ', calories: 480, protein: '30g', carb: '45g', fat: '18g' },
      { name: 'สมูทตี้กล้วยหอม เวย์โปรตีน ผงโกโก้แท้ น้ำนมอัลมอนด์ และเนยถั่ว 2 ช้อนชา', calories: 450, protein: '35g', carb: '50g', fat: '14g' }
    ]
  },
  normal: {
    title: 'น้ำหนักสมส่วน (BMI 18.5 - 22.9)',
    recommendation: 'เน้นสารอาหารที่ครบ 5 หมู่ในสัดส่วนที่สมดุล เลี่ยงน้ำตาลแปรรูปและไขมันทรานส์ รักษาระดับแคลอรีที่บริโภคให้สมดุลกับพลังงานที่ใช้ จัดการให้มีใยอาหารเพียบพร้อม',
    meals: [
      { name: 'แกงส้มผักรวมกุ้งสด เสิร์ฟพร้อมข้าวกล้องหอมมะลิร้อนๆ', calories: 380, protein: '28g', carb: '55g', fat: '4g' },
      { name: 'อกไก่ผัดขิงสดซอยต้นหอม น้ำมันน้อย พลัสแกงจืดเต้าหู้หมูสับ', calories: 420, protein: '38g', carb: '35g', fat: '12g' },
      { name: 'สลัดผักไฮโดรโปนิกส์ อกไก่ฉีกขูดหน้า อัลมอนด์ น้ำสลัดใสงาอมยิ้มญี่ปุ่น', calories: 340, protein: '28g', carb: '15g', fat: '10g' }
    ]
  },
  overweight: {
    title: 'น้ำหนักเกิน (BMI 23.0 - 24.9)',
    recommendation: 'เริ่มคุมแคลอรีขาเข้าเล็กน้อย เฝ้าระวังพลังงานส่วนเกินจากเครื่องดื่มรสหวาน ขนมคบเคี้ยว เน้นขยับร่างกาย และเน้นโปรตีนจากไขมันต่ำร่วมกับผักใบเขียวให้อิ่มท้องนานขึ้น',
    meals: [
      { name: 'น้ำพริกหนุ่มคู่ผักลวกจิ้ม ไข่ต้ม 2 ฟอง ข้าวกล้องเพียง 1 ทัพพี', calories: 350, protein: '22g', carb: '40g', fat: '8g' },
      { name: 'ลาบปลาช่อนย่างสมุนไพร ผักสดแกล้มรอบทิศทาง', calories: 290, protein: '32g', carb: '15g', fat: '6g' },
      { name: 'แกงจืดสาหร่ายทะเลเต้าหู้ขาว อกไก่สับปั้นก้อนกระเทียมพริกไทย', calories: 240, protein: '26g', carb: '12g', fat: '5g' }
    ]
  },
  obesity: {
    title: 'ภาวะอ้วน (BMI ≥ 25.0)',
    recommendation: 'ควบคุมแคลอรีอย่างมีระเบียบ เน้นการลดคาร์โบไฮเดรตแปรรูป ข้าวขัดสี และน้ำตาลเชิงเดี่ยวอย่างเคร่งครัด ทานไฟเบอร์ใยอาหารเป็นสองเท่าเพื่อซับน้ำตาลไขมันในหัวมื้ออาหาร ดื่มน้ำเปล่าก่อนอาหาร 1 แก้วเต็ม',
    meals: [
      { name: 'ปลากะพงนึ่งซีอิ๊วขาว ผักกาดขาว ฟักทองลวก ข้าวไรซ์เบอร์รี่ครึ่งทัพพี', calories: 280, protein: '30g', carb: '24g', fat: '4g' },
      { name: 'สุกี้แห้งอกไก่ใส่วุ้นเส้นขยับน้อย ผักบุ้งเบ่งบาน บล็อกโคลี่ บีบน้ำจิ้มน้อยๆ', calories: 310, protein: '28g', carb: '28g', fat: '6g' },
      { name: 'ยำวุ้นเส้นเห็ดรวม อกไก่สับปรุงรสดัดแปลงเค็ม โซเดียมต่ำ', calories: 220, protein: '20g', carb: '30g', fat: '3g' }
    ]
  }
};

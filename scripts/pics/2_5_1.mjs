import {t, w, b, g, r, py, hook, title, outro} from './lib.mjs';
export default {
  sections: [null, 'tools', 'arrows-diff', 'folders', 'file-type-csv', 'filter', 'wash', 'checklist'],
  scenes: [
    hook(t('file-type-csv', null, 'ดับเบิลคลิก'), [b('pointer', 'ดับเบิลคลิก', 'ดับเบิลคลิก', -260, -180), b('language-off', 'ไทยเพี้ยน', 'ตัวอักษรประหลาด', 260, -180), b('number-0', '0 หาย', 'เลขศูนย์หน้า', 260, 180, 1)],
      [w('ปัญหาเริ่มที่', 'ปัญหาเริ่ม'), w('วิธีเปิดไฟล์', 'วิธีเปิดไฟล์', 1)]),
    title(),
    {type: 'p-stairs', items: [t('table', 'ตารางคำนวณ', 'โปรแกรมตารางคำนวณ'), t('dashboard', 'BI', 'พาวเวอร์บีไอ'), t('database', 'SQL', 'เอสคิวแอล'), t('brand-python', 'Python · R', 'ไพธอน', 1)],
      dims: [t('file', 'ข้อมูลเล็ก–กลาง', 'เล็กถึงกลาง'), t('refresh', 'อัปเดตอัตโนมัติ', 'อัปเดตอัตโนมัติ'), t('stack-3', 'ข้อมูลจำนวนมาก', 'ข้อมูลจำนวนมาก'), t('repeat', 'ทำซ้ำอัตโนมัติ', 'ทำซ้ำอัตโนมัติ', 1)]},
    {type: 'p-columns', groups: [
      g('file-spreadsheet', 'Excel', 'เอ็กเซลทำงาน', [t('wifi-off', 'ออฟไลน์เต็มที่', 'ออฟไลน์'), t('wand', 'Power Query', 'พาวเวอร์คิวรี', 1)]),
      g('brand-google-drive', 'Google Sheets', 'ชีตออกแบบ', [t('users', 'แก้พร้อมกัน', 'แก้ไขพร้อมกัน'), t('code', 'QUERY', 'ฟังก์ชันคิวรี'), t('refresh', 'พิวอตอัปเดตเอง', 'ตารางพิวอต', 1)]),
    ]},
    {type: 'p-tiles', items: [t('info-circle', 'อ่านก่อน', 'อ่านก่อน'), t('lock', 'ข้อมูลดิบ', 'ข้อมูลดิบ'), t('book', 'อ้างอิง', 'ตารางอ้างอิง'), t('filter', 'จัดเตรียมแล้ว', 'ข้อมูลที่จัดเตรียม'), t('calculator', 'คำนวณ', 'การคำนวณ'), t('report', 'รายงาน', 'และรายงาน', 1)]},
    {type: 'p-columns', groups: [
      g('pointer-off', 'ห้ามดับเบิลคลิก', 'อย่าดับเบิลคลิก', [], 1),
      g('file-spreadsheet', 'Excel', 'ในเอ็กเซล', [t('file-import', 'From Text/CSV', 'ฟรอมเท็กซ์'), t('language', 'UTF-8', 'ยูทีเอฟแปด'), t('abc', 'รหัส = ข้อความ', 'คอลัมน์รหัส', 1)]),
      g('brand-google-drive', 'Sheets', 'ในกูเกิลชีต', [t('file-import', 'File › Import', 'อิมพอร์ต'), t('wand-off', 'ปิดแปลงอัตโนมัติ', 'ปิดการแปลง', 1)]),
    ]},
    {type: 'p-tiles', items: [t('table', 'แปลงเป็นตาราง', 'แปลงช่วงข้อมูล'), t('sort-descending', 'เรียง', 'การเรียง'), t('filter', 'กรอง', 'และกรอง'), t('user-circle', 'มุมมองส่วนตัว', 'มุมมองตัวกรอง', 1)]},
    {type: 'p-tiles', items: [
      t('copy-off', 'ลบแถวซ้ำ', 'ลบแถวซ้ำ'), t('cut', 'TRIM', 'ทริม'), t('columns', 'แยกคอลัมน์', 'แยกข้อความ'), t('bolt', 'Flash Fill', 'แฟลชฟิล'),
      t('select', 'ดรอปดาวน์', 'ดรอปดาวน์'), t('highlight', 'ไฮไลต์ซ้ำ/ว่าง', 'ไฮไลต์ค่าซ้ำ'), t('wand', 'Power Query', 'และพาวเวอร์คิวรี', 1)]},
    {type: 'p-recap', rows: [r(['tools'], 'เลือกเครื่องมือให้เหมาะ', 'เลือกเครื่องมือ'), r(['folders'], 'แยกแผ่นงานให้ตรวจได้', 'แยกแผ่นงาน'), r(['file-type-csv', 'abc'], 'CSV = UTF-8, รหัส = ข้อความ', 'นำเข้าซีเอสวี'), r(['wash'], 'ทำความสะอาดแบบทำซ้ำได้', 'และทำความสะอาด')]},
    outro('math-function'),
  ],
};

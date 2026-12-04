import {t, w, b, g, r, py, hook, title, outro} from './lib.mjs';
export default {
  sections: [null, 'equal', 'math-function', 'percentage', 'chart-bar', 'chart-line', 'users-group', 'sparkles', 'checklist'],
  scenes: [
    hook(t('robot', null, 'ให้เอไอพิมพ์'), [b('numbers', 'ตัวเลข = ตรวจไม่ได้', 'ตรวจไม่ได้', -260, -180), b('math-function', 'สูตร = ตรวจได้', 'ตรวจได้', 260, 180, 1)],
      [w('ตัวเลข ✗', 'ตัวเลขคำตอบ'), w('สูตร ✓', 'เขียนสูตร', 1)]),
    title(),
    {type: 'p-tiles', items: [t('equal', 'ขึ้นต้นด้วย =', 'เครื่องหมายเท่ากับ'), t('grid-dots', 'อ้างเซลล์', 'การอ้างอิงเซลล์'), t('keyboard-off', 'ไม่พิมพ์ตัวเลข', 'ไม่พิมพ์ตัวเลข'), t('currency-dollar', '$ ล็อก', 'ดอลลาร์', 1)]},
    {type: 'p-tiles', items: [
      t('sum', 'SUM · MEDIAN', 'อย่างซัม'), t('filter', 'COUNTIFS', 'เคาน์ทอิฟส์'), t('git-branch', 'IF', 'อย่างอิฟ'), t('search', 'XLOOKUP', 'เอ็กซ์ลุกอัป'),
      t('list', 'UNIQUE · FILTER', 'ยูนีก'), t('chart-histogram', 'Percentile', 'เปอร์เซ็นไทล์'), t('scale', 'Sumproduct', 'ซัมโปรดักต์'), t('table', 'GROUPBY', 'กรุ๊ปบาย', 1)]},
    {type: 'p-tiles', items: [t('arrows-diff', '% เปลี่ยนแปลง', 'ร้อยละการเปลี่ยนแปลง'), t('users', 'ต่อ 10,000 ราย', 'หนึ่งหมื่นราย'), t('server', 'Availability', 'ความพร้อมใช้งาน'), t('click', 'CTR', 'อัตราการคลิก'), t('clock-check', '% ทันเวลา', 'แก้ไขทันเวลา', 1)]},
    {type: 'p-tiles', items: [t('heading', 'ชื่อ = ข้อสรุป', 'ตั้งชื่อที่บอก'), t('axis-y', 'แกน · หน่วย · ที่มา', 'ระบุแกน'), t('number-0', 'เริ่มที่ 0', 'เริ่มที่ศูนย์'), t('sort-descending', 'เรียงมากไปน้อย', 'เรียงจากมาก'), t('eraser', 'ลบเส้นเกิน', 'ลบเส้น'), t('palette', 'สีเน้นจุดเดียว', 'ใช้สีเน้น'), t('cube-off', 'ไม่ใช้ 3 มิติ', 'สามมิติ', 1)]},
    {type: 'p-columns', groups: [
      g('chart-line', 'Sparkline', 'สปาร์กไลน์', [t('trending-up', 'แนวโน้มรายแถว', 'แนวโน้มเล็กๆ')]),
      g('color-swatch', 'สีตามเงื่อนไข', 'การจัดรูปแบบ', [t('clock-exclamation', '> 48 ชม.', 'สี่สิบแปดชั่วโมง'), t('grid-dots', 'Heatmap', 'แผนที่ความร้อน'), t('palette-off', 'อย่าใช้สีมาก', 'อย่าใช้สี', 1)]),
      g('dashboard', 'แดชบอร์ด', 'และแดชบอร์ด', [t('table', 'พิวอต', 'พิวอต'), t('chart-bar', 'แผนภูมิ', 'แผนภูมิ และ'), t('filter', 'ตัวกรอง', 'ตัวกรอง')]),
    ]},
    {type: 'p-tiles', items: [t('link', 'แชร์ลิงก์', 'แชร์ลิงก์'), t('lock', 'ป้องกันแผ่นงาน', 'ป้องกันแผ่นงาน'), t('message-2', 'ใช้ความเห็น', 'ใช้ความคิดเห็น'), t('history', 'ประวัติเวอร์ชัน', 'ประวัติเวอร์ชัน'), t('eye-off', 'ตรวจข้อมูลซ่อน', 'ข้อมูลที่ซ่อน', 1)]},
    {type: 'p-tiles', items: [
      t('building', 'บัญชีที่อนุญาต', 'บัญชีที่องค์กร'), t('message', 'คำสั่งชัด', 'เขียนคำสั่ง'), t('math-function', 'ขอเป็นสูตร', 'ขอเป็นสูตร'), t('checks', 'ตรวจกับตัวอย่าง', 'ตรวจสูตรกับ'),
      t('category', 'สุ่มตรวจหมวด', 'สุ่มตรวจ'), t('target-off', 'ไม่ใช้กับงานแม่นยำ', 'ต้องแม่นยำ'), t('notes', 'บันทึกส่วน AI', 'บันทึกว่าส่วนไหน', 1)]},
    {type: 'p-recap', rows: [r(['math-function'], 'สูตรอ้างเซลล์ ตรวจได้', 'เขียนสูตร'), r(['chart-bar'], 'แผนภูมิบอกข้อสรุป', 'ปรับแผนภูมิ'), r(['lock'], 'ป้องกันข้อมูลเมื่อทำงานร่วม', 'ป้องกันข้อมูล'), r(['sparkles', 'user-check'], 'AI เขียนสูตร เราตรวจ', 'และให้เอไอ')]},
    outro('shield-lock'),
  ],
};

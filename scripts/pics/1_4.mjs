import {t, w, b, g, r, py, hook, title, outro} from './lib.mjs';
export default {
  sections: [null, 'cloud', 'stack-2', 'scale', 'file-type-pdf', 'folders', 'file-text', 'checklist'],
  scenes: [
    hook(t('files', null, 'ไฟล์ชื่อ'), [b('file', 'ฉบับสุดท้าย', 'ฉบับสุดท้าย', -260, -180), b('file-pencil', 'แก้ใหม่', 'แก้ใหม่', 260, -180), b('file-alert', 'ล่าสุดจริงๆ', 'ล่าสุดจริงๆ', 260, 180, 1)],
      [w('อันไหน', 'อันไหน'), w('ล่าสุด?', 'ฉบับล่าสุด', 1)]),
    title(),
    {type: 'p-tiles', filled: true, items: [t('hand-click', 'ใช้ได้ทันที', 'ใช้บริการได้เอง'), t('devices', 'หลายอุปกรณ์', 'หลายอุปกรณ์'), t('users-group', 'ใช้ร่วมกัน', 'ใช้ทรัพยากรร่วมกัน'), t('arrows-maximize', 'ปรับขนาดได้', 'ปรับขนาด'), t('coin', 'จ่ายตามใช้', 'จ่ายตามปริมาณ')],
      hub: t('cloud', 'คลาวด์', 'คลาวด์คือ')},
    {type: 'p-stairs', items: [t('mail', 'SaaS', 'ซาส คือ'), t('code', 'PaaS', 'แพส คือ'), t('server', 'IaaS', 'ไอแอส คือ', 1)],
      dims: [t('apps', 'ใช้สำเร็จรูป', 'สำเร็จรูป'), t('device-desktop-code', 'พัฒนาแอป', 'พัฒนาแอป'), t('broadcast', 'ออกอากาศบนคลาวด์', 'ระบบออกอากาศ'), t('tool', 'ดูแลเองมากขึ้น', 'ดูแลเองมากขึ้น', 1)]},
    {type: 'p-columns', groups: [
      g('world', 'เข้าได้ทุกที่', 'เข้าถึงได้ทุกที่', [t('user-x', 'คนร้ายก็เข้าได้', 'คนร้าย', 1)]),
      g('users', 'ร่วมงานง่าย', 'ทำงานร่วมกันง่าย', [t('share', 'แชร์ผิด = รั่ว', 'แชร์ผิด', 1)]),
      g('refresh', 'ซิงก์', 'ลบไฟล์ใน', [t('trash', 'ลบ = หายทุกเครื่อง', 'หายทุกเครื่อง', 1), t('database-off', 'ไม่ใช่สำรอง', 'ไม่ใช่การสำรอง')]),
    ]},
    {type: 'p-tiles', items: [
      t('file-type-pdf', 'PDF', 'ใช้พีดีเอฟ'), t('file-type-csv', 'CSV', 'ซีเอสวี'), t('file-type-jpg', 'JPEG', 'เจเพ็ก'), t('file-type-png', 'PNG', 'พีเอ็นจี'),
      t('file-music', 'WAV', 'เวฟ'), t('music', 'MP3', 'เอ็มพีสาม'), t('movie', 'MP4', 'เอ็มพีสี่'), t('file-x', '.exe ห้ามเปิด', 'ดอทอีเอ็กซ์อี', 1)]},
    {type: 'p-tiles', items: [t('search', 'ตามวิธีค้นจริง', 'จัดตามวิธี'), t('stack-3', '≤ 3–4 ชั้น', 'ไม่ซ้อนลึก'), t('folders', 'ทำ · ส่ง · เก็บ', 'แยกงานระหว่างทำ'), t('list-numbers', 'เลขลำดับ', 'ใส่เลขลำดับ'), t('device-desktop-off', 'ไม่ไว้เดสก์ท็อป', 'เดสก์ท็อป', 1)]},
    {type: 'p-tiles', flow: [t('calendar', 'YYYYMMDD', 'ขึ้นต้นด้วยวันที่'), t('briefcase', 'ชื่องาน', 'ตามด้วยชื่องาน'), t('file-description', 'คำอธิบาย', 'และคำอธิบาย'), t('versions', 'v01', 'ใส่เวอร์ชัน', 1)],
      items: [t('help', 'คืออะไร', 'คืออะไร'), t('briefcase', 'งานไหน', 'ของงานไหน'), t('versions', 'ฉบับไหน', 'ฉบับที่เท่าไร'), t('ban', 'ไม่ใช้ "ล่าสุด"', 'แทนคำว่า', 1)]},
    {type: 'p-recap', rows: [r(['cloud', 'alert-triangle'], 'เข้าใจคลาวด์และความเสี่ยง', 'เข้าใจคลาวด์'), r(['file-type-pdf'], 'รู้จักนามสกุลไฟล์', 'รู้จักนามสกุล'), r(['folders'], 'โฟลเดอร์ที่ทีมเดาได้', 'จัดโฟลเดอร์'), r(['calendar', 'versions'], 'ชื่อไฟล์ = วันที่ + เวอร์ชัน', 'ตั้งชื่อไฟล์')]},
    outro('share'),
  ],
};

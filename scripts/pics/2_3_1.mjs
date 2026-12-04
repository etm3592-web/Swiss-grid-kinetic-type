import {t, w, b, g, r, py, hook, title, outro} from './lib.mjs';
export default {
  sections: [null, 'eye', 'percentage', 'arrows-diff', 'chart-histogram', 'chart-candle', 'calendar-stats', 'chart-dots', 'checklist'],
  scenes: [
    hook(t('map', null, 'ภาคหนึ่ง'), [b('message-report', 'ร้องเรียนมากสุด', 'เรื่องร้องเรียนมากที่สุด', -260, -180), b('star', 'บริการดีสุด?', 'บริการดีที่สุด', 260, -180), b('users', 'ผู้ใช้มากสุด', 'ผู้ใช้มากที่สุด', 260, 180, 1)],
      [w('ร้องเรียนมาก', 'ร้องเรียนมากที่สุด'), w('อาจดีที่สุด', 'บริการดีที่สุด', 1)]),
    title(),
    null, null, null, null, null, null, null,
    {type: 'p-recap', rows: [r(['percentage'], 'เทียบกลุ่มด้วยอัตรา ไม่ใช่จำนวน', 'เทียบกลุ่ม'), r(['arrows-diff'], 'จุดร้อยละ ≠ ร้อยละการเปลี่ยนแปลง', 'แยกจุดร้อยละ'), r(['chart-histogram'], 'ข้อมูลเบ้ → มัธยฐาน', 'ข้อมูลเบ้'), r(['chart-dots'], 'สัมพันธ์ ≠ เหตุและผล', 'และความสัมพันธ์')]},
    outro('chart-bar'),
  ],
};

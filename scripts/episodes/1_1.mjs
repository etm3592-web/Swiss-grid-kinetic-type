// Picture-based, ~5 minute version of 1.1 (Swiss & kinetic, Azure narration).
// Run: node scripts/episodes/1_1.mjs  → writes data/episodes/1_1.json
import fs from 'node:fs';

const f = 'data/episodes/1_1.json';
const old = JSON.parse(fs.readFileSync(f, 'utf8'));

const sections = [
  {sidebar: false},
  {title: 'เป้าหมายของบทนี้'},
  {title: 'สามคำที่มักใช้ปนกัน', chip: 'หัวข้อ 1.1'},
  {title: 'สมรรถนะดิจิทัล 5 ด้าน', chip: 'หัวข้อ 1.2'},
  {title: 'ระดับของสมรรถนะ', chip: 'หัวข้อ 1.3'},
  {title: 'ทำไมทักษะดิจิทัลจึงสำคัญ', chip: 'หัวข้อ 1.4'},
  {title: 'สำคัญต่อใคร', chip: 'หัวข้อ 1.4'},
  {title: 'ทักษะตามระดับตำแหน่ง', chip: 'หัวข้อ 1.5'},
  {title: 'กรอบคิดของคนทำงานดิจิทัล', chip: 'หัวข้อ 1.6'},
  {title: 'ลองประเมินตัวเอง'},
  {title: 'สรุป'},
];

const scenes = [
  {type: 'hook', section: 0,
   narration: 'คนที่ใช้มือถือคล่องที่สุดในออฟฟิศ อาจเป็นคนเดียวกับที่กดลิงก์จากเอสเอ็มเอสโดยไม่คิด ใช้เป็น ไม่ได้แปลว่ารู้ดิจิทัล',
   main: {icon: 'device-mobile', at: 'คนที่ใช้มือถือ'},
   badges: [
     {icon: 'message', label: 'SMS', at: 'เอสเอ็มเอส', x: 240, y: -170},
     {icon: 'hand-click', label: 'กดลิงก์', at: 'กดลิงก์', x: -250, y: 30},
     {icon: 'alert-triangle', label: 'ไม่คิด!', at: 'โดยไม่คิด', x: 240, y: 170, accent: true},
   ],
   words: [{text: 'ใช้เป็น', at: 'ใช้เป็น'}, {text: '≠', at: 'ไม่ได้แปลว่า', accent: true}, {text: 'รู้ดิจิทัล', at: 'รู้ดิจิทัล', accent: true}]},
  {type: 'title', section: 0, narration: 'บทที่หนึ่ง ความหมายและความสำคัญของทักษะดิจิทัล',
   icons: ['target', 'circles', 'puzzle', 'stairs', 'rocket', 'users-group', 'sitemap', 'bulb']},

  {type: 'p-tiles', section: 1,
   narration: 'งานวิทยุ โทรทัศน์ โทรคมนาคม และไอที พึ่งพาดิจิทัลแทบทุกขั้นตอน ตั้งแต่วางแผนรายการ ผลิตและตัดต่อ ออกอากาศบนแพลตฟอร์มออนไลน์ ดูแลโครงข่าย ไปจนถึงบริการลูกค้า',
   context: [
     {icon: 'radio', label: 'วิทยุ', at: 'งานวิทยุ'},
     {icon: 'device-tv', label: 'ทีวี', at: 'โทรทัศน์'},
     {icon: 'antenna', label: 'โทรคม', at: 'โทรคมนาคม'},
     {icon: 'server', label: 'ไอที', at: 'และไอที'},
   ],
   items: [
     {icon: 'calendar-event', label: 'วางแผน', at: 'วางแผนรายการ'},
     {icon: 'movie', label: 'ผลิต ตัดต่อ', at: 'ผลิตและตัดต่อ'},
     {icon: 'broadcast', label: 'ออกอากาศ', at: 'ออกอากาศ'},
     {icon: 'network', label: 'โครงข่าย', at: 'ดูแลโครงข่าย'},
     {icon: 'headset', label: 'ลูกค้า', at: 'บริการลูกค้า', accent: true},
   ]},
  {type: 'p-tiles', section: 1,
   narration: 'บทนี้จะตอบสี่คำถาม ทักษะดิจิทัลหมายถึงอะไร ประกอบด้วยอะไรบ้าง วัดเป็นระดับได้อย่างไร และทำไมจึงสำคัญ จบบทแล้ว คุณจะประเมินระดับของตัวเองได้ด้วย',
   items: [
     {icon: 'book', label: 'ความหมาย', at: 'หมายถึงอะไร'},
     {icon: 'puzzle', label: 'องค์ประกอบ', at: 'ประกอบด้วย'},
     {icon: 'stairs-up', label: 'ระดับ', at: 'วัดเป็นระดับ'},
     {icon: 'target-arrow', label: 'ความสำคัญ', at: 'ทำไมจึง'},
     {icon: 'user-search', label: 'ประเมินตัวเอง', at: 'ประเมินระดับ', accent: true},
   ]},

  {type: 'p-tiles', section: 2,
   narration: 'คำว่าทักษะดิจิทัล ถูกใช้กว้างแคบต่างกัน บางคนหมายถึงใช้โปรแกรมเป็น บางคนรวมถึงรู้ทันข่าวปลอม หรือป้องกันมิจฉาชีพออนไลน์ เราจึงควรแยกสามคำนี้ให้ชัด',
   items: [
     {icon: 'device-laptop', label: 'ใช้โปรแกรม', at: 'ใช้โปรแกรม'},
     {icon: 'news-off', label: 'ข่าวปลอม', at: 'ข่าวปลอม'},
     {icon: 'spy', label: 'มิจฉาชีพ', at: 'มิจฉาชีพ', accent: true},
   ]},
  {type: 'p-tiles', section: 2,
   narration: 'ทักษะดิจิทัล คือความสามารถใช้อุปกรณ์ ซอฟต์แวร์ และบริการออนไลน์ให้งานสำเร็จ มองเห็นได้จากการลงมือทำ เช่น สร้างโฟลเดอร์บนคลาวด์แล้วแชร์ให้ทีม ตั้งค่ายืนยันตัวตนสองชั้น ใช้สูตรในตารางคำนวณ หรือตัดต่อคลิปเสียงสั้นๆ',
   context: [
     {icon: 'device-laptop', label: 'อุปกรณ์', at: 'อุปกรณ์'},
     {icon: 'apps', label: 'ซอฟต์แวร์', at: 'ซอฟต์แวร์'},
     {icon: 'world-www', label: 'ออนไลน์', at: 'บริการออนไลน์'},
   ],
   items: [
     {icon: 'folder-share', label: 'แชร์โฟลเดอร์', at: 'สร้างโฟลเดอร์'},
     {icon: 'lock-check', label: 'ยืนยันสองชั้น', at: 'ยืนยันตัวตน'},
     {icon: 'table', label: 'สูตรตาราง', at: 'ใช้สูตร'},
     {icon: 'cut', label: 'ตัดต่อเสียง', at: 'ตัดต่อคลิป', accent: true},
   ]},
  {type: 'p-tiles', section: 2,
   narration: 'การรู้ดิจิทัลกว้างกว่านั้น รวมความเข้าใจว่าเทคโนโลยีทำงานอย่างไร การคิดวิเคราะห์ข้อมูลที่เจอ การสื่อสารอย่างเหมาะสม และการใช้อย่างปลอดภัย คนที่ใช้มือถือคล่อง อาจยังรู้ดิจิทัลไม่พอ ถ้ายังส่งต่อข่าวที่ไม่ได้ตรวจสอบ',
   items: [
     {icon: 'cpu', label: 'เข้าใจระบบ', at: 'เข้าใจว่า'},
     {icon: 'zoom-question', label: 'คิดวิเคราะห์', at: 'คิดวิเคราะห์'},
     {icon: 'messages', label: 'สื่อสาร', at: 'การสื่อสาร'},
     {icon: 'shield-check', label: 'ปลอดภัย', at: 'อย่างปลอดภัย'},
     {icon: 'share-off', label: 'ไม่แชร์มั่ว', at: 'ส่งต่อข่าว', accent: true},
   ]},
  {type: 'p-nested', section: 2,
   narration: 'ลองนึกเป็นวงซ้อนกัน ทักษะอยู่วงใน การรู้ดิจิทัลครอบไว้อีกชั้น และสมรรถนะดิจิทัลคือวงนอกสุด ที่รวมความรู้ ทักษะ และเจตคติ แล้วแสดงออกเป็นพฤติกรรมในงานจริง จึงวัดจากสิ่งที่ทำ ไม่ใช่แค่สิ่งที่รู้',
   rings: [
     {icon: 'hand-click', label: 'ทักษะ', at: 'ทักษะอยู่วงใน'},
     {icon: 'bulb', label: 'รู้ดิจิทัล', at: 'การรู้ดิจิทัล'},
     {icon: 'user-star', label: 'สมรรถนะ', at: 'สมรรถนะดิจิทัล'},
   ],
   equation: {at: 'รวมความรู้', terms: [{icon: 'book', label: 'ความรู้'}, {icon: 'tool', label: 'ทักษะ'}, {icon: 'heart', label: 'เจตคติ'}], result: {icon: 'user-check', label: 'พฤติกรรม'}},
   note: {label: 'วัดจากสิ่งที่ทำ', at: 'วัดจากสิ่งที่ทำ'}},
  {type: 'p-equation', section: 2,
   narration: 'ตัวอย่างเรื่องการปกป้องบัญชี รู้ว่าเอ็มเอฟเอคืออะไร คือความรู้ ตั้งค่าเอ็มเอฟเอได้เอง คือทักษะ และไม่บอกรหัสโอทีพีให้ใคร แม้ในวันที่รีบ คือเจตคติ ทั้งสามอย่างรวมกัน จึงเป็นสมรรถนะ',
   lhs: [
     {icon: 'book', label: 'ความรู้', at: 'คือความรู้'},
     {icon: 'tool', label: 'ทักษะ', at: 'คือทักษะ'},
     {icon: 'heart', label: 'เจตคติ', at: 'คือเจตคติ', accent: true},
   ],
   result: {icon: 'shield-lock', label: 'สมรรถนะ', at: 'จึงเป็นสมรรถนะ', accent: true},
   items: [
     {icon: 'key', label: 'รู้จัก MFA', at: 'รู้ว่า'},
     {icon: 'settings', label: 'ตั้ง MFA เอง', at: 'ตั้งค่า'},
     {icon: 'message-off', label: 'ไม่บอก OTP', at: 'ไม่บอกรหัส'},
   ]},

  {type: 'p-tiles', section: 3, filled: true,
   narration: 'กรอบสมรรถนะดิจิทัลสากลแบ่งเป็นห้าด้าน หนึ่ง สารสนเทศและข้อมูล คือค้นหา ประเมิน และแยกข้อมูลเท็จ สอง การสื่อสารและการทำงานร่วมกัน สาม การสร้างเนื้อหา โดยเคารพลิขสิทธิ์ สี่ ความปลอดภัย ทั้งอุปกรณ์ ข้อมูลส่วนตัว และสุขภาวะ และห้า การแก้ปัญหา รวมถึงรู้ว่าตัวเองยังขาดอะไร ฉบับล่าสุดยังแทรกเรื่องเอไอไว้ในทุกด้านด้วย',
   items: [
     {icon: 'database', label: 'ข้อมูล', at: 'สารสนเทศ'},
     {icon: 'messages', label: 'สื่อสาร', at: 'การสื่อสาร'},
     {icon: 'pencil', label: 'สร้างเนื้อหา', at: 'การสร้างเนื้อหา'},
     {icon: 'shield-lock', label: 'ปลอดภัย', at: 'ความปลอดภัย'},
     {icon: 'bulb', label: 'แก้ปัญหา', at: 'การแก้ปัญหา'},
   ],
   hub: {icon: 'sparkles', label: 'AI', at: 'เอไอ'}},

  {type: 'p-stairs', section: 4,
   narration: 'สมรรถนะพัฒนาเป็นสี่ระดับ ระดับพื้นฐาน ทำตามขั้นตอนเมื่อมีคนแนะนำ ระดับปานกลาง ทำงานประจำได้เองและแก้ปัญหาทั่วไปได้ ระดับขั้นสูง รับมืองานซับซ้อนและสอนคนอื่นได้ และระดับเชี่ยวชาญ กำหนดนโยบายและนำการเปลี่ยนแปลงขององค์กร',
   items: [
     {icon: 'list-check', label: 'พื้นฐาน', at: 'ระดับพื้นฐาน'},
     {icon: 'user', label: 'ปานกลาง', at: 'ระดับปานกลาง'},
     {icon: 'users', label: 'ขั้นสูง', at: 'ระดับขั้นสูง'},
     {icon: 'flag', label: 'เชี่ยวชาญ', at: 'ระดับเชี่ยวชาญ'},
   ]},
  {type: 'p-tiles', section: 4,
   narration: 'สิ่งที่แยกแต่ละระดับมีสี่มิติ ความซับซ้อนของงาน ความเป็นอิสระ อิทธิพลต่อผู้อื่น และผลกระทบต่อองค์กร เช่น เรื่องความปลอดภัย ระดับพื้นฐานใช้รหัสผ่านที่ดีและเอ็มเอฟเอ ส่วนระดับเชี่ยวชาญ วางแผนรับมือภัยไซเบอร์ของทั้งองค์กร',
   flow: [
     {icon: 'password', label: 'พื้นฐาน', at: 'ระดับพื้นฐานใช้'},
     {icon: 'building-fortress', label: 'เชี่ยวชาญ', at: 'ส่วนระดับเชี่ยวชาญ'},
   ],
   items: [
     {icon: 'stack-2', label: 'ซับซ้อน', at: 'ความซับซ้อน'},
     {icon: 'walk', label: 'อิสระ', at: 'ความเป็นอิสระ'},
     {icon: 'users-group', label: 'อิทธิพล', at: 'อิทธิพล'},
     {icon: 'building', label: 'ผลต่อองค์กร', at: 'ผลกระทบต่อองค์กร', accent: true},
   ]},

  {type: 'p-equation', section: 5,
   narration: 'การเปลี่ยนผ่านสู่ดิจิทัลไม่ได้เกิดจากการซื้อระบบใหม่ ระบบที่ดีจะคุ้มค่าก็ต่อเมื่อคนใช้เป็น ใช้ถูกวิธี และใช้อย่างปลอดภัย',
   lhs: [
     {icon: 'server', label: 'ระบบใหม่', at: 'การซื้อระบบใหม่'},
     {icon: 'users', label: 'คน', at: 'ก็ต่อเมื่อคน', accent: true},
   ],
   wrong: {icon: 'trophy-off', at: 'ระบบที่ดี'},
   result: {icon: 'trophy', label: 'คุ้มค่า', at: 'คนใช้เป็น', accent: true},
   items: [
     {icon: 'hand-click', label: 'ใช้เป็น', at: 'ใช้เป็น'},
     {icon: 'circle-check', label: 'ถูกวิธี', at: 'ใช้ถูกวิธี'},
     {icon: 'shield-check', label: 'ปลอดภัย', at: 'อย่างปลอดภัย'},
   ]},

  {type: 'p-tiles', section: 6,
   narration: 'สำหรับตัวเรา ทักษะดิจิทัลช่วยให้ทำงานเร็วและแม่นขึ้น ไม่ตกงานเมื่องานประจำอย่างถอดเทปหรือทำคำบรรยาย ถูกแทนด้วยระบบอัตโนมัติ เปิดทางสู่บทบาทใหม่ อย่างนักวิเคราะห์ข้อมูลผู้ชม และปกป้องตัวเองกับครอบครัว จากมิจฉาชีพที่ใช้เอไอปลอมเสียงและใบหน้า',
   subject: {icon: 'user', label: 'ตัวเรา', at: 'สำหรับตัวเรา'},
   items: [
     {icon: 'bolt', label: 'เร็ว แม่นขึ้น', at: 'เร็วและแม่น'},
     {icon: 'robot', label: 'ไม่ตกงาน', at: 'ไม่ตกงาน'},
     {icon: 'trending-up', label: 'บทบาทใหม่', at: 'บทบาทใหม่'},
     {icon: 'shield-heart', label: 'ปกป้องครอบครัว', at: 'ปกป้องตัวเอง', accent: true},
   ]},
  {type: 'p-tiles', section: 6,
   narration: 'สำหรับองค์กร การลงทุนในคลาวด์หรือระบบผลิตแบบไฟล์จะคุ้มค่าเมื่อคนใช้เป็น ทีมข่าวภาคสนามกับห้องส่งเห็นข้อมูลชุดเดียวกัน ตัดสินใจด้วยข้อมูลผู้ชมได้ และคนคือแนวป้องกันภัยไซเบอร์ เพราะเหตุละเมิดจำนวนมาก เริ่มจากการคลิกลิงก์ผิด',
   subject: {icon: 'building', label: 'องค์กร', at: 'สำหรับองค์กร'},
   items: [
     {icon: 'coin', label: 'ลงทุนคุ้ม', at: 'การลงทุน'},
     {icon: 'cloud', label: 'ข้อมูลชุดเดียว', at: 'ข้อมูลชุดเดียวกัน'},
     {icon: 'chart-bar', label: 'ใช้ข้อมูล', at: 'ตัดสินใจด้วยข้อมูล'},
     {icon: 'shield-lock', label: 'กันภัยไซเบอร์', at: 'ภัยไซเบอร์', accent: true},
   ]},
  {type: 'p-tiles', section: 6,
   narration: 'และสำหรับสังคม สื่อและโครงข่ายคือโครงสร้างพื้นฐานของการสื่อสาร ทั้งข่าวในภาวะวิกฤต และระบบแจ้งเตือนภัยผ่านมือถือ วิทยุ และโทรทัศน์ เมื่อลูกค้าโทรมาถามว่าเอสเอ็มเอสนี้ของจริงไหม ความรู้ของเราก็ส่งต่อถึงสังคมทันที',
   subject: {icon: 'world', label: 'สังคม', at: 'สำหรับสังคม'},
   items: [
     {icon: 'news', label: 'ข่าววิกฤต', at: 'ภาวะวิกฤต'},
     {icon: 'bell-ringing', label: 'แจ้งเตือนภัย', at: 'แจ้งเตือนภัย'},
     {icon: 'phone-call', label: 'ตอบลูกค้า', at: 'ลูกค้าโทร'},
     {icon: 'speakerphone', label: 'ส่งต่อความรู้', at: 'ส่งต่อถึงสังคม', accent: true},
   ]},

  {type: 'p-pyramid', section: 7,
   narration: 'แต่ละตำแหน่งต้องการทักษะต่างกัน ระดับปฏิบัติการ ต้องใช้เครื่องมือได้ถูกต้องและปลอดภัย หัวหน้างาน ต้องออกแบบพื้นที่ทำงานและข้อตกลงของทีม ผู้บริหารระดับกลาง ต้องประเมินและกำหนดมาตรฐานเครื่องมือ ส่วนผู้บริหารระดับสูง ต้องเข้าใจเทคโนโลยีพอจะตัดสินใจลงทุน และเป็นแบบอย่าง เช่น เปิดเอ็มเอฟเอเองโดยไม่ขอยกเว้น',
   items: [
     {icon: 'tool', label: 'ปฏิบัติการ', note: 'ใช้ถูก · ปลอดภัย', at: 'ระดับปฏิบัติการ'},
     {icon: 'users', label: 'หัวหน้างาน', note: 'จัดทีม', at: 'หัวหน้างาน'},
     {icon: 'ruler-2', label: 'บริหารกลาง', note: 'วางมาตรฐาน', at: 'ผู้บริหารระดับกลาง'},
     {icon: 'crown', label: 'บริหารสูง', note: 'ลงทุน · เป็นแบบอย่าง', at: 'ผู้บริหารระดับสูง'},
   ]},

  {type: 'p-columns', section: 8,
   narration: 'มีสามกรอบคิดที่กำกับการใช้ทักษะทุกด้าน ยึดมนุษย์เป็นศูนย์กลาง เพราะแม้ใช้เอไอช่วย คนยังต้องตรวจและรับผิดชอบผลลัพธ์ คิดเชิงวิพากษ์ ถามเสมอว่าใครเผยแพร่ และหลักฐานคืออะไร อย่าเชื่อคอมพิวเตอร์เพียงเพราะมาจากระบบ และเรียนรู้อย่างต่อเนื่อง เพราะเครื่องมือและภัยออนไลน์เปลี่ยนแทบทุกสัปดาห์',
   groups: [
     {icon: 'heart-handshake', label: 'คนเป็นหลัก', at: 'ยึดมนุษย์', subs: [
       {icon: 'robot', label: 'AI ช่วย', at: 'แม้ใช้เอไอ'},
       {icon: 'user-check', label: 'คนตรวจ', at: 'คนยังต้องตรวจ', accent: true}]},
     {icon: 'zoom-question', label: 'คิดวิพากษ์', at: 'คิดเชิงวิพากษ์', subs: [
       {icon: 'user-question', label: 'ใครเผยแพร่?', at: 'ใครเผยแพร่'},
       {icon: 'file-search', label: 'หลักฐาน?', at: 'หลักฐาน'},
       {icon: 'robot-off', label: 'ไม่เชื่อระบบง่ายๆ', at: 'อย่าเชื่อ', accent: true}]},
     {icon: 'refresh', label: 'เรียนต่อเนื่อง', at: 'และเรียนรู้', subs: [
       {icon: 'tools', label: 'เครื่องมือใหม่', at: 'เครื่องมือและภัย'},
       {icon: 'calendar-week', label: 'ทุกสัปดาห์', at: 'ทุกสัปดาห์', accent: true}]},
   ]},

  {type: 'p-tiles', section: 9,
   narration: 'ลองถามตัวเองดู ถ้าวันนี้ได้ลิงก์แปลกๆ จากเพื่อนร่วมงาน คุณจะกดเลย ถามเจ้าตัวก่อน หรือแจ้งทีมไอทีแล้วเตือนคนอื่นด้วย คำตอบนี้บอกระดับสมรรถนะของคุณได้ไม่น้อย',
   subject: {icon: 'link', label: 'ลิงก์แปลก', at: 'ลิงก์แปลก'},
   items: [
     {icon: 'hand-click', label: 'กดเลย', at: 'กดเลย'},
     {icon: 'message-question', label: 'ถามก่อน', at: 'ถามเจ้าตัว'},
     {icon: 'speakerphone', label: 'แจ้ง + เตือน', at: 'แจ้งทีมไอที', accent: true},
   ]},

  {type: 'p-recap', section: 10,
   narration: 'สรุปสั้นๆ ทักษะคือการใช้เป็น การรู้ดิจิทัลคือการใช้อย่างมีวิจารณญาณ สมรรถนะดิจิทัลมีห้าด้าน สี่ระดับ และทักษะดิจิทัลสำคัญทั้งต่อเรา องค์กร และสังคม',
   rows: [
     {icons: ['hand-click'], label: 'ทักษะ = ใช้เป็น', at: 'ทักษะคือ'},
     {icons: ['bulb'], label: 'รู้ดิจิทัล = มีวิจารณญาณ', at: 'การรู้ดิจิทัลคือ'},
     {icons: ['puzzle', 'stairs'], label: '5 ด้าน · 4 ระดับ', at: 'ห้าด้าน'},
     {icons: ['user', 'building', 'world'], label: 'เรา · องค์กร · สังคม', at: 'ต่อเรา'},
   ]},
  {type: 'outro', section: 10, icon: 'trending-up',
   narration: 'บทต่อไป เราจะไปดูแนวโน้มเทคโนโลยี ที่กำลังเปลี่ยนอุตสาหกรรมสื่อและโทรคมนาคม'},
];

// every cue must exist in its narration
const bad = [];
const walk = (o, i) => {
  if (Array.isArray(o)) return o.forEach((x) => walk(x, i));
  if (o && typeof o === 'object')
    for (const [k, v] of Object.entries(o)) {
      if (k === 'at' && !scenes[i].narration.includes(v)) bad.push(`s${i}: "${v}"`);
      if (k !== 'narration') walk(v, i);
    }
};
scenes.forEach((s, i) => walk(s, i));
if (bad.length) {
  console.error('missing cues:\n' + bad.join('\n'));
  process.exit(1);
}
const {scenes: _s, sections: _x, ...head} = old;
const ep = {...head, style: 'swiss', voice: {provider: 'azure', name: 'th-TH-PremwadeeNeural', rate: '+0%', region: 'eastasia'}, sections, scenes};
fs.writeFileSync(f, JSON.stringify(ep, null, 2) + '\n');
const chars = scenes.reduce((a, s) => a + s.narration.length, 0);
console.log(`${scenes.length} scenes, ${chars} chars ≈ ${(chars / 750).toFixed(1)} min of speech at the old pace`);

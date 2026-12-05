'use strict';
// ค่าที่ไม่ได้ใส่ไว้ที่นี่ จะใช้ค่าเริ่มต้นจาก config-example.js อัตโนมัติ

// พอร์ต: โฮสต์คลาวด์ (Render/Railway) จะกำหนดผ่านตัวแปร PORT
exports.port = Number(process.env.PORT) || 8000;
exports.bindaddress = '0.0.0.0';

// เซิร์ฟเวอร์อยู่หลัง proxy ของโฮสต์ ให้เชื่อ IP จริงของผู้เล่นจาก header
exports.proxyip = ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', '127.0.0.1'];

// ใช้ RAM น้อย (เหมาะกับแพ็กเกจฟรี 512MB)
exports.subprocesses = 0;

// เล่นกับเพื่อน: ตั้งชื่ออะไรก็ได้โดยไม่ต้องล็อกอิน
exports.noguestsecurity = true;
exports.repl = false;
exports.crashguardemail = null;

HITAP Christmas Mailroom v38 • Cloudflare Workers + D1

แตกไฟล์แล้วเปิดโฟลเดอร์ที่เห็น package.json และ wrangler.jsonc
บน Windows คลิกช่องที่อยู่ของโฟลเดอร์ พิมพ์ cmd แล้ว Enter
ใช้ Node.js 24 LTS จาก https://nodejs.org/ และบัญชี Cloudflare ที่เปิด Workers แล้ว
รันทีละบรรทัด หยุดหากมี Error

1. ตรวจ Node ติดตั้งเครื่องมือ ล็อกอินและตรวจบัญชี
node -v
npm ci
npx wrangler login
npx wrangler whoami

2. สร้างฐานข้อมูลใหม่สำหรับ Christmas เท่านั้น
npx wrangler d1 create hitap-christmas-db

ถ้ามีคำถามให้เพิ่ม binding ลงไฟล์อัตโนมัติ ตอบ N เพราะเตรียม DB ไว้แล้ว
คัดลอกเฉพาะ UUID ของ database_id หากสร้างไว้แล้วดูด้วย npx wrangler d1 list
ตรวจชื่อให้ตรงกับ hitap-christmas-db อย่าใช้ D1 ของลอยกระทงหรือคลินิก

3. รันคำสั่งนี้แล้ววาง UUID ตอนโปรแกรมถาม กด Enter
npm run setup

4. สร้างตารางบน Cloudflare และตรวจรายการ
npm run migrate
ตอบ y เมื่อถามว่าจะใช้ migrations หรือไม่ ต้องผ่านครบ 3 ไฟล์
npx wrangler d1 migrations list DB --remote

5. อัปโหลดเว็บโหมดทดลอง
npm run deploy
เก็บ URL ที่ลงท้ายด้วย workers.dev ไว้ เว็บจะเปิดให้คนที่มีลิงก์เข้าดูได้
ถ้ายังไม่มี subdomain ให้ตั้งใน Cloudflare Workers & Pages เมื่อระบบถาม

6. ตั้งรหัสแอดมินบน Cloudflare
npx wrangler secret put ADMIN_PASSWORD
พิมพ์รหัสใหม่ยาวและเดายากตอนระบบถาม กด Enter ตัวอักษรอาจไม่แสดง
ตรวจชื่อ secret โดยไม่แสดงค่าด้วย npx wrangler secret list
เข้า URL เดิมต่อท้าย /admin ใช้รหัสอย่างเดียว ไม่มี username
ทดสอบการ์ด หน้าอ่าน เพลง และ Admin ก่อนแชร์

7. เปิดรับการ์ดจริงเมื่อพร้อมเท่านั้น
npm run live
npm run deploy
ตรวจ URL หลักอีกครั้ง หน้าแรกจะไม่มีการ์ดตัวอย่าง 100 ใบ การ์ดจริงเก็บใน D1
คนที่มีลิงก์อ่านและส่งได้โดยไม่ล็อกอิน ตรวจช่วงเวลาและการอนุมัติใน /admin
ถ้าต้องการกลับเดโม ใช้ npm run demo แล้ว npm run deploy ข้อมูลจริงยังอยู่ใน D1
ในเดโมการ์ดที่ทดลองส่งหายเมื่อรีเฟรช อีโมจิ ชื่อผู้กด รายงานและการตั้งค่าอาจบันทึกใน D1

อัปเดตภายหลังจากโฟลเดอร์เดิม ใช้ npm run deploy
หากมี migrations ใหม่ให้รัน npm run migrate ก่อน และตรวจโหมดใน public/site-mode.js
อย่าแก้ชื่อ Worker หรือ UUID โดยไม่ได้ตั้งใจ เก็บไฟล์ตั้งค่าไว้
ไม่รวมรหัสเดิมหรือข้อมูลจาก ChatGPT Sites
ทดลองในเครื่องได้ด้วย npx wrangler d1 migrations apply DB --local แล้ว npm run dev
ถ้าจะทดสอบ admin ในเครื่องให้สร้าง .dev.vars ใส่ ADMIN_PASSWORD=รหัสทดสอบ และอย่าแชร์ไฟล์นี้

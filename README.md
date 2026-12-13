# Prism Weave • ถักทอแสงปริซึม

![Static Web](https://img.shields.io/badge/Static%20Web-HTML5%20%7C%20CSS3%20%7C%20JS-38b6ff?style=for-the-badge)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-22e58b?style=for-the-badge)
![Bilingual](https://img.shields.io/badge/Language-TH%20%2F%20EN-f055ff?style=for-the-badge)
![Responsive](https://img.shields.io/badge/Responsive-Mobile%20%7C%20Tablet%20%7C%20Desktop-ffd93d?style=for-the-badge)

---

## English

### Overview
**Prism Weave** is a luminous optical laser & additive RGB color-mixing puzzle game built with pure HTML5 Canvas, CSS3, and vanilla JavaScript — zero build steps and zero external dependencies. Place and rotate mirrors, beam splitters, and RGB chromatic filters to weave glowing laser beams into matching target crystals.

### Features
- **12 Hand-Crafted Campaign Levels**: Progressive puzzles introducing reflections, beam splitting/merging, RGB color filtering, and additive light alchemy.
- **Verified Endless Mode**: Procedural puzzle generator that creates guaranteed-solvable challenges on demand.
- **Additive RGB Light Mixing**: Combine Red, Green, and Blue beams in real time to form Yellow (`R+G`), Magenta (`R+B`), Cyan (`G+B`), and pure White (`R+G+B`).
- **Full Bilingual Support (TH / EN)**: Instant Thai/English language switcher with `localStorage` persistence.
- **Fully Responsive Across All Devices**: Fluid `100dvh`/`100svh` layout with zero horizontal scrolling — adapts cleanly to mobile portrait, mobile landscape, tablets, laptops, desktops, and ultra-wide monitors.
- **Multi-Modal Controls**: Full touch/pointer support (tap to place/rotate, drag to move, dedicated Rotate/Remove buttons) plus full keyboard & mouse controls.
- **Built-in Web Audio Synthesizer**: Crystalline procedural sound effects with a mute toggle (no audio files required).
- **Smart Hint, Undo & Star Ratings**: Par move tracking, local progress persistence, and non-destructive single-step hints.

### How to Play
1. **Select an optical piece** from the **Optics Tray** (Mirror, Beam Splitter, or Red/Green/Blue Filter).
2. **Tap / Click** any empty grid tile to place the piece, or **tap an already-placed piece** to rotate its reflection angle (`/` or `\`).
3. **Drag** any placed piece to reposition it, or **right-click** (or use the **Remove** button) to pick it back up.
4. **Mix Colors**: Guide multiple colored beams into the same crystal (or merge them via a Beam Splitter) to match its exact target color.
5. **Keyboard Shortcuts**:
   - `Arrow Keys` / `WASD`: Move board cursor
   - `Space` / `Enter`: Place or rotate optic
   - `R`: Rotate selected optic
   - `Backspace` / `Delete`: Remove selected optic
   - `Z`: Undo last move
   - `H`: Show a hint

---

## ภาษาไทย

### ภาพรวม
**Prism Weave (ถักทอแสงปริซึม)** คือเกมปริศนาควบคุมลำแสงเลเซอร์และการผสมแสงสีแบบบวก (RGB) พัฒนาด้วย HTML5 Canvas, CSS3 และ JavaScript บริสุทธิ์ ไม่ต้องใช้ตัวคอมไพล์และไม่พึ่งพาไลบรารีภายนอก วางและหมุนกระจกสะท้อน ตัวแยกแสง และฟิลเตอร์กรองสี เพื่อนำทางลำแสงไปยังคริสตัลเป้าหมายทุกดวงให้ตรงสี

### ฟีเจอร์เด่น
- **ด่านภารกิจ 12 ด่านที่ออกแบบอย่างประณีต**: ไล่ระดับความท้าทายตั้งแต่การสะท้อนพื้นฐาน การแยกและรวมลำแสง การกรองแสงสีขาว ไปจนถึงการผสมแสงสีขั้นสูง
- **โหมดไร้ขีดจำกัด (Endless Mode)**: ระบบสุ่มสร้างปริศนาอัตโนมัติพร้อมตรวจสอบความถูกต้อง ให้คุณเล่นได้ไม่รู้จบ
- **ระบบผสมแสงสีแบบบวก (RGB)**: ผสมแสงแดง เขียว และน้ำเงินแบบเรียลไทม์เพื่อสร้างสีเหลือง (`R+G`), ม่วงแดง (`R+B`), ฟ้าไซอัน (`G+B`) และสีขาว (`R+G+B`)
- **รองรับ 2 ภาษาเต็มรูปแบบ (ไทย / อังกฤษ)**: ปุ่มสลับภาษา `TH / EN` ที่แปลข้อความทั้งหมดทันทีและบันทึกค่าไว้ใน `localStorage`
- **รองรับทุกขนาดหน้าจอ (Fully Responsive)**: จัดวางด้วย `100dvh`/`100svh` ไม่มีแถบเลื่อนแนวนอน ปรับเลย์เอาต์อัตโนมัติทั้งมือถือแนวตั้ง แนวนอน แท็บเล็ต โน้ตบุ๊ก และจอ Ultrawide
- **ควบคุมได้ทั้งสัมผัส เมาส์ และคีย์บอร์ด**: แตะเพื่อวาง/หมุน ลากเพื่อย้ายตำแหน่ง มีปุ่มหมุนและลบสำหรับมือถือ รวมถึงคีย์ลัดครบครันสำหรับคอมพิวเตอร์
- **เสียงสังเคราะห์ผ่าน Web Audio API**: เสียงเอฟเฟกต์คริสตัลไพเราะพร้อมปุ่มเปิด/ปิดเสียง
- **ระบบคำใบ้ ย้อนกลับ และเก็บดาว**: บันทึกความคืบหน้าและสถิติดาวแต่ละด่านอัตโนมัติ

### วิธีเล่น
1. **เลือกอุปกรณ์แสง** จากถาดอุปกรณ์ (กระจกสะท้อน, ตัวแยกแสง, หรือฟิลเตอร์สี แดง/เขียว/น้ำเงิน)
2. **แตะ / คลิก** ช่องว่างบนกระดานเพื่อวางอุปกรณ์ และ **แตะซ้ำที่อุปกรณ์เดิม** เพื่อหมุนมุมสะท้อน (`/` หรือ `\`)
3. **ลาก** อุปกรณ์ที่วางไว้เพื่อย้ายช่อง หรือ **คลิกขวา** (หรือกดปุ่ม **ลบออก**) เพื่อเก็บอุปกรณ์กลับเข้าถาด
4. **ผสมสีแสง**: นำลำแสงหลายสีเข้าสู่คริสตัลดวงเดียวกัน (หรือรวมผ่านตัวแยกแสง) เพื่อให้คริสตัลได้รับสีตรงตามเป้าหมาย
5. **คีย์ลัดบนคีย์บอร์ด**:
   - `ปุ่มลูกศร` / `WASD`: เลื่อนเคอร์เซอร์บนกระดาน
   - `Space` / `Enter`: วางหรือหมุนอุปกรณ์
   - `R`: หมุนอุปกรณ์ที่เลือก
   - `Backspace` / `Delete`: ลบอุปกรณ์ที่เลือก
   - `Z`: ย้อนกลับ 1 ขั้น
   - `H`: แสดงคำใบ้ 1 จุด

---

## Tech Stack / เทคโนโลยีที่ใช้
- **HTML5** (Semantic markup + HiDPI Canvas 2D)
- **CSS3** (Fluid `clamp()` typography, `dvh`/`svh` viewport shell, Glassmorphism, Responsive Grid/Flex)
- **Vanilla JavaScript (ES6+)** (Fixed-point RGB ray-tracing engine, procedural puzzle generator, Web Audio API synth, i18n engine, `localStorage` persistence)

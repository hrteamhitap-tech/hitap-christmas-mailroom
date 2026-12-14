import {freshPostcard,placeDefaultStamp,themes} from './postcard.js'

const samples=[
 {color:'ivory',stamps:['letter','snowflake'],seal:'snow',lights:13},
 {color:'berry',stamps:['bell','bow'],seal:'initial',lights:7},
 {color:'navy',stamps:['moon','star'],seal:'star',lights:15},
 {color:'pine',stamps:['cone','berries','candle'],seal:'none',lights:5},
 {color:'ivory',stamps:['house','snowman'],seal:'none',lights:9},
 {color:'navy',stamps:['deer','sparkles','gift'],seal:'snow',lights:11},
 {color:'berry',stamps:['cookie','cup'],seal:'star',lights:6},
 {color:'pine',stamps:['tree','sled'],seal:'initial',lights:14},
]

const recipients=['ทีมวิจัย','ทีมสื่อสาร','ทีมหลังบ้าน','เพื่อน ๆ HITAP','ทีมการเงิน','เมย์','ฝน','ต้น','ตัวเอง','ทุกคนในทีม']
const senders=['เพื่อนร่วมทีม','คนที่เคยได้กำลังใจ','เพื่อนโต๊ะข้าง ๆ','ทีมงาน','', 'อ้อม','แนน','รุ่นน้อง','เพื่อนต่างทีม','คนที่นึกถึง']
const wishes=[
 'ขอให้ได้พักเต็มที่ แล้วกลับมาพร้อมเรื่องดี ๆ จากวันหยุด',
 'ขอให้ปีหน้าได้ทำงานที่ภูมิใจ และได้กลับบ้านตรงเวลาเยอะ ๆ',
 'ขอให้มีเรื่องให้ยิ้มได้ทุกวัน แม้ในวันที่งานเต็มโต๊ะ',
 'ขอให้วันหยุดนี้ได้เจอคนที่คิดถึงและกินของอร่อย',
 'ขอให้มีเวลาทำสิ่งที่ชอบมากขึ้นในปีหน้า',
 'ขอให้เริ่มปีใหม่ด้วยใจเบา ๆ และมีเพื่อนช่วยกันในวันที่ยาก',
 'ขอให้ได้ลองอะไรใหม่ ๆ ที่อยากทำมานาน',
 'ขอให้ปีหน้าใจดีกับตัวเองในทุกวันที่พยายาม',
 'ขอให้มีทั้งงานที่สนุกและวันหยุดที่ได้พักจริง ๆ',
 'ขอให้เช้าวันจันทร์มีเรื่องดี ๆ รออยู่เสมอ',
]
const thanks=[
 'ขอบคุณที่สละเวลาช่วยตอบคำถาม แม้วันนั้นงานจะเยอะมาก',
 'ขอบคุณที่ช่วยทบทวนงานจนเราเห็นจุดที่มองข้ามไป',
 'ขอบคุณที่ชวนคุยในวันแรก ทำให้รู้สึกเป็นส่วนหนึ่งของทีมเร็วขึ้น',
 'ขอบคุณที่คอยถามว่าให้ช่วยอะไรไหม คำถามสั้น ๆ นั้นช่วยได้เยอะเลย',
 'ขอบคุณที่ฟังไอเดียแล้วช่วยกันต่อยอดจนทำได้จริง',
 'ขอบคุณที่ช่วยจัดการเรื่องเล็ก ๆ ที่ทำให้ทุกวันราบรื่นขึ้น',
 'ขอบคุณที่กล้าเสนอวิธีใหม่และชวนให้ทุกคนได้ลองด้วยกัน',
 'ขอบคุณที่แบ่งเวลาเล่าประสบการณ์ให้ฟัง ปีหน้าเราอยากส่งต่อบ้าง',
 'ขอบคุณที่ช่วยให้วันที่เหนื่อยมีเรื่องให้หัวเราะได้',
 'ดีใจที่ได้ทำงานด้วยกัน ขอบคุณสำหรับทุกครั้งที่ช่วยกันจนงานเสร็จ',
]
export const demoNotes=Array.from({length:100},(_,i)=>{
 const group=Math.floor(i/recipients.length)
 const isWish=(i+group)%2===0
 const color=Object.keys(themes)[i%12]
 const {stamps,seal,lights}=samples[(i+group)%samples.length]
 const {border,sealColor}=themes[color]
 return {
  id:'demo-'+i,demo:true,kind:isWish?'wish':'thanks',
  color,stickers:stamps.slice(0,1),layout:stamps.slice(0,1).map((key)=>({...placeDefaultStamp(key,1),size:.118,y:.74})),
  postcard:{...freshPostcard(),border,sealColor,seal,lights},
  to:recipients[i%recipients.length],from:senders[(i+group*3)%senders.length],
  body:(isWish?wishes:thanks)[(i+group)%wishes.length],
 }
})

const englishRecipients=['Research team','Communications team','Operations team','HITAP friends','Finance team','May','Fon','Ton','Myself','Everyone on the team']
const englishSenders=['A teammate','Someone you encouraged','The person at the next desk','The team','','Aom','Nan','A junior colleague','A colleague from another team','Someone who thought of you']
const englishWishes=[
 'I hope you get a proper rest and come back with good stories from the holidays.',
 'Here’s to work you’re proud of and more evenings when you get home on time.',
 'I hope every day brings a reason to smile, even when your desk is full.',
 'I hope you spend the holidays with people you’ve missed and eat something delicious.',
 'I hope next year gives you more time for the things you love.',
 'May the new year start gently, with good people beside you on the harder days.',
 'I hope you finally get to try something you’ve wanted to do for a long time.',
 'I hope you’re kind to yourself on the days when just trying is enough.',
 'Here’s to work you enjoy and days off that really feel like days off.',
 'I hope something good is waiting for you on Monday morning.',
]
const englishThanks=[
 'Thank you for taking the time to answer my questions on such a busy day.',
 'Thank you for reviewing the work and spotting what we’d missed.',
 'Thank you for striking up a conversation on my first day. It helped me feel part of the team.',
 'Thank you for asking if I needed help. That small question made a big difference.',
 'Thank you for listening to my ideas and helping turn them into something real.',
 'Thank you for taking care of the little things that keep every day running smoothly.',
 'Thank you for suggesting a different approach and inviting the rest of us to try it.',
 'Thank you for sharing what you’ve learned. I’d love to pass it on next year.',
 'Thank you for giving us something to laugh about on the tiring days.',
 'I’m glad we get to work together. Thank you for seeing things through with me.',
]
export function localizedNote(note,language){
 const match=/^demo-(\d+)$/.exec(note.id)
 if(language!=='en'||!note.demo||!match)return note
 const i=Number(match[1]),group=Math.floor(i/recipients.length)
 return {...note,to:englishRecipients[i%recipients.length],from:englishSenders[(i+group*3)%senders.length],
  body:(note.kind==='wish'?englishWishes:englishThanks)[(i+group)%wishes.length]}
}

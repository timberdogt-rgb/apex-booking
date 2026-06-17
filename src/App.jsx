import { useState, useMemo, useCallback } from "react";

// ════════════════════════════════════════════════
// DESIGN TOKENS
// ════════════════════════════════════════════════
const C = {
  bg:"#09090B", surf:"#18181B", surfUp:"#1F1F23", border:"#27272A",
  orange:"#F97316", orangeD:"#EA580C",
  green:"#22C55E", red:"#EF4444", amber:"#F59E0B",
  purple:"#A855F7",
  text:"#FAFAFA", sub:"#A1A1AA", muted:"#71717A",
  oM:"rgba(249,115,22,0.12)", gM:"rgba(34,197,94,0.12)",
  rM:"rgba(239,68,68,0.12)",  aM:"rgba(245,158,11,0.12)",
  pM:"rgba(168,85,247,0.12)",
};

// ════════════════════════════════════════════════
// HELPERS
// ════════════════════════════════════════════════
const TODAY    = new Date();
const fmtDate  = d => d.toISOString().split("T")[0];
const dayShift = (d,n) => { const r=new Date(d); r.setDate(r.getDate()+n); return r; };
const DS  = ["อา","จ","อ","พ","พฤ","ศ","ส"];
const DF  = ["อาทิตย์","จันทร์","อังคาร","พุธ","พฤหัสบดี","ศุกร์","เสาร์"];
const MO  = ["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
const et  = (t,d) => { const [h,m]=t.split(":").map(Number), e=new Date(0,0,0,h,m+d); return `${String(e.getHours()).padStart(2,"0")}:${String(e.getMinutes()).padStart(2,"0")}`; };

// ════════════════════════════════════════════════
// STATIC DATA
// ════════════════════════════════════════════════
const CLS = [
  {id:"c1",name:"Muay Thai Cardio",ins:"ครูเดช",  t:"07:00",dur:60, cap:15,days:[1,3,5],col:"#F97316",dim:"#431407",ico:"🥊"},
  {id:"c2",name:"Yoga & Stretch",  ins:"ครูนุ่น", t:"09:00",dur:75, cap:12,days:[2,4,6],col:"#22C55E",dim:"#052e16",ico:"🧘"},
  {id:"c3",name:"CrossFit WOD",    ins:"ครูมาร์ค",t:"17:00",dur:60, cap:10,days:[1,2,4,5],col:"#EF4444",dim:"#450a0a",ico:"🏋️"},
  {id:"c4",name:"Zumba Dance",     ins:"ครูปิ่น", t:"19:00",dur:60, cap:20,days:[1,3,5],col:"#A855F7",dim:"#2e1065",ico:"💃"},
  {id:"c5",name:"Spinning",        ins:"ครูโจ้",  t:"06:00",dur:45, cap:15,days:[2,4,6],col:"#F59E0B",dim:"#451a03",ico:"🚴"},
  {id:"c6",name:"TRX Strength",    ins:"ครูปาล์ม",t:"12:00",dur:45, cap:12,days:[1,3,5],col:"#06B6D4",dim:"#083344",ico:"💪"},
  {id:"c7",name:"HIIT Bootcamp",   ins:"ครูเบส",  t:"06:30",dur:45, cap:15,days:[1,3,5],col:"#10B981",dim:"#022c22",ico:"⚡"},
];

const INIT_MEM = [
  {id:"M001",name:"สมชาย ใจดี",   phone:"0812345678",pin:"1234",noShow:0,suspended:false,suspendedUntil:null},
  {id:"M002",name:"มาลี สวยงาม",  phone:"0898765432",pin:"1234",noShow:2,suspended:false,suspendedUntil:null},
  {id:"M003",name:"วิชัย แข็งแรง",phone:"0856781234",pin:"1234",noShow:3,suspended:true, suspendedUntil:fmtDate(dayShift(TODAY,12))},
  {id:"M004",name:"ปริยา ดีเด่น", phone:"0621112222",pin:"1234",noShow:0,suspended:false,suspendedUntil:null},
  {id:"M005",name:"นนท์ กีฬาแมน", phone:"0913334444",pin:"1234",noShow:1,suspended:false,suspendedUntil:null},
];

const buildSessions = () => {
  const m = {};
  for (let d=0;d<7;d++) {
    const date=dayShift(TODAY,d), ds=fmtDate(date), dow=date.getDay();
    CLS.forEach(c=>{
      if (!c.days.includes(dow)) return;
      const sid=`${c.id}_${ds}`;
      let bk=[];
      if (d===0) {
        if (c.id==="c3") bk=["M001","M002","M004","M005"];
        if (c.id==="c4") bk=["M002","M004","M005","M001"];
        if (c.id==="c1") bk=["M004","M005"];
        if (c.id==="c6") bk=["M001","M002","M004","M005","M003"];
        if (c.id==="c7") bk=["M002","M004","M005","M001","M003"];
      }
      if (d===1) {
        if (c.id==="c2") bk=["M001","M005"];
        if (c.id==="c5") bk=["M002","M004","M001"];
      }
      bk=[...new Set(bk)];
      m[sid]={id:sid,cid:c.id,name:c.name,ins:c.ins,date:ds,
        t:c.t,dur:c.dur,cap:c.cap,col:c.col,dim:c.dim,ico:c.ico,
        bk,att:{}};
    });
  }
  return m;
};

// ════════════════════════════════════════════════
// SHARED UI
// ════════════════════════════════════════════════
const Pill = ({text,color,bg,sz=12})=>(
  <span style={{padding:"3px 9px",borderRadius:20,background:bg||"transparent",
    border:`1px solid ${color}`,color,fontSize:sz,fontWeight:700,whiteSpace:"nowrap"}}>{text}</span>
);

const Chip = ({n,cap})=>{
  const pct=Math.min(100,Math.round(n/cap*100));
  const bc=pct>=100?C.red:pct>=70?C.amber:C.green;
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:C.muted,marginBottom:4}}>
        <span>👥 {n}/{cap} คน</span>
        <span style={{color:bc}}>{pct>=100?"เต็มแล้ว!":`ว่าง ${cap-n} ที่`}</span>
      </div>
      <div style={{height:5,background:C.border,borderRadius:3,overflow:"hidden"}}>
        <div style={{height:"100%",width:`${pct}%`,background:bc,borderRadius:3,transition:"width .4s"}}/>
      </div>
    </div>
  );
};

const Bx = ({children,style={},...p})=>(
  <div style={{background:C.surf,borderRadius:16,border:`1px solid ${C.border}`,...style}} {...p}>{children}</div>
);

const HR = ()=><div style={{height:1,background:C.border,margin:"12px 0"}}/>;

const Toast = ({t})=>{
  if (!t) return null;
  const bg=t.ty==="ok"?C.green:t.ty==="err"?C.red:C.amber;
  return <div style={{position:"fixed",top:16,left:"50%",transform:"translateX(-50%)",
    zIndex:9999,background:bg,color:"#fff",fontWeight:700,fontSize:13,
    padding:"11px 22px",borderRadius:40,whiteSpace:"nowrap",
    boxShadow:"0 8px 32px rgba(0,0,0,.6)",pointerEvents:"none"}}>{t.msg}</div>;
};

const Modal = ({children,onClose})=>(
  <div style={{position:"fixed",inset:0,zIndex:300,background:"rgba(0,0,0,.85)",
    display:"flex",alignItems:"center",justifyContent:"center",padding:24}} onClick={onClose}>
    <div onClick={e=>e.stopPropagation()} style={{background:C.surf,borderRadius:20,
      padding:28,maxWidth:340,width:"100%",border:`1px solid ${C.border}`}}>{children}</div>
  </div>
);

const DayStrip = ({selDay,setSelDay,sessions})=>(
  <div style={{display:"flex",gap:7,overflowX:"auto",paddingBottom:4,scrollbarWidth:"none",marginBottom:16}}>
    {[...Array(7)].map((_,i)=>{
      const d=dayShift(TODAY,i),ds=fmtDate(d),dow=d.getDay();
      const cnt=Object.values(sessions).filter(s=>s.date===ds).length;
      const act=selDay===i;
      return <button key={i} onClick={()=>setSelDay(i)} style={{
        minWidth:54,flexShrink:0,padding:"9px 4px",cursor:"pointer",
        background:act?C.orange:C.surf,border:`1px solid ${act?C.orange:C.border}`,
        borderRadius:13,display:"flex",flexDirection:"column",alignItems:"center",gap:3,transition:"all .15s"}}>
        <span style={{fontSize:9,fontWeight:700,letterSpacing:1,color:act?"rgba(255,255,255,.8)":C.muted}}>{i===0?"วันนี้":DS[dow]}</span>
        <span style={{fontSize:20,fontWeight:900,color:act?"#fff":C.sub}}>{d.getDate()}</span>
        <span style={{fontSize:9,color:act?"rgba(255,255,255,.7)":C.muted}}>{cnt>0?`${cnt}คลาส`:"-"}</span>
      </button>;
    })}
  </div>
);

// ════════════════════════════════════════════════
// LOGIN
// ════════════════════════════════════════════════
function LoginScreen({onLogin}) {
  const [mode,setMode]=useState("user");
  const [phone,setPhone]=useState(""); const [pin,setPin]=useState("");
  const [au,setAu]=useState(""); const [ap,setAp]=useState("");
  const [err,setErr]=useState("");
  const F={fontFamily:"'Prompt','Sarabun',system-ui,sans-serif"};

  const goUser=()=>{
    const m=INIT_MEM.find(x=>x.phone===phone.replace(/\D/g,""));
    if (!m){setErr("ไม่พบเบอร์โทรนี้ในระบบ");return;}
    if (m.pin!==pin){setErr("รหัส PIN ไม่ถูกต้อง");return;}
    onLogin({type:"user",mid:m.id});
  };
  const goAdmin=()=>{
    if (au==="admin"&&ap==="apex2024") onLogin({type:"admin"});
    else setErr("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
  };
  const fill=(p,pi)=>{setPhone(p);setPin(pi||"1234");setErr("");};

  return (
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",flexDirection:"column",
      alignItems:"center",justifyContent:"center",padding:20,...F}}>
      {/* Brand */}
      <div style={{textAlign:"center",marginBottom:32}}>
        <div style={{fontSize:54,marginBottom:8,filter:"drop-shadow(0 0 20px rgba(249,115,22,.5))"}}>🏋️</div>
        <div style={{fontSize:32,fontWeight:900,color:C.text,letterSpacing:5,lineHeight:1}}>APEX</div>
        <div style={{fontSize:11,color:C.orange,letterSpacing:7,marginTop:3,fontWeight:700}}>FITNESS</div>
        <div style={{marginTop:8,padding:"4px 14px",background:C.oM,border:`1px solid ${C.orange}`,
          borderRadius:20,display:"inline-block",fontSize:11,color:C.orange,fontWeight:700}}>
          🧪 DEMO SYSTEM
        </div>
      </div>

      <div style={{width:"100%",maxWidth:400}}>
        {/* Mode toggle */}
        <div style={{display:"flex",background:C.surf,borderRadius:12,padding:4,marginBottom:18,
          border:`1px solid ${C.border}`}}>
          {[["user","👤  สมาชิก"],["admin","⚙️  Admin"]].map(([mo,lb])=>(
            <button key={mo} onClick={()=>{setMode(mo);setErr("");}} style={{
              flex:1,padding:"11px 0",borderRadius:9,fontSize:14,fontWeight:700,cursor:"pointer",
              background:mode===mo?C.orange:"transparent",border:"none",
              color:mode===mo?"#fff":C.muted,transition:"all .2s",...F}}>{lb}</button>
          ))}
        </div>

        {/* Form */}
        <Bx style={{padding:24,marginBottom:14}}>
          {mode==="user"?(
            <>
              {[["เบอร์โทรศัพท์",phone,setPhone,"tel","0812345678"],
                ["รหัส PIN (4 หลัก)",pin,setPin,"password","••••"]
              ].map(([lb,val,set,tp,ph])=>(
                <div key={lb} style={{marginBottom:14}}>
                  <div style={{color:C.muted,fontSize:12,fontWeight:600,marginBottom:6}}>{lb}</div>
                  <input value={val} onChange={e=>{set(e.target.value);setErr("");}}
                    type={tp} placeholder={ph} maxLength={tp==="password"?4:undefined}
                    style={{width:"100%",padding:"13px 14px",background:C.bg,
                      border:`1px solid ${err?C.red:C.border}`,borderRadius:10,
                      color:C.text,fontSize:15,boxSizing:"border-box",outline:"none",...F,
                      letterSpacing:tp==="password"?6:undefined}}/>
                </div>
              ))}
              {err&&<div style={{color:C.red,fontSize:12,marginTop:-6,marginBottom:10}}>⚠️ {err}</div>}
              <button onClick={goUser} style={{width:"100%",padding:"14px 0",background:C.orange,
                border:"none",borderRadius:12,color:"#fff",fontWeight:800,fontSize:15,cursor:"pointer",...F}}>
                เข้าสู่ระบบ →
              </button>
            </>
          ):(
            <>
              {[["ชื่อผู้ใช้",au,setAu,"text","admin"],
                ["รหัสผ่าน",ap,setAp,"password","••••••••"]
              ].map(([lb,val,set,tp,ph])=>(
                <div key={lb} style={{marginBottom:14}}>
                  <div style={{color:C.muted,fontSize:12,fontWeight:600,marginBottom:6}}>{lb}</div>
                  <input value={val} onChange={e=>{set(e.target.value);setErr("");}}
                    type={tp} placeholder={ph}
                    style={{width:"100%",padding:"13px 14px",background:C.bg,
                      border:`1px solid ${err?C.red:C.border}`,borderRadius:10,
                      color:C.text,fontSize:15,boxSizing:"border-box",outline:"none",...F}}/>
                </div>
              ))}
              {err&&<div style={{color:C.red,fontSize:12,marginTop:-6,marginBottom:10}}>⚠️ {err}</div>}
              <button onClick={goAdmin} style={{width:"100%",padding:"14px 0",background:C.orange,
                border:"none",borderRadius:12,color:"#fff",fontWeight:800,fontSize:15,cursor:"pointer",...F}}>
                เข้าระบบ Admin →
              </button>
            </>
          )}
        </Bx>

        {/* Demo credentials */}
        <Bx style={{padding:20}}>
          <div style={{color:C.muted,fontSize:11,fontWeight:700,letterSpacing:2,marginBottom:14}}>
            🔑 รหัสทดลองใช้งาน
          </div>
          {mode==="user"?(
            <>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:12,
                color:C.muted,marginBottom:10,padding:"8px 10px",background:C.bg,borderRadius:8}}>
                <span>PIN ทุกบัญชี:</span>
                <span style={{color:C.orange,fontWeight:800,letterSpacing:4}}>1234</span>
              </div>
              {INIT_MEM.map(m=>(
                <button key={m.id} onClick={()=>fill(m.phone,"1234")} style={{
                  display:"flex",justifyContent:"space-between",alignItems:"center",
                  width:"100%",padding:"10px 12px",marginBottom:5,cursor:"pointer",textAlign:"left",
                  background:phone===m.phone?C.oM:"transparent",
                  border:`1px solid ${phone===m.phone?C.orange:C.border}`,
                  borderRadius:9,...F}}>
                  <div>
                    <div style={{color:phone===m.phone?C.orange:C.text,fontSize:13,fontWeight:700}}>{m.name}</div>
                    <div style={{color:C.muted,fontSize:11,marginTop:1,letterSpacing:.5}}>{m.phone}</div>
                  </div>
                  <div>
                    {m.suspended
                      ?<Pill text="🚫 ถูกระงับ" color={C.red} bg={C.rM}/>
                      :m.noShow>0
                      ?<Pill text={`⚠️ no-show ${m.noShow}/3`} color={C.amber} bg={C.aM}/>
                      :<Pill text="✓ ปกติ" color={C.green} bg={C.gM}/>}
                  </div>
                </button>
              ))}
              {phone&&<button onClick={goUser} style={{width:"100%",marginTop:10,padding:"10px 0",
                background:C.oM,border:`1px solid ${C.orange}`,borderRadius:10,
                color:C.orange,fontWeight:700,fontSize:13,cursor:"pointer",...F}}>
                เข้าใช้ด้วยเบอร์ {phone} →
              </button>}
            </>
          ):(
            <div style={{background:C.bg,borderRadius:10,padding:16}}>
              {[["ชื่อผู้ใช้","admin"],["รหัสผ่าน","apex2024"]].map(([k,v])=>(
                <div key={k} style={{display:"flex",justifyContent:"space-between",
                  padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
                  <span style={{color:C.muted,fontSize:13}}>{k}</span>
                  <span style={{color:C.orange,fontWeight:800,fontSize:14,letterSpacing:1}}>{v}</span>
                </div>
              ))}
              <button onClick={()=>{setAu("admin");setAp("apex2024");setErr("");}}
                style={{width:"100%",marginTop:14,padding:"10px 0",background:C.oM,
                  border:`1px solid ${C.orange}`,borderRadius:9,color:C.orange,
                  fontWeight:700,fontSize:13,cursor:"pointer",...F}}>
                กรอกอัตโนมัติ ↑
              </button>
            </div>
          )}
        </Bx>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════
// USER — SCHEDULE
// ════════════════════════════════════════════════
function ScheduleView({sessions,member,onBook,onCancel}) {
  const [day,setDay]=useState(0);
  const [exp,setExp]=useState(null);
  const [modal,setModal]=useState(null); // {kind,sid,name,col,ico}

  const ds=fmtDate(dayShift(TODAY,day));
  const list=useMemo(()=>
    Object.values(sessions).filter(s=>s.date===ds).sort((a,b)=>a.t.localeCompare(b.t)),
    [sessions,ds]);

  return (
    <div>
      {member?.suspended&&(
        <div style={{background:C.rM,border:"1px solid rgba(239,68,68,.3)",borderRadius:12,
          padding:"14px 16px",marginBottom:16}}>
          <div style={{color:C.red,fontWeight:800,fontSize:14}}>🚫 สิทธิ์จองถูกระงับ</div>
          <div style={{color:C.muted,fontSize:13,marginTop:4}}>
            คืนสิทธิ์วันที่ <span style={{color:C.red,fontWeight:700}}>
              {new Date(member.suspendedUntil).toLocaleDateString("th-TH",{day:"numeric",month:"long"})}
            </span>
          </div>
        </div>
      )}

      <DayStrip selDay={day} setSelDay={(i)=>{setDay(i);setExp(null);}} sessions={sessions}/>
      <div style={{color:C.muted,fontSize:12,marginBottom:12}}>
        {DF[dayShift(TODAY,day).getDay()]} {dayShift(TODAY,day).getDate()} {MO[dayShift(TODAY,day).getMonth()]}
        <span style={{color:C.border}}> · </span>
        <span style={{color:C.sub}}>{list.length} คลาส</span>
      </div>

      {list.length===0?(
        <div style={{textAlign:"center",padding:"60px 0",color:C.muted}}>
          <div style={{fontSize:40,marginBottom:10}}>🏖️</div>ไม่มีคลาสวันนี้
        </div>
      ):list.map(s=>{
        const bk=s.bk.includes(member?.id), full=s.bk.length>=s.cap, open=exp===s.id;
        return (
          <div key={s.id} onClick={()=>setExp(open?null:s.id)}
            style={{marginBottom:10,borderRadius:16,overflow:"hidden",cursor:"pointer",
              background:C.surf,border:`1px solid ${bk?s.col:C.border}`,
              boxShadow:bk?`0 0 0 1px ${s.col}25`:undefined,transition:"border-color .2s"}}>
            <div style={{height:3,background:s.col}}/>
            <div style={{padding:"14px 14px"}}>
              <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:8}}>
                <div style={{display:"flex",gap:11,alignItems:"flex-start"}}>
                  <div style={{width:46,height:46,borderRadius:11,background:s.dim,
                    display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>
                    {s.ico}
                  </div>
                  <div>
                    <div style={{color:C.text,fontWeight:700,fontSize:15}}>{s.name}</div>
                    <div style={{color:C.muted,fontSize:12,marginTop:2}}>{s.ins}</div>
                    <div style={{color:s.col,fontSize:12,fontWeight:600,marginTop:2}}>⏰ {s.t}–{et(s.t,s.dur)} ({s.dur}น.)</div>
                  </div>
                </div>
                <div style={{flexShrink:0}}>
                  {bk?<Pill text="✓ จองแล้ว" color={s.col} bg={`${s.col}18`}/>
                   :full?<Pill text="เต็ม" color={C.red} bg={C.rM}/>
                   :<Pill text={`ว่าง ${s.cap-s.bk.length}`} color={C.green} bg={C.gM}/>}
                </div>
              </div>
              <div style={{marginTop:12}}><Chip n={s.bk.length} cap={s.cap}/></div>
              {open&&(
                <div style={{marginTop:14}}>
                  <HR/>
                  {bk?(
                    <button onClick={e=>{e.stopPropagation();setModal({kind:"cancel",sid:s.id,name:s.name});setExp(null);}}
                      style={{width:"100%",padding:"11px 0",background:"transparent",
                        border:`1px solid ${C.red}`,borderRadius:10,color:C.red,
                        fontWeight:700,fontSize:14,cursor:"pointer"}}>ยกเลิกการจอง</button>
                  ):(
                    <button onClick={e=>{e.stopPropagation();if(!member?.suspended&&!full)setModal({kind:"book",sid:s.id,name:s.name,col:s.col,ico:s.ico});}}
                      disabled={full||member?.suspended}
                      style={{width:"100%",padding:"11px 0",
                        background:full||member?.suspended?C.border:s.col,
                        border:"none",borderRadius:10,
                        color:full||member?.suspended?C.muted:"#fff",
                        fontWeight:800,fontSize:14,cursor:full||member?.suspended?"default":"pointer"}}>
                      {member?.suspended?"สิทธิ์ถูกระงับ":full?"คลาสเต็ม":"จองคลาสนี้ →"}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Confirm modal */}
      {modal&&(
        <Modal onClose={()=>setModal(null)}>
          {modal.kind==="book"?(
            <div style={{textAlign:"center"}}>
              <div style={{fontSize:52,marginBottom:8}}>{modal.ico}</div>
              <div style={{color:C.text,fontWeight:800,fontSize:18,marginBottom:4}}>ยืนยันการจอง</div>
              <div style={{color:modal.col,fontWeight:700,marginBottom:12}}>{modal.name}</div>
              <div style={{color:C.muted,fontSize:13,lineHeight:1.7,marginBottom:24,
                background:C.bg,borderRadius:10,padding:"10px 14px"}}>
                📌 จองใช้สิทธิ์ 1 ที่นั่ง<br/>
                ⏰ กรุณาเช็คอินก่อนคลาส 5–10 นาที<br/>
                ❌ ไม่มาและไม่ยกเลิก = นับ No-Show
              </div>
              <div style={{display:"flex",gap:10}}>
                <button onClick={()=>setModal(null)} style={{flex:1,padding:"12px 0",
                  background:"transparent",border:`1px solid ${C.border}`,borderRadius:12,
                  color:C.muted,fontWeight:600,fontSize:14,cursor:"pointer"}}>ยกเลิก</button>
                <button onClick={()=>{onBook(modal.sid);setModal(null);}} style={{flex:2,padding:"12px 0",
                  background:modal.col,border:"none",borderRadius:12,color:"#fff",
                  fontWeight:800,fontSize:14,cursor:"pointer"}}>✓ ยืนยันจอง</button>
              </div>
            </div>
          ):(
            <div style={{textAlign:"center"}}>
              <div style={{fontSize:44,marginBottom:8}}>🗑️</div>
              <div style={{color:C.text,fontWeight:800,fontSize:18,marginBottom:8}}>ยืนยันยกเลิก?</div>
              <div style={{color:C.muted,fontSize:14,marginBottom:6}}>{modal.name}</div>
              <div style={{color:C.muted,fontSize:12,marginBottom:24}}>ที่นั่งจะถูกคืนให้สมาชิกท่านอื่น</div>
              <div style={{display:"flex",gap:10}}>
                <button onClick={()=>setModal(null)} style={{flex:1,padding:"12px 0",
                  background:"transparent",border:`1px solid ${C.border}`,borderRadius:12,
                  color:C.muted,fontWeight:600,cursor:"pointer"}}>ไม่ยกเลิก</button>
                <button onClick={()=>{onCancel(modal.sid);setModal(null);}} style={{flex:1,padding:"12px 0",
                  background:C.red,border:"none",borderRadius:12,color:"#fff",
                  fontWeight:800,cursor:"pointer"}}>ยืนยัน</button>
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════
// USER — MY BOOKINGS
// ════════════════════════════════════════════════
function BookingsView({sessions,member,onCancel,onCheckin}) {
  const ts=fmtDate(TODAY);
  const [modal,setModal]=useState(null);
  const list=useMemo(()=>
    Object.values(sessions).filter(s=>s.bk.includes(member?.id))
      .sort((a,b)=>a.date!==b.date?a.date.localeCompare(b.date):a.t.localeCompare(b.t)),
    [sessions,member]);

  if (!list.length) return (
    <div style={{textAlign:"center",padding:"80px 20px",color:C.muted}}>
      <div style={{fontSize:48,marginBottom:12}}>🎫</div>
      <div style={{fontSize:16,color:C.sub}}>ยังไม่มีการจอง</div>
      <div style={{fontSize:12,marginTop:4}}>ไปดูตารางคลาสและจองได้เลย!</div>
    </div>
  );

  return (
    <div>
      {list.map(s=>{
        const isT=s.date===ts, past=s.date<ts;
        const att=s.att[member?.id];
        const ok=att==="present", ns=att==="noshow";
        const sd=new Date(s.date);
        return (
          <Bx key={s.id} style={{marginBottom:10,overflow:"hidden",
            borderColor:ok?C.green:ns?C.red:isT?s.col:C.border}}>
            <div style={{height:3,background:s.col}}/>
            <div style={{padding:"14px 16px"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8}}>
                <div>
                  <div style={{fontSize:11,color:s.col,fontWeight:700,letterSpacing:.5,marginBottom:4}}>
                    {isT?"วันนี้":DF[sd.getDay()]} {sd.getDate()} {MO[sd.getMonth()]} · {s.t}–{et(s.t,s.dur)}
                  </div>
                  <div style={{color:C.text,fontWeight:700,fontSize:15}}>{s.ico} {s.name}</div>
                  <div style={{color:C.muted,fontSize:12,marginTop:2}}>{s.ins} · {s.dur} นาที</div>
                </div>
                {ok?<Pill text="✅ เช็คอินแล้ว" color={C.green} bg={C.gM}/>
                :ns?<Pill text="❌ ไม่มา" color={C.red} bg={C.rM}/>
                :past?<Pill text="ผ่านไปแล้ว" color={C.muted} bg={C.border}/>
                :isT?<Pill text="⏰ วันนี้!" color={C.orange} bg={C.oM}/>
                :<Pill text="✓ จองแล้ว" color={C.green} bg={C.gM}/>}
              </div>
              {!past&&!ok&&!ns&&(
                <div style={{marginTop:12,display:"flex",gap:8}}>
                  {isT&&<button onClick={()=>onCheckin(s.id)} style={{flex:2,padding:"11px 0",
                    background:C.orange,border:"none",borderRadius:10,color:"#fff",
                    fontWeight:700,fontSize:13,cursor:"pointer"}}>📲 เช็คอินเลย</button>}
                  <button onClick={()=>setModal({sid:s.id,name:s.name})} style={{flex:1,padding:"11px 0",
                    background:"transparent",border:`1px solid ${C.red}`,borderRadius:10,
                    color:C.red,fontWeight:700,fontSize:13,cursor:"pointer"}}>ยกเลิก</button>
                </div>
              )}
            </div>
          </Bx>
        );
      })}
      {modal&&(
        <Modal onClose={()=>setModal(null)}>
          <div style={{textAlign:"center"}}>
            <div style={{fontSize:36,marginBottom:10}}>🗑️</div>
            <div style={{color:C.text,fontWeight:800,fontSize:17,marginBottom:8}}>ยืนยันยกเลิก?</div>
            <div style={{color:C.muted,fontSize:14,marginBottom:24}}>{modal.name}</div>
            <div style={{display:"flex",gap:10}}>
              <button onClick={()=>setModal(null)} style={{flex:1,padding:"12px 0",background:"transparent",
                border:`1px solid ${C.border}`,borderRadius:12,color:C.muted,cursor:"pointer"}}>ไม่</button>
              <button onClick={()=>{onCancel(modal.sid);setModal(null);}} style={{flex:1,padding:"12px 0",
                background:C.red,border:"none",borderRadius:12,color:"#fff",fontWeight:700,cursor:"pointer"}}>ยืนยัน</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════
// USER — CHECK-IN
// ════════════════════════════════════════════════
function CheckinView({sessions,member,onCheckin}) {
  const ts=fmtDate(TODAY);
  const list=useMemo(()=>
    Object.values(sessions).filter(s=>s.date===ts&&s.bk.includes(member?.id))
      .sort((a,b)=>a.t.localeCompare(b.t)),
    [sessions,member]);

  if (!list.length) return (
    <div style={{textAlign:"center",padding:"80px 20px",color:C.muted}}>
      <div style={{fontSize:48,marginBottom:12}}>📅</div>
      <div style={{fontSize:16,color:C.sub}}>ไม่มีคลาสที่จองวันนี้</div>
      <div style={{fontSize:12,marginTop:4}}>จองคลาสแล้วกลับมาเช็คอินตรงนี้</div>
    </div>
  );

  return (
    <div>
      {list.map(s=>{
        const att=s.att[member?.id], ok=att==="present", ns=att==="noshow";
        return (
          <Bx key={s.id} style={{marginBottom:16,overflow:"hidden",
            borderColor:ok?C.green:ns?C.red:s.col}}>
            <div style={{height:3,background:s.col}}/>
            <div style={{padding:24,textAlign:"center"}}>
              <div style={{fontSize:58,marginBottom:10,
                filter:ok?`drop-shadow(0 0 20px ${C.green}80)`:`drop-shadow(0 0 16px ${s.col}60)`}}>
                {ok?"✅":s.ico}
              </div>
              <div style={{color:C.text,fontWeight:900,fontSize:22,marginBottom:4}}>{s.name}</div>
              <div style={{color:C.muted,marginBottom:4}}>{s.ins}</div>
              <div style={{color:s.col,fontWeight:800,fontSize:22,marginBottom:16}}>⏰ {s.t}</div>
              {!ok&&!ns&&<div style={{background:C.bg,borderRadius:10,padding:"10px 14px",
                marginBottom:20,fontSize:12,color:C.muted,lineHeight:1.7}}>
                เช็คอินได้ก่อนเวลา <strong style={{color:C.sub}}>5–10 นาที</strong><br/>
                สายได้ไม่เกิน <strong style={{color:C.sub}}>5 นาที</strong>
              </div>}
              {ok?(
                <div style={{background:C.gM,border:`1px solid ${C.green}`,borderRadius:14,padding:"20px 0",color:C.green}}>
                  <div style={{fontWeight:900,fontSize:20}}>เช็คอินสำเร็จ! 🎉</div>
                  <div style={{fontSize:13,color:C.muted,marginTop:4}}>ขอให้ออกกำลังกายสนุกนะครับ 💪</div>
                </div>
              ):ns?(
                <div style={{background:C.rM,border:`1px solid ${C.red}`,borderRadius:14,padding:16,color:C.red}}>
                  <div style={{fontWeight:700}}>หมดเวลาเช็คอิน</div>
                  <div style={{fontSize:12,color:C.muted,marginTop:4}}>บันทึกเป็น No-Show</div>
                </div>
              ):(
                <button onClick={()=>onCheckin(s.id)} style={{width:"100%",padding:"18px 0",
                  background:C.orange,border:"none",borderRadius:14,color:"#fff",
                  fontWeight:900,fontSize:18,cursor:"pointer"}}>
                  📲 แตะเพื่อเช็คอิน
                </button>
              )}
            </div>
          </Bx>
        );
      })}
    </div>
  );
}

// ════════════════════════════════════════════════
// USER — PROFILE
// ════════════════════════════════════════════════
function ProfileView({member,sessions}) {
  const myS=Object.values(sessions).filter(s=>s.bk.includes(member?.id));
  const att=myS.filter(s=>s.att[member?.id]==="present").length;
  return (
    <div>
      <Bx style={{padding:24,marginBottom:14}}>
        <div style={{display:"flex",gap:16,alignItems:"center",marginBottom:20}}>
          <div style={{width:64,height:64,borderRadius:"50%",flexShrink:0,
            background:`linear-gradient(135deg,${C.orange},${C.orangeD})`,
            display:"flex",alignItems:"center",justifyContent:"center",fontSize:28}}>💪</div>
          <div>
            <div style={{color:C.text,fontWeight:900,fontSize:20}}>{member?.name}</div>
            <div style={{color:C.muted,fontSize:12,marginTop:3}}>{member?.id}</div>
            <div style={{color:C.muted,fontSize:12}}>📞 {member?.phone}</div>
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
          {[{lb:"จอง",v:myS.length,ic:"🎫",cl:C.orange},
            {lb:"เข้าร่วม",v:att,ic:"✅",cl:C.green},
            {lb:"No-show",v:member?.noShow||0,ic:"❌",cl:(member?.noShow||0)>=2?C.red:C.muted},
            {lb:"สิทธิ์",v:`${3-(member?.noShow||0)}/3`,ic:"🛡️",cl:C.sub}
          ].map(st=>(
            <div key={st.lb} style={{background:C.bg,borderRadius:12,padding:"12px 6px",textAlign:"center"}}>
              <div style={{fontSize:18,marginBottom:4}}>{st.ic}</div>
              <div style={{color:st.cl,fontWeight:900,fontSize:19}}>{st.v}</div>
              <div style={{color:C.muted,fontSize:10,marginTop:2}}>{st.lb}</div>
            </div>
          ))}
        </div>
      </Bx>

      {member?.suspended?(
        <Bx style={{padding:18,marginBottom:14,borderColor:"rgba(239,68,68,.4)"}}>
          <div style={{color:C.red,fontWeight:800,fontSize:15,marginBottom:8}}>🚫 บัญชีถูกระงับชั่วคราว</div>
          <div style={{color:C.muted,fontSize:13,lineHeight:1.7}}>
            สาเหตุ: ไม่เช็คอิน 3 ครั้ง<br/>
            คืนสิทธิ์: <span style={{color:C.red,fontWeight:700}}>
              {new Date(member.suspendedUntil).toLocaleDateString("th-TH",{day:"numeric",month:"long",year:"numeric"})}
            </span>
          </div>
        </Bx>
      ):(member?.noShow||0)>0?(
        <Bx style={{padding:18,marginBottom:14,borderColor:"rgba(245,158,11,.4)"}}>
          <div style={{color:C.amber,fontWeight:800,marginBottom:6}}>⚠️ คำเตือน</div>
          <div style={{color:C.muted,fontSize:13}}>
            มีประวัติ no-show <strong style={{color:C.amber}}>{member.noShow} ครั้ง</strong> จาก 3 ครั้ง<br/>
            ครบ 3 ครั้งจะถูกระงับสิทธิ์ 14 วันอัตโนมัติ
          </div>
        </Bx>
      ):(
        <Bx style={{padding:18,marginBottom:14,borderColor:"rgba(34,197,94,.3)"}}>
          <div style={{color:C.green,fontWeight:800,marginBottom:6}}>✅ สถานะปกติ</div>
          <div style={{color:C.muted,fontSize:13}}>ไม่มีประวัติ no-show — สิทธิ์การจองครบ</div>
        </Bx>
      )}

      <Bx style={{padding:18}}>
        <div style={{color:C.muted,fontSize:11,fontWeight:700,letterSpacing:2,marginBottom:14}}>กฎระบบจอง</div>
        {[["🚫","1 คน 1 สิทธิ์ต่อคลาส — จองแทนกันไม่ได้"],
          ["❌","ไม่เช็คอิน 3 ครั้ง → ระงับสิทธิ์ 14 วัน"],
          ["⏰","เช็คอินก่อนเวลา 5–10 นาที สายไม่เกิน 5 นาที"],
          ["✅","ยกเลิกก่อนคลาสเริ่ม ไม่นับ No-Show"]
        ].map(([ic,tx])=>(
          <div key={tx} style={{display:"flex",gap:10,marginBottom:11,alignItems:"flex-start"}}>
            <span style={{fontSize:16,flexShrink:0,lineHeight:1.4}}>{ic}</span>
            <span style={{color:C.muted,fontSize:13,lineHeight:1.6}}>{tx}</span>
          </div>
        ))}
      </Bx>
    </div>
  );
}

// ════════════════════════════════════════════════
// ADMIN — OVERVIEW
// ════════════════════════════════════════════════
function AdminOverview({sessions,members}) {
  const ts=fmtDate(TODAY);
  const todayS=Object.values(sessions).filter(s=>s.date===ts);
  const total=Object.values(sessions).reduce((n,s)=>n+s.bk.length,0);
  const susp=members.filter(m=>m.suspended).length;
  const warn=members.filter(m=>m.noShow>0&&!m.suspended).length;
  return (
    <div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:18}}>
        {[{lb:"คลาสวันนี้",v:todayS.length,ic:"📅",cl:C.orange},
          {lb:"จองวันนี้",v:todayS.reduce((n,s)=>n+s.bk.length,0),ic:"🎫",cl:C.green},
          {lb:"สมาชิก",v:members.length,ic:"👥",cl:C.purple},
          {lb:"ถูกระงับ",v:susp,ic:"🚫",cl:susp>0?C.red:C.muted}
        ].map(st=>(
          <Bx key={st.lb} style={{padding:"18px 14px"}}>
            <div style={{fontSize:22,marginBottom:8}}>{st.ic}</div>
            <div style={{color:st.cl,fontWeight:900,fontSize:30}}>{st.v}</div>
            <div style={{color:C.muted,fontSize:12,marginTop:4}}>{st.lb}</div>
          </Bx>
        ))}
      </div>
      {warn>0&&(
        <div style={{background:C.aM,border:"1px solid rgba(245,158,11,.3)",borderRadius:12,
          padding:"12px 16px",marginBottom:16}}>
          <span style={{color:C.amber,fontWeight:700}}>⚠️ สมาชิก {warn} คน</span>
          <span style={{color:C.muted,fontSize:13}}> มีประวัติ no-show — ควรติดตาม</span>
        </div>
      )}
      <div style={{color:C.muted,fontSize:11,fontWeight:700,letterSpacing:2,marginBottom:12}}>คลาสวันนี้</div>
      {todayS.sort((a,b)=>a.t.localeCompare(b.t)).map(s=>{
        const pr=Object.values(s.att).filter(v=>v==="present").length;
        const ns=Object.values(s.att).filter(v=>v==="noshow").length;
        const pn=s.bk.length-pr-ns;
        return (
          <Bx key={s.id} style={{padding:16,marginBottom:10}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{color:C.text,fontWeight:700,fontSize:15}}>{s.ico} {s.name}</div>
                <div style={{color:C.muted,fontSize:12}}>{s.t}–{et(s.t,s.dur)} · {s.ins}</div>
              </div>
              <Pill text={`${s.bk.length}/${s.cap}`} color={s.col} bg={`${s.col}18`}/>
            </div>
            <div style={{marginTop:12}}><Chip n={s.bk.length} cap={s.cap}/></div>
            {s.bk.length>0&&(
              <div style={{display:"flex",gap:8,marginTop:10,flexWrap:"wrap"}}>
                {pr>0&&<Pill text={`✓ มา ${pr}`} color={C.green} bg={C.gM} sz={11}/>}
                {ns>0&&<Pill text={`✗ ไม่มา ${ns}`} color={C.red} bg={C.rM} sz={11}/>}
                {pn>0&&<Pill text={`⏳ รอ ${pn}`} color={C.muted} bg={C.border} sz={11}/>}
              </div>
            )}
          </Bx>
        );
      })}
    </div>
  );
}

// ════════════════════════════════════════════════
// ADMIN — ATTENDANCE
// ════════════════════════════════════════════════
function AdminAttend({sessions,members,onMark}) {
  const [day,setDay]=useState(0);
  const ds=fmtDate(dayShift(TODAY,day));
  const list=Object.values(sessions).filter(s=>s.date===ds).sort((a,b)=>a.t.localeCompare(b.t));
  return (
    <div>
      <DayStrip selDay={day} setSelDay={setDay} sessions={sessions}/>
      {list.length===0?(
        <div style={{textAlign:"center",padding:"40px 0",color:C.muted}}>ไม่มีคลาสวันนี้</div>
      ):list.map(s=>(
        <Bx key={s.id} style={{marginBottom:14,overflow:"hidden"}}>
          <div style={{height:3,background:s.col}}/>
          <div style={{padding:16}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <div>
                <div style={{color:C.text,fontWeight:700,fontSize:15}}>{s.ico} {s.name}</div>
                <div style={{color:C.muted,fontSize:12}}>{s.t} · {s.ins} · {s.bk.length}/{s.cap} คน</div>
              </div>
              <Pill text={`${s.bk.length} คน`} color={s.col} bg={`${s.col}18`}/>
            </div>
            {s.bk.length===0?(
              <div style={{color:C.muted,fontSize:13,textAlign:"center",padding:"8px 0"}}>ยังไม่มีการจอง</div>
            ):s.bk.map(mid=>{
              const m=members.find(x=>x.id===mid); if (!m) return null;
              const att=s.att[mid];
              return (
                <div key={mid} style={{display:"flex",alignItems:"center",justifyContent:"space-between",
                  padding:"10px 0",borderBottom:`1px solid ${C.border}`}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:36,height:36,borderRadius:"50%",flexShrink:0,
                      background:att==="present"?C.gM:att==="noshow"?C.rM:C.surfUp,
                      display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>
                      {att==="present"?"✅":att==="noshow"?"❌":"👤"}
                    </div>
                    <div>
                      <div style={{color:C.text,fontSize:13,fontWeight:600}}>{m.name}</div>
                      <div style={{color:C.muted,fontSize:11}}>{m.phone}</div>
                      {m.noShow>0&&!m.suspended&&<div style={{color:C.amber,fontSize:10}}>no-show {m.noShow}/3</div>}
                      {m.suspended&&<div style={{color:C.red,fontSize:10}}>ถูกระงับอยู่</div>}
                    </div>
                  </div>
                  <div style={{display:"flex",gap:6}}>
                    <button onClick={()=>onMark(s.id,mid,"present")} style={{
                      padding:"7px 11px",borderRadius:9,fontSize:12,fontWeight:700,cursor:"pointer",
                      background:att==="present"?C.green:C.gM,
                      border:`1px solid ${att==="present"?C.green:"rgba(34,197,94,.3)"}`,
                      color:att==="present"?"#fff":C.green}}>✓ มา</button>
                    <button onClick={()=>onMark(s.id,mid,"noshow")} style={{
                      padding:"7px 11px",borderRadius:9,fontSize:12,fontWeight:700,cursor:"pointer",
                      background:att==="noshow"?C.red:C.rM,
                      border:`1px solid ${att==="noshow"?C.red:"rgba(239,68,68,.3)"}`,
                      color:att==="noshow"?"#fff":C.red}}>✗ ไม่มา</button>
                  </div>
                </div>
              );
            })}
          </div>
        </Bx>
      ))}
    </div>
  );
}

// ════════════════════════════════════════════════
// ADMIN — MEMBERS
// ════════════════════════════════════════════════
function AdminMembers({members,sessions,onLift}) {
  return (
    <div>
      <div style={{color:C.muted,fontSize:11,fontWeight:700,letterSpacing:2,marginBottom:14}}>
        สมาชิกทั้งหมด {members.length} คน
      </div>
      {members.map(m=>{
        const myB=Object.values(sessions).filter(s=>s.bk.includes(m.id)).length;
        const myA=Object.values(sessions).filter(s=>s.att[m.id]==="present").length;
        return (
          <Bx key={m.id} style={{padding:16,marginBottom:10,
            borderColor:m.suspended?"rgba(239,68,68,.4)":m.noShow>=2?"rgba(245,158,11,.4)":C.border}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8}}>
              <div style={{display:"flex",gap:12,alignItems:"center",flex:1,minWidth:0}}>
                <div style={{width:46,height:46,borderRadius:"50%",flexShrink:0,
                  background:m.suspended?C.rM:m.noShow>=2?C.aM:C.oM,
                  display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>
                  {m.suspended?"🚫":m.noShow>=2?"⚠️":"💪"}
                </div>
                <div style={{minWidth:0}}>
                  <div style={{color:C.text,fontWeight:700,fontSize:14}}>{m.name}</div>
                  <div style={{color:C.muted,fontSize:11}}>{m.id} · {m.phone}</div>
                  <div style={{display:"flex",gap:10,marginTop:4,flexWrap:"wrap"}}>
                    <span style={{fontSize:11,color:C.sub}}>จอง {myB}</span>
                    <span style={{fontSize:11,color:C.green}}>เข้าร่วม {myA}</span>
                    {m.noShow>0&&<span style={{fontSize:11,color:m.noShow>=3?C.red:C.amber}}>no-show {m.noShow}/3</span>}
                    {m.suspended&&<span style={{fontSize:11,color:C.red}}>
                      ถึง {new Date(m.suspendedUntil).toLocaleDateString("th-TH",{month:"short",day:"numeric"})}
                    </span>}
                  </div>
                </div>
              </div>
              <div style={{flexShrink:0}}>
                {m.suspended?(
                  <button onClick={()=>onLift(m.id)} style={{padding:"8px 12px",background:C.gM,
                    border:"1px solid rgba(34,197,94,.3)",borderRadius:9,color:C.green,
                    fontSize:12,fontWeight:700,cursor:"pointer"}}>ปลดระงับ</button>
                ):m.noShow>=2?(
                  <Pill text="⚠️ เฝ้าระวัง" color={C.amber} bg={C.aM}/>
                ):(
                  <Pill text="✓ ปกติ" color={C.green} bg={C.gM}/>
                )}
              </div>
            </div>
          </Bx>
        );
      })}
    </div>
  );
}

// ════════════════════════════════════════════════
// ADMIN — REPORT
// ════════════════════════════════════════════════
function AdminReport({sessions,members,showToast}) {
  const total=Object.values(sessions).reduce((n,s)=>n+s.bk.length,0);
  const active=members.filter(m=>Object.values(sessions).some(s=>s.bk.includes(m.id))).length;
  return (
    <div>
      <Bx style={{padding:20,marginBottom:14}}>
        <div style={{color:C.text,fontWeight:800,fontSize:15,marginBottom:18}}>📊 Fill Rate สัปดาห์นี้</div>
        {CLS.map(cl=>{
          const clS=Object.values(sessions).filter(s=>s.cid===cl.id);
          const tot=clS.reduce((n,s)=>n+s.bk.length,0);
          const cap=clS.reduce((n,s)=>n+s.cap,0);
          const pct=cap>0?Math.round(tot/cap*100):0;
          return (
            <div key={cl.id} style={{marginBottom:16}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                <span style={{color:C.sub,fontSize:13}}>{cl.ico} {cl.name}</span>
                <div style={{display:"flex",gap:8,alignItems:"center"}}>
                  <span style={{color:C.muted,fontSize:11}}>{tot}/{cap}</span>
                  <span style={{color:cl.col,fontWeight:800,fontSize:14}}>{pct}%</span>
                </div>
              </div>
              <div style={{height:7,background:C.border,borderRadius:4,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${pct}%`,background:cl.col,borderRadius:4,transition:"width .5s"}}/>
              </div>
            </div>
          );
        })}
      </Bx>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
        <div onClick={()=>showToast("📊 ส่งข้อมูลไปยัง Google Sheets แล้ว! (demo)","ok")}
          style={{...{background:C.gM,border:"1px solid rgba(34,197,94,.3)",borderRadius:16,
            padding:18,cursor:"pointer",textAlign:"center"}}}>
          <div style={{fontSize:30,marginBottom:8}}>📊</div>
          <div style={{color:C.green,fontWeight:700,fontSize:13}}>Google Sheets</div>
          <div style={{color:C.muted,fontSize:11,marginTop:2}}>Export รายงาน</div>
        </div>
        <div onClick={()=>showToast("💬 ส่งรายงานไปยัง LINE Notify แล้ว! (demo)","ok")}
          style={{background:"rgba(0,180,15,.08)",border:"1px solid rgba(0,180,15,.3)",
            borderRadius:16,padding:18,cursor:"pointer",textAlign:"center"}}>
          <div style={{fontSize:30,marginBottom:8}}>💬</div>
          <div style={{color:"#00B900",fontWeight:700,fontSize:13}}>LINE Notify</div>
          <div style={{color:C.muted,fontSize:11,marginTop:2}}>ส่งสรุปคลาส</div>
        </div>
      </div>

      <Bx style={{padding:16}}>
        <div style={{color:C.muted,fontSize:11,fontWeight:700,letterSpacing:1,marginBottom:12}}>สรุปรวม</div>
        {[["จองทั้งหมดสัปดาห์นี้",`${total} ครั้ง`],
          ["สมาชิกที่ใช้งาน",`${active}/${members.length} คน`],
          ["คลาสทั้งหมด",`${Object.keys(sessions).length} คลาส`],
          ["สมาชิกถูกระงับ",`${members.filter(m=>m.suspended).length} คน`]
        ].map(([lb,v])=>(
          <div key={lb} style={{display:"flex",justifyContent:"space-between",
            padding:"9px 0",borderBottom:`1px solid ${C.border}`}}>
            <span style={{color:C.muted,fontSize:13}}>{lb}</span>
            <span style={{color:C.text,fontWeight:700,fontSize:13}}>{v}</span>
          </div>
        ))}
      </Bx>
    </div>
  );
}

// ════════════════════════════════════════════════
// ROOT APP
// ════════════════════════════════════════════════
export default function App() {
  const [auth,    setAuth]    = useState(null);
  const [members, setMembers] = useState(INIT_MEM);
  const [sessions,setSessions]= useState(()=>buildSessions());
  const [view,    setView]    = useState("schedule");
  const [toast,   setToast]   = useState(null);

  const showToast = useCallback((msg,ty="ok")=>{
    setToast({msg,ty}); setTimeout(()=>setToast(null),3200);
  },[]);

  const login  = useCallback(a=>{setAuth(a);setView(a.type==="admin"?"overview":"schedule");},[]);
  const logout = useCallback(()=>{setAuth(null);setView("schedule");},[]);

  const cur = useMemo(()=>auth?.mid?members.find(m=>m.id===auth.mid):null,[auth,members]);

  const book = useCallback(sid=>{
    const m=members.find(x=>x.id===auth?.mid); if (!m) return;
    if (m.suspended){showToast("🚫 บัญชีถูกระงับ ไม่สามารถจองได้","err");return;}
    const s=sessions[sid]; if (!s) return;
    if (s.bk.includes(m.id)){showToast("คุณได้จองคลาสนี้แล้ว","warn");return;}
    if (s.bk.length>=s.cap){showToast("คลาสเต็มแล้ว","err");return;}
    setSessions(p=>({...p,[sid]:{...p[sid],bk:[...p[sid].bk,m.id]}}));
    showToast(`✅ จอง ${s.name} สำเร็จ!`,"ok");
  },[auth,members,sessions,showToast]);

  const cancel = useCallback(sid=>{
    const mid=auth?.mid;
    setSessions(p=>({...p,[sid]:{...p[sid],bk:p[sid].bk.filter(x=>x!==mid)}}));
    showToast("ยกเลิกการจองแล้ว","warn");
  },[auth,showToast]);

  const checkin = useCallback(sid=>{
    const mid=auth?.mid, s=sessions[sid]; if (!s||!mid) return;
    if (s.att[mid]==="present"){showToast("เช็คอินแล้ว ✅","warn");return;}
    setSessions(p=>({...p,[sid]:{...p[sid],att:{...p[sid].att,[mid]:"present"}}}));
    showToast(`🎉 เช็คอินสำเร็จ! สนุกกับ ${s.name}`,"ok");
  },[auth,sessions,showToast]);

  const markAtt = useCallback((sid,mid,status)=>{
    setSessions(prev=>{
      if (prev[sid]?.att[mid]===status) return prev;
      const updated={...prev,[sid]:{...prev[sid],att:{...prev[sid].att,[mid]:status}}};
      if (status==="noshow") {
        setMembers(p2=>p2.map(m=>{
          if (m.id!==mid) return m;
          const n=m.noShow+1;
          if (n>=3&&!m.suspended){
            showToast(`🚫 ${m.name} ถูกระงับ 14 วัน (no-show ครั้งที่ 3)`,"warn");
            return {...m,noShow:n,suspended:true,suspendedUntil:fmtDate(dayShift(TODAY,14))};
          }
          if (!m.suspended) showToast(`⚠️ ${m.name} no-show ครั้งที่ ${n}/3`,"warn");
          return {...m,noShow:n};
        }));
      }
      return updated;
    });
  },[showToast]);

  const liftBan = useCallback(mid=>{
    setMembers(p=>p.map(m=>m.id!==mid?m:{...m,suspended:false,suspendedUntil:null,noShow:0}));
    showToast("✅ ยกเลิกการระงับสำเร็จ","ok");
  },[showToast]);

  if (!auth) return <LoginScreen onLogin={login}/>;

  const isAdmin=auth.type==="admin";
  const NAV=isAdmin?[
    {id:"overview",ic:"📊",lb:"ภาพรวม"},
    {id:"attend",  ic:"✅",lb:"เข้าร่วม"},
    {id:"members", ic:"👥",lb:"สมาชิก"},
    {id:"report",  ic:"📋",lb:"รายงาน"},
  ]:[
    {id:"schedule",   ic:"📅",lb:"ตารางคลาส"},
    {id:"myBookings", ic:"🎫",lb:"การจองของฉัน"},
    {id:"checkin",    ic:"📲",lb:"เช็คอิน"},
    {id:"profile",    ic:"👤",lb:"โปรไฟล์"},
  ];
  const TITLE={schedule:"ตารางคลาส",myBookings:"การจองของฉัน",checkin:"เช็คอิน",profile:"โปรไฟล์",
    overview:"Admin Dashboard",attend:"บันทึกเข้าร่วม",members:"จัดการสมาชิก",report:"รายงาน"};

  return (
    <div style={{minHeight:"100vh",background:C.bg,maxWidth:440,margin:"0 auto",
      fontFamily:"'Prompt','Sarabun',system-ui,sans-serif",position:"relative"}}>
      <Toast t={toast}/>

      {/* Header */}
      <div style={{padding:"16px 18px 14px",display:"flex",justifyContent:"space-between",alignItems:"center",
        position:"sticky",top:0,background:C.bg,zIndex:50,borderBottom:`1px solid ${C.border}`}}>
        <div>
          <div style={{fontSize:9,color:C.orange,fontWeight:800,letterSpacing:4,marginBottom:2}}>APEX FITNESS</div>
          <div style={{fontSize:20,fontWeight:900,color:C.text,lineHeight:1.1}}>{TITLE[view]||"Admin"}</div>
        </div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          {!isAdmin&&cur?.suspended&&<Pill text="🚫 ระงับ" color={C.red} bg={C.rM}/>}
          {!isAdmin&&!cur?.suspended&&(cur?.noShow||0)>0&&<Pill text={`⚠️ ${cur.noShow}/3`} color={C.amber} bg={C.aM}/>}
          {isAdmin
            ?<div style={{fontSize:12,color:C.orange,fontWeight:800}}>👑 Admin</div>
            :<div style={{fontSize:12,textAlign:"right"}}>
              <div style={{fontWeight:700,color:C.sub}}>{cur?.name?.split(" ")[0]}</div>
              <div style={{fontSize:10,color:C.muted}}>{cur?.id}</div>
            </div>
          }
          <button onClick={logout} style={{background:C.surf,border:`1px solid ${C.border}`,
            borderRadius:9,padding:"6px 11px",color:C.muted,fontSize:12,cursor:"pointer"}}>ออก</button>
        </div>
      </div>

      {/* Page content */}
      <div style={{padding:"16px 16px",paddingBottom:90,minHeight:"calc(100vh - 62px)"}}>
        {isAdmin?(
          <>
            {view==="overview"&&<AdminOverview sessions={sessions} members={members}/>}
            {view==="attend"  &&<AdminAttend   sessions={sessions} members={members} onMark={markAtt}/>}
            {view==="members" &&<AdminMembers  sessions={sessions} members={members} onLift={liftBan}/>}
            {view==="report"  &&<AdminReport   sessions={sessions} members={members} showToast={showToast}/>}
          </>
        ):(
          <>
            {view==="schedule"   &&<ScheduleView sessions={sessions} member={cur} onBook={book} onCancel={cancel}/>}
            {view==="myBookings" &&<BookingsView sessions={sessions} member={cur} onCancel={cancel} onCheckin={checkin}/>}
            {view==="checkin"    &&<CheckinView  sessions={sessions} member={cur} onCheckin={checkin}/>}
            {view==="profile"    &&<ProfileView  member={cur} sessions={sessions}/>}
          </>
        )}
      </div>

      {/* Bottom nav */}
      <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",
        width:"100%",maxWidth:440,background:C.surf,borderTop:`1px solid ${C.border}`,
        padding:"10px 0 20px",display:"flex",justifyContent:"space-around",zIndex:50}}>
        {NAV.map(n=>{
          const act=view===n.id;
          return (
            <button key={n.id} onClick={()=>setView(n.id)} style={{
              display:"flex",flexDirection:"column",alignItems:"center",gap:4,
              background:"none",border:"none",cursor:"pointer",minWidth:56,
              color:act?C.orange:C.muted}}>
              <span style={{fontSize:22}}>{n.ic}</span>
              <span style={{fontSize:10,fontWeight:act?800:400}}>{n.lb}</span>
              {act&&<div style={{width:18,height:2,background:C.orange,borderRadius:2}}/>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

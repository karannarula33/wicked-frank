import { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from '@supabase/supabase-js';

/* ════════════════════════════════════════════════════════════════
   WICKED FRANK — Limited Drop Ordering Platform
   ════════════════════════════════════════════════════════════════ */

const CFG = {
  BRAND: "Wicked Frank",
  TAG: "Gourmet Tacos & Dogs — Limited Drops",
  DROP_TIME: "2026-05-19T12:00:00+05:30", 
  DEL_FEE: 49,
};

// Initialize Supabase Client
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

/* ── tiny helpers ───────────────────────────────────── */
const badgeC = { HERO:"bg-amber-500/20 text-amber-300 border-amber-500/30", NEW:"bg-emerald-500/20 text-emerald-300 border-emerald-500/30", VEG:"bg-green-500/20 text-green-300 border-green-500/30", SIGNATURE:"bg-rose-500/20 text-rose-300 border-rose-500/30", SIDE:"bg-sky-500/20 text-sky-300 border-sky-500/30" };
const Badge = ({t}) => <span className={`inline-block px-2 py-0.5 text-[10px] font-bold tracking-widest uppercase border rounded-full ${badgeC[t]||"bg-zinc-700/50 text-zinc-300 border-zinc-600/30"}`}>{t}</span>;
const Dot = ({v}) => <span className={`inline-flex items-center justify-center w-4 h-4 border-2 rounded-sm mr-1.5 shrink-0 ${v?"border-green-500":"border-red-500"}`}><span className={`block w-2 h-2 rounded-full ${v?"bg-green-500":"bg-red-500"}`}/></span>;
const tn = {fontVariantNumeric:"tabular-nums"};

/* ── Countdown ──────────────────────────────────────── */
function Countdown({target,onDone}){
  const [t,setT]=useState(null);
  useEffect(()=>{
    const f=()=>{const d=new Date(target).getTime()-Date.now();if(d<=0){onDone?.();return;}setT({d:Math.floor(d/864e5),h:Math.floor(d%864e5/36e5),m:Math.floor(d%36e5/6e4),s:Math.floor(d%6e4/1e3)});};
    f();const i=setInterval(f,1e3);return()=>clearInterval(i);
  },[target,onDone]);
  if(!t)return null;
  return(
    <div className="text-center py-10">
      <p className="text-xs tracking-[0.3em] text-zinc-500 uppercase mb-5" style={{fontFamily: "'DM Mono', monospace"}}>Next drop opens in</p>
      <div className="flex justify-center gap-3">
        {[["DAYS",t.d],["HRS",t.h],["MIN",t.m],["SEC",t.s]].map(([l,v])=>(
          <div key={l} className="flex flex-col items-center">
            <div className="w-16 h-16 flex items-center justify-center bg-[#1a1a1c] border border-[#ece5d2]/10 rounded-lg">
              <span className="text-2xl font-bold text-[#ece5d2]" style={{fontFamily: "'DM Mono', monospace", ...tn}}>{String(v).padStart(2,"0")}</span>
            </div>
            <span className="text-[9px] tracking-[0.2em] text-[#e5a33a] mt-2 font-bold" style={{fontFamily: "'DM Mono', monospace"}}>{l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Inventory bar ──────────────────────────────────── */
function InvBar({rem,tot}){
  const p=rem/tot*100,lo=p<=20,out=rem<=0;
  return(
    <div className="mt-2">
      <div className="flex justify-between items-center mb-1">
        <span className={`text-[10px] font-bold tracking-wider uppercase ${out?"text-[#7a1f18]":lo?"text-[#e5a33a]":"text-zinc-500"}`} style={{fontFamily: "'DM Mono', monospace"}}>{out?"SOLD OUT":`${rem} of ${tot} left`}</span>
        {lo&&!out&&<span className="text-[10px] text-[#e5a33a] animate-pulse" style={{fontFamily: "'DM Mono', monospace"}}>⚡ Going fast</span>}
      </div>
      <div className="h-1 bg-zinc-900 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ${out?"bg-[#7a1f18]":lo?"bg-[#e5a33a]":"bg-emerald-500"}`} style={{width:`${p}%`}}/>
      </div>
    </div>
  );
}

/* ── Branded Item card ──────────────────────────────────────── */
function Card({it,onAdd,qty}){
  const out = it.rem <= 0;
  return(
    <div className={`border border-[#ece5d2]/10 bg-[#1a1a1c] rounded-2xl overflow-hidden flex flex-col transition-all duration-300 ${out?"opacity-50":""} mb-6`}>
      <div className="relative h-48 w-full bg-black">
        <img src={it.img} alt={it.name} className={`w-full h-full object-cover opacity-90 transition-transform duration-500 ${out?"grayscale":"hover:scale-105"}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a1c] via-transparent to-transparent opacity-80"/>
        {it.tag && (
          <div className="absolute top-3 left-3 bg-[#7a1f18] text-[#ece5d2] px-2 py-1 rounded text-[10px] font-medium uppercase tracking-widest" style={{fontFamily: "'DM Mono', monospace"}}>
            {it.tag}
          </div>
        )}
        {out && <div className="absolute inset-0 flex items-center justify-center bg-black/60"><span className="text-2xl font-black tracking-widest text-red-500" style={{transform:"rotate(-12deg)"}}>SOLD OUT</span></div>}
      </div>
      
      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-2xl text-[#ece5d2]" style={{fontFamily: "'Fraunces', serif", fontStyle: "italic", fontWeight: 900}}>
            {it.name}
          </h3>
          <span className="text-[#e5a33a] text-lg font-medium" style={{fontFamily: "'DM Mono', monospace"}}>
            ₹{it.price}
          </span>
        </div>
        <p className="text-zinc-400 text-sm mb-5 leading-relaxed" style={{fontFamily: "'Inter', sans-serif"}}>
          {it.description}
        </p>
        
        <div className="mt-auto flex flex-col gap-3">
          <InvBar rem={it.rem} tot={it.tot} />
          
          {qty > 0 ? (
            <div className="flex items-center justify-between bg-amber-500/10 border border-[#e5a33a]/30 rounded-lg px-3 py-2 mt-1">
              <button onClick={()=>onAdd(it.id,-1)} className="w-8 h-8 flex items-center justify-center bg-[#0f0f10] rounded-md text-[#ece5d2] hover:bg-zinc-800 text-lg font-bold">−</button>
              <span className="text-[#e5a33a] font-bold font-mono text-lg">{qty}</span>
              <button onClick={()=>onAdd(it.id,1)} disabled={qty>=3||out} className="w-8 h-8 flex items-center justify-center bg-[#0f0f10] rounded-md text-[#ece5d2] hover:bg-zinc-800 text-lg font-bold disabled:opacity-30">+</button>
            </div>
          ) : (
            <button onClick={()=>onAdd(it.id,1)} disabled={out} className="w-full bg-[#ece5d2] text-[#0f0f10] hover:bg-[#e5a33a] disabled:bg-zinc-800 disabled:text-zinc-500 transition-colors py-3 rounded-xl text-xs font-bold tracking-[0.2em] uppercase mt-1" style={{fontFamily: "'DM Mono', monospace"}}>
              {out ? "Sold Out" : "Add to Cart"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Cart bar ───────────────────────────────────────── */
function CartBar({cart,items,fee,onGo}){
  const ents=Object.entries(cart).filter(([,q])=>q>0);
  if(!ents.length)return null;
  let sub=0; ents.forEach(([id,q])=>{const i=items.find(x=>x.id===id);if(i)sub+=i.price*q;});
  const total=sub+fee, cnt=ents.reduce((a,[,q])=>a+q,0);
  return(
    <div className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-4" style={{pointerEvents:"none"}}>
      <div className="max-w-lg mx-auto" style={{pointerEvents:"auto"}}>
        <div className="bg-[#1a1a1c]/95 border border-[#ece5d2]/20 rounded-2xl shadow-2xl p-4" style={{backdropFilter:"blur(20px)"}}>
          <div className="space-y-1.5 mb-3" style={{fontFamily: "'Inter', sans-serif"}}>
            {ents.map(([id,q])=>{const i=items.find(x=>x.id===id);if(!i)return null;return(
              <div key={id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2"><span className="text-[#ece5d2] font-semibold">{i.name}</span><span className="text-zinc-500">×{q}</span></div>
                <span className="text-[#ece5d2]" style={tn}>₹{i.price*q}</span>
              </div>
            );})}
            <div className="flex justify-between text-xs text-zinc-500 pt-2 border-t border-zinc-800"><span>Delivery</span><span>₹{fee}</span></div>
          </div>
          <button onClick={onGo} className="w-full flex items-center justify-between bg-[#ece5d2] hover:bg-[#e5a33a] text-[#0f0f10] font-bold py-3.5 px-5 rounded-xl transition-all active:scale-[0.98]">
            <span className="text-sm tracking-widest uppercase" style={{fontFamily: "'DM Mono', monospace"}}>{cnt} ITEM{cnt>1?"S":""} · PRE-BOOK NOW</span>
            <span className="text-lg font-bold" style={{fontFamily: "'DM Mono', monospace", ...tn}}>₹{total}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Checkout ───────────────────────────────────────── */
function CO({cart,items,fee,onX,onDone}){
  const [step,setStep]=useState("phone");
  const [ph,setPh]=useState("");
  const [otp,setOtp]=useState("");
  const [otpOk,setOtpOk]=useState(false);
  const [nm,setNm]=useState("");
  const [ad,setAd]=useState("");
  const [lm,setLm]=useState("");
  const [er,setEr]=useState("");
  const oid=useRef(Math.random().toString(36).substr(2,8).toUpperCase());

  const ents=Object.entries(cart).filter(([,q])=>q>0);
  let sub=0; ents.forEach(([id,q])=>{const i=items.find(x=>x.id===id);if(i)sub+=i.price*q;});
  const total=sub+fee;

  const ic="w-full px-4 py-3 bg-[#1a1a1c] border border-zinc-800 rounded-lg text-[#ece5d2] text-sm placeholder:text-zinc-600 focus:outline-none focus:border-[#e5a33a]/50 transition-colors";
  const bc="w-full py-3 bg-[#ece5d2] hover:bg-[#e5a33a] text-[#0f0f10] font-bold tracking-widest uppercase rounded-xl transition-all active:scale-[0.98] mt-2";

  return(
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center" style={{fontFamily: "'Inter', sans-serif"}}>
      <div className="absolute inset-0 bg-black/80" style={{backdropFilter:"blur(8px)"}} onClick={step!=="processing"?onX:undefined}/>
      <div className="relative w-full max-w-md bg-[#0f0f10] border border-zinc-800 rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[85vh] overflow-y-auto">
        <div className="sticky top-0 bg-[#0f0f10]/95 border-b border-zinc-800/50 px-5 py-4 flex items-center justify-between z-10" style={{backdropFilter:"blur(10px)"}}>
          <h2 className="text-xl font-bold text-[#ece5d2]" style={{fontFamily: "'Fraunces', serif", fontStyle: "italic"}}>
            {step==="phone"&&"Verify Phone"}{step==="details"&&"Drop Day Details"}{step==="processing"&&"Processing…"}{step==="done"&&"Order Confirmed"}
          </h2>
          {step!=="processing"&&step!=="done"&&<button onClick={onX} className="w-8 h-8 flex items-center justify-center rounded-full bg-zinc-900 text-zinc-400 hover:text-zinc-200">✕</button>}
        </div>
        <div className="p-5">
          {er&&<div className="mb-4 px-3 py-2 bg-[#7a1f18]/20 border border-[#7a1f18]/50 rounded-lg text-sm text-[#e5a33a]">{er}</div>}

          {step==="phone"&&(
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-zinc-500 uppercase tracking-wider mb-1.5" style={{fontFamily: "'DM Mono', monospace"}}>Phone Number</label>
                <div className="flex gap-2">
                  <span className="flex items-center px-3 bg-[#1a1a1c] border border-zinc-800 rounded-lg text-zinc-400 text-sm">+91</span>
                  <input type="tel" maxLength={10} value={ph} onChange={e=>setPh(e.target.value.replace(/\D/g,""))} placeholder="9876543210" className={ic+" flex-1"} autoFocus/>
                </div>
              </div>
              {!otpOk?<button onClick={()=>{if(ph.length!==10){setEr("Enter valid 10-digit number");return;}setEr("");setOtpOk(true);}} className={bc} style={{fontFamily: "'DM Mono', monospace"}}>SEND OTP</button>:(
                <>
                  <div>
                    <label className="block text-xs text-zinc-500 uppercase tracking-wider mb-1.5" style={{fontFamily: "'DM Mono', monospace"}}>Enter OTP</label>
                    <input type="tel" maxLength={4} value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,""))} placeholder="1234" className={ic+" text-center tracking-[0.8em] font-mono"} autoFocus/>
                    <p className="text-xs text-zinc-600 mt-1.5">Demo — enter any 4 digits</p>
                  </div>
                  <button onClick={()=>{if(otp.length<4){setEr("Enter 4-digit OTP");return;}setEr("");setStep("details");}} className={bc} style={{fontFamily: "'DM Mono', monospace"}}>VERIFY & CONTINUE</button>
                </>
              )}
            </div>
          )}

          {step==="details"&&(
            <div className="space-y-4">
              <div><label className="block text-xs text-zinc-500 uppercase tracking-wider mb-1.5" style={{fontFamily: "'DM Mono', monospace"}}>Your Name</label><input type="text" value={nm} onChange={e=>setNm(e.target.value)} placeholder="Your name" className={ic} autoFocus/></div>
              <div><label className="block text-xs text-zinc-500 uppercase tracking-wider mb-1.5" style={{fontFamily: "'DM Mono', monospace"}}>Delivery Address</label><textarea value={ad} onChange={e=>setAd(e.target.value)} placeholder="Full address with pin code" rows={3} className={ic+" resize-none"}/></div>
              <div><label className="block text-xs text-zinc-500 uppercase tracking-wider mb-1.5" style={{fontFamily: "'DM Mono', monospace"}}>Landmark (optional)</label><input type="text" value={lm} onChange={e=>setLm(e.target.value)} placeholder="Near…" className={ic}/></div>

              <div className="bg-[#1a1a1c] border border-zinc-800/50 rounded-xl p-4 space-y-2 mt-4">
                {ents.map(([id,q])=>{const i=items.find(x=>x.id===id);if(!i)return null;return <div key={id} className="flex justify-between text-sm text-[#ece5d2]/80"><span>{i.name} × {q}</span><span style={tn}>₹{i.price*q}</span></div>;})}
                <div className="flex justify-between text-xs text-zinc-500 pt-2 border-t border-zinc-800/50"><span>Delivery</span><span>₹{fee}</span></div>
                <div className="flex justify-between text-base font-bold text-[#ece5d2] pt-2 border-t border-zinc-800/50"><span style={{fontFamily: "'DM Mono', monospace"}}>TOTAL</span><span style={tn}>₹{total}</span></div>
              </div>

              <button onClick={()=>{if(!nm.trim()||!ad.trim()){setEr("Name and address required");return;}setEr("");setStep("processing");setTimeout(()=>{setStep("done");onDone({ph,nm,ad,lm,total,items:ents.map(([id,q])=>({id,q})),oid:oid.current});},2200);}} className={bc+" text-lg"} style={{fontFamily: "'DM Mono', monospace"}}>PRE-BOOK ₹{total}</button>
              <p className="text-center text-[10px] text-zinc-600">Powered by Razorpay</p>
            </div>
          )}

          {step==="processing"&&<div className="py-14 text-center"><div className="w-12 h-12 border-4 border-[#e5a33a] border-t-transparent rounded-full animate-spin mx-auto"/><p className="text-[#ece5d2]/80 text-sm mt-4">Securing your drop…</p></div>}

          {step==="done"&&(
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 bg-[#e5a33a]/20 rounded-full flex items-center justify-center mx-auto"><span className="text-3xl text-[#e5a33a]">✓</span></div>
              <div>
                <h3 className="text-2xl font-bold text-[#ece5d2]" style={{fontFamily: "'Fraunces', serif", fontStyle: "italic"}}>You're on the list!</h3>
                <p className="text-[#e5a33a] text-sm mt-1" style={{fontFamily: "'DM Mono', monospace"}}>Order #{oid.current}</p>
                <p className="text-[#ece5d2]/80 text-xs mt-3 px-4">Your drop is secured. We will text you on Drop Day before dispatch.</p>
              </div>
              <div className="bg-[#1a1a1c] border border-zinc-800/50 rounded-xl p-4 text-left space-y-1">
                <p className="text-[10px] text-zinc-500 tracking-wider uppercase mb-1" style={{fontFamily: "'DM Mono', monospace"}}>DELIVERING TO</p>
                <p className="text-sm font-bold text-[#ece5d2]">{nm}</p>
                <p className="text-xs text-zinc-400">{ad}</p>
                <p className="text-[10px] text-[#e5a33a] mt-3 uppercase tracking-wider" style={{fontFamily: "'DM Mono', monospace"}}>Delivered on Drop Day</p>
              </div>
              <button onClick={onX} className="w-full py-3 bg-[#1a1a1c] hover:bg-zinc-800 border border-zinc-800 text-[#ece5d2] tracking-widest font-bold rounded-xl transition-all" style={{fontFamily: "'DM Mono', monospace"}}>DONE</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Feedback ───────────────────────────────────────── */
function FB({items,onX,onSub}){
  const [r,setR]=useState(0);
  const [fv,setFv]=useState("");
  const [cm,setCm]=useState("");
  const [ok,setOk]=useState(false);
  return(
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center" style={{fontFamily: "'Inter', sans-serif"}}>
      <div className="absolute inset-0 bg-black/80" style={{backdropFilter:"blur(8px)"}} onClick={onX}/>
      <div className="relative w-full max-w-md bg-[#0f0f10] border border-zinc-800 rounded-t-3xl sm:rounded-3xl shadow-2xl p-6">
        {ok?(
          <div className="py-8 text-center space-y-3">
            <span className="text-4xl block">🙏</span>
            <h3 className="text-2xl font-bold text-[#ece5d2]" style={{fontFamily: "'Fraunces', serif", fontStyle: "italic"}}>Thanks for the feedback!</h3>
            <p className="text-sm text-zinc-400">Helps us make every drop better.</p>
            <button onClick={onX} className="mt-4 px-6 py-2.5 bg-[#1a1a1c] border border-zinc-800 hover:bg-zinc-800 text-[#ece5d2] tracking-widest text-xs font-bold rounded-xl transition-all" style={{fontFamily: "'DM Mono', monospace"}}>CLOSE</button>
          </div>
        ):(
          <>
            <h2 className="text-xl font-bold text-[#ece5d2] mb-5" style={{fontFamily: "'Fraunces', serif", fontStyle: "italic"}}>How was your order?</h2>
            <div className="mb-5">
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-2" style={{fontFamily: "'DM Mono', monospace"}}>Overall</p>
              <div className="flex gap-2">{[1,2,3,4,5].map(n=><button key={n} onClick={()=>setR(n)} className={`w-10 h-10 rounded-lg text-lg transition-all ${r>=n?"bg-[#e5a33a] text-black":"bg-[#1a1a1c] border border-zinc-800 text-zinc-600 hover:bg-zinc-800"}`}>★</button>)}</div>
            </div>
            <div className="mb-5">
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-2" style={{fontFamily: "'DM Mono', monospace"}}>Favourite</p>
              <div className="flex flex-wrap gap-2">{items.map(i=><button key={i.id} onClick={()=>setFv(i.id)} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${fv===i.id?"bg-[#e5a33a]/10 text-[#e5a33a] border-[#e5a33a]/40":"bg-[#1a1a1c] text-zinc-400 border-zinc-800 hover:border-zinc-700"}`}>{i.name}</button>)}</div>
            </div>
            <div className="mb-6">
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-2" style={{fontFamily: "'DM Mono', monospace"}}>Comments</p>
              <textarea value={cm} onChange={e=>setCm(e.target.value)} placeholder="What did you love? What can we improve?" rows={3} className="w-full px-4 py-3 bg-[#1a1a1c] border border-zinc-800 rounded-lg text-[#ece5d2] text-sm placeholder:text-zinc-700 focus:outline-none focus:border-[#e5a33a]/50 transition-colors resize-none"/>
            </div>
            <button onClick={()=>{onSub?.({r,fv,cm});setOk(true);}} disabled={!r} className="w-full py-3 bg-[#ece5d2] hover:bg-[#e5a33a] text-[#0f0f10] tracking-widest text-sm font-bold rounded-xl transition-all active:scale-[0.98] disabled:opacity-30 disabled:bg-zinc-800 disabled:text-zinc-500" style={{fontFamily: "'DM Mono', monospace"}}>SUBMIT FEEDBACK</button>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Admin ──────────────────────────────────────────── */
function Adm({items,setItems,onX}){
  const u=(id,d)=>setItems(p=>p.map(i=>i.id===id?{...i,rem:Math.max(0,Math.min(i.tot,i.rem+d))}:i));
  return(
    <div className="fixed inset-0 z-[100] bg-black/98 overflow-y-auto" style={{fontFamily: "'Inter', sans-serif"}}>
      <div className="max-w-lg mx-auto p-5">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-[#ece5d2]" style={{fontFamily: "'Fraunces', serif", fontStyle: "italic"}}>🔧 Admin Panel</h2>
          <button onClick={onX} className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-lg text-sm hover:bg-zinc-800">Close</button>
        </div>
        <div className="space-y-3">
          {items.map(it=>(
            <div key={it.id} className="bg-[#1a1a1c] border border-zinc-800 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3"><span className="text-sm font-bold text-[#ece5d2]">{it.name}</span><span className="text-xs text-zinc-500">₹{it.price}</span></div>
              <div className="flex items-center gap-3">
                <button onClick={()=>u(it.id,-1)} className="w-8 h-8 bg-[#0f0f10] border border-zinc-800 rounded-md text-[#ece5d2] hover:bg-zinc-800 flex items-center justify-center font-bold">−</button>
                <span className="text-[#e5a33a] font-bold text-lg w-12 text-center font-mono" style={tn}>{it.rem}</span>
                <button onClick={()=>u(it.id,1)} className="w-8 h-8 bg-[#0f0f10] border border-zinc-800 rounded-md text-[#ece5d2] hover:bg-zinc-800 flex items-center justify-center font-bold">+</button>
                <span className="text-xs text-zinc-600">/ {it.tot}</span>
                <button onClick={()=>u(it.id,-it.rem)} className="ml-auto text-[10px] text-[#7a1f18] hover:text-red-400 font-bold uppercase tracking-widest" style={{fontFamily: "'DM Mono', monospace"}}>Sell Out</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   MAIN
   ════════════════════════════════════════════════════════════ */
export default function App(){
  const [items,setItems]=useState([]);
  const [cart,setCart]=useState({});
  const [live,setLive]=useState(true); 
  const [co,setCo]=useState(false);
  const [fb,setFb]=useState(false);
  const [adm,setAdm]=useState(false);
  const tp=useRef(0);

  // Fetch initial data from Supabase
  useEffect(() => {
    const fetchItems = async () => {
      const { data, error } = await supabase
        .from('items')
        .select('*')
        .order('price', { ascending: true }); // SET TO TRUE FOR PROPER SORTING

      if (error) {
        console.error("Error fetching items:", error);
        return;
      }

      if (data) {
        const formattedData = data.map(d => ({
          id: d.id,
          name: d.name,
          description: d.description, 
          price: d.price,
          img: d.img, 
          tag: d.tag,
          tot: Math.max(50, d.rem || 0), 
          rem: d.rem || 0
        }));
        setItems(formattedData);
      }
    };
    fetchItems();
  }, []);

  const add=useCallback((id,d)=>{
    setCart(p=>({...p,[id]:Math.max(0,Math.min(3,(p[id]||0)+d))}));
  },[]);

  const done = async (order) => {
    setCo(false); 
    setCart({});
    
    setItems(p=>p.map(it=>{const o=order.items.find(x=>x.id===it.id);return o?{...it,rem:Math.max(0,it.rem-o.q)}:it;}));

    const { error } = await supabase
      .from('orders')
      .insert([{
        order_ref: order.oid,
        customer_name: order.nm,
        phone: order.ph,
        address: order.ad,
        landmark: order.lm,
        items: order.items,
        total_amount: order.total,
        status: 'pending_payment'
      }]);

    if (error) {
      console.error("Failed to save order:", error);
      alert("Something went wrong saving your order. Please try again.");
      return;
    }
    setTimeout(()=>setFb(true),3500);
  };

  const tap=()=>{tp.current++;if(tp.current>=5){setAdm(true);tp.current=0;}setTimeout(()=>{tp.current=0;},2e3);};
  const tq=Object.values(cart).reduce((a,b)=>a+b,0);

  return(
    <div className="min-h-screen bg-[#0f0f10] text-[#ece5d2]" style={{fontFamily:"'Inter', sans-serif"}}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500;700&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,700;0,9..144,900;1,9..144,400;1,9..144,700;1,9..144,900&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"/>

      <header className="sticky top-0 z-40 bg-[#0f0f10]/90 border-b border-zinc-900" style={{backdropFilter:"blur(20px)"}}>
        <div className="max-w-lg mx-auto px-4 py-5 flex items-center justify-between">
          <div onClick={tap} className="select-none flex justify-center py-1" style={{cursor:"default"}}>
            <svg viewBox="0 0 500 300" className="h-20 md:h-24 w-auto drop-shadow-md">
              <text x="250" y="110" textAnchor="middle" fontFamily="Fraunces, serif" fontStyle="italic" fontWeight="900" fontSize="96" letterSpacing="-3.5" fill="#ece5d2">Wicked</text>
              <text x="250" y="210" textAnchor="middle" fontFamily="Fraunces, serif" fontStyle="italic" fontWeight="900" fontSize="96" letterSpacing="-3.5" fill="#ece5d2">Frank</text>
              <text x="250" y="262" textAnchor="middle" fontFamily="'DM Mono', monospace" fontWeight="500" fontSize="14" letterSpacing="6" fill="#e5a33a">HOT DOGS &amp; TACOS</text>
            </svg>
          </div>
          {live&&<div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#e5a33a]/10 border border-[#e5a33a]/20 rounded-full"><span className="w-1.5 h-1.5 bg-[#e5a33a] rounded-full animate-pulse"/><span className="text-[10px] text-[#e5a33a] font-bold tracking-widest uppercase" style={{fontFamily: "'DM Mono', monospace"}}>DROP LIVE</span></div>}
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pb-36">
        
        {/* HERO SECTION */}
        <div className="py-6 border-b border-zinc-900/50">
          <div className="relative overflow-hidden border border-[#ece5d2]/10 bg-[#1a1a1c] rounded-2xl p-6">
            <p className="text-[10px] text-[#7a1f18] tracking-[0.3em] font-bold uppercase mb-3" style={{fontFamily: "'DM Mono', monospace"}}>DROP #001</p>
            <h2 className="text-4xl font-black leading-tight mb-4" style={{fontFamily: "'Fraunces', serif", fontStyle: "italic"}}>
              <span className="text-[#ece5d2]">OG Hot Dogs.</span><br/>
              <span className="text-[#e5a33a]">Global Flavors.</span><br/>
              <span className="text-zinc-500 text-3xl">Limited Quantity.</span>
            </h2>
            <p className="text-sm text-[#ece5d2]/80 leading-relaxed" style={{fontFamily: "'Inter', sans-serif"}}>
              Gourmet hot dogs crafted with uncompromising ingredients and bold, globally-inspired profiles.<br/><br/>Pre-book your drop before the window closes.
            </p>
          </div>
        </div>

        {!live?(
          <Countdown target={CFG.DROP_TIME} onDone={()=>setLive(true)}/>
        ):(
          <>
            <div className="flex items-center justify-between py-5">
              <h3 className="text-[10px] tracking-[0.3em] font-bold text-zinc-500 uppercase" style={{fontFamily: "'DM Mono', monospace"}}>Today's Menu</h3>
              <span className="text-[10px] text-zinc-500 tracking-widest uppercase" style={{fontFamily: "'DM Mono', monospace"}}>{items.reduce((a,i)=>a+i.rem,0)} items left</span>
            </div>
            
            <div className="grid grid-cols-1 gap-4">{items.map(it=><Card key={it.id} it={it} onAdd={add} qty={cart[it.id]||0}/>)}</div>
            
            {/* HOW IT WORKS SECTION */}
            <div className="mt-8 space-y-4 mb-8">
              <div className="border border-[#ece5d2]/10 bg-[#1a1a1c] rounded-xl p-5">
                <h4 className="text-[10px] text-[#7a1f18] font-bold uppercase tracking-widest mb-4" style={{fontFamily: "'DM Mono', monospace"}}>How It Works</h4>
                <div className="space-y-4 text-sm text-[#ece5d2]/80 leading-relaxed" style={{fontFamily: "'Inter', sans-serif"}}>
                  <p><span className="text-[#e5a33a] font-bold mr-2 text-base" style={{fontFamily: "'DM Mono', monospace"}}>1.</span><strong className="text-[#ece5d2] font-semibold">Secure Your Drop</strong> — Select your items before the limited inventory sells out.</p>
                  <p><span className="text-[#e5a33a] font-bold mr-2 text-base" style={{fontFamily: "'DM Mono', monospace"}}>2.</span><strong className="text-[#ece5d2] font-semibold">Pre-Book & Pay</strong> — Lock in your order with your address and UPI.</p>
                  <p><span className="text-[#e5a33a] font-bold mr-2 text-base" style={{fontFamily: "'DM Mono', monospace"}}>3.</span><strong className="text-[#ece5d2] font-semibold">Scheduled Delivery</strong> — All orders are prepared and delivered fresh on the designated drop day.</p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {live&&tq>0&&!co&&<CartBar cart={cart} items={items} fee={CFG.DEL_FEE} onGo={()=>setCo(true)}/>}
      {co&&<CO cart={cart} items={items} fee={CFG.DEL_FEE} onX={()=>setCo(false)} onDone={done}/>}
      {fb&&<FB items={items} onX={()=>setFb(false)} onSub={d=>console.log("FEEDBACK:",d)}/>}
      {adm&&<Adm items={items} setItems={setItems} onX={()=>setAdm(false)}/>}

      <section className="py-24 border-t border-zinc-900 bg-black">
        <div className="max-w-lg mx-auto flex flex-col items-center">
          <div className="flex flex-col items-center mb-12">
            <span className="text-[10px] text-zinc-500 uppercase tracking-[0.3em]" style={{ fontFamily: "'DM Mono', monospace" }}>The People</span>
            <span className="mt-2 text-4xl font-black text-[#ece5d2]" style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic", fontWeight: 900 }}>Behind the Drop</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-12 justify-center items-center">
            
            <div className="flex flex-col items-center group">
              <div className="w-48 h-48 rounded-full overflow-hidden mb-5 grayscale group-hover:grayscale-0 transition-all duration-300 border border-zinc-800">
                <img src="https://ulzxsjokrwnxtlmmwhpo.supabase.co/storage/v1/object/public/assets/52337340-6727-4AFF-9DC3-B99656863FE4_4_5005_c.jpeg" alt="Karan" className="w-full h-full object-cover" />
              </div>
              <span className="text-2xl text-[#ece5d2]" style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic" }}>Karan</span>
              <span className="text-[11px] text-[#e5a33a] uppercase mt-2 font-bold tracking-widest" style={{ fontFamily: "'DM Mono', monospace" }}>Co-Founder</span>
            </div>
            
            <div className="flex flex-col items-center group">
              <div className="w-48 h-48 rounded-full overflow-hidden mb-5 grayscale group-hover:grayscale-0 transition-all duration-300 border border-zinc-800">
                <img src="https://ulzxsjokrwnxtlmmwhpo.supabase.co/storage/v1/object/public/assets/Screenshot%202026-05-05%20at%207.05.03%20PM.png" alt="Aiyush" className="w-full h-full object-cover" />
              </div>
              <span className="text-2xl text-[#ece5d2]" style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic" }}>Aiyush</span>
              <span className="text-[11px] text-[#e5a33a] uppercase mt-2 font-bold tracking-widest" style={{ fontFamily: "'DM Mono', monospace" }}>Co-Founder</span>
            </div>

          </div>
        </div>
      </section>
      
      <footer className="border-t border-zinc-900 py-8 bg-[#0f0f10] text-center">
        <p className="text-[10px] text-zinc-600 tracking-widest uppercase font-bold" style={{fontFamily: "'DM Mono', monospace"}}>© 2026 {CFG.BRAND} · Instagram</p>
      </footer>
    </div>
  );
}
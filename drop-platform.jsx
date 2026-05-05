import { useState, useEffect, useCallback, useRef } from "react";

/* ════════════════════════════════════════════════════════════════
   STACKED — Limited Drop Ordering Platform
   ────────────────────────────────────────────────────────────────
   Features: countdown · live inventory · 2-step checkout
             payment sim · feedback · admin (tap logo 5×)
   ════════════════════════════════════════════════════════════════ */

const CFG = {
  BRAND: "STACKED",
  TAG: "Gourmet Tacos & Dogs — Limited Drops",
  DROP_TIME: "2026-04-19T12:00:00+05:30",
  DEL_FEE: 49,
};

const INIT = [
  { id:"birria", name:"Birria Taco", sub:"Slow-braised, cheese-crusted, consommé on the side", price:199, img:"https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?w=600&q=80", tag:"HERO", tot:30, rem:30, v:false },
  { id:"pastor", name:"Al Pastor Taco", sub:"Spit-roasted pork, charred pineapple, salsa verde", price:219, img:"https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=600&q=80", tag:"NEW", tot:25, rem:25, v:false },
  { id:"paneer", name:"Paneer Tikka Taco", sub:"Tandoor-kissed paneer, pickled onion, mint chutney", price:179, img:"https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&q=80", tag:"VEG", tot:20, rem:20, v:true },
  { id:"hotdog", name:"NYC Dirty Dog", sub:"All-beef frank, caramelized onions, house mustard, sauerkraut", price:249, img:"https://images.unsplash.com/photo-1612392062126-2f3db4040900?w=600&q=80", tag:"SIGNATURE", tot:25, rem:25, v:false },
  { id:"fries", name:"Loaded Fries", sub:"Hand-cut, cheese sauce, jalapeños, chipotle mayo", price:179, img:"https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&q=80", tag:"SIDE", tot:40, rem:40, v:true },
];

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
      <p className="text-xs tracking-[0.3em] text-zinc-500 uppercase mb-5">Next drop opens in</p>
      <div className="flex justify-center gap-3">
        {[["DAYS",t.d],["HRS",t.h],["MIN",t.m],["SEC",t.s]].map(([l,v])=>(
          <div key={l} className="flex flex-col items-center">
            <div className="w-16 h-16 flex items-center justify-center bg-zinc-900 border border-zinc-700/50 rounded-lg">
              <span className="text-2xl font-mono font-bold text-zinc-100" style={tn}>{String(v).padStart(2,"0")}</span>
            </div>
            <span className="text-[9px] tracking-[0.2em] text-zinc-600 mt-1.5">{l}</span>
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
        <span className={`text-[10px] font-bold tracking-wider uppercase ${out?"text-red-400":lo?"text-amber-400":"text-zinc-500"}`}>{out?"SOLD OUT":`${rem} of ${tot} left`}</span>
        {lo&&!out&&<span className="text-[10px] text-amber-400 animate-pulse">⚡ Going fast</span>}
      </div>
      <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ${out?"bg-red-600":lo?"bg-amber-500":"bg-emerald-500"}`} style={{width:`${p}%`}}/>
      </div>
    </div>
  );
}

/* ── Item card ──────────────────────────────────────── */

function Card({it,onAdd,qty}){
  const out=it.rem<=0;
  return(
    <div className={`relative group rounded-2xl overflow-hidden border transition-all duration-300 ${out?"border-zinc-800/60 opacity-50":"border-zinc-800 hover:border-zinc-600"}`}>
      <div className="relative h-44 overflow-hidden">
        <img src={it.img} alt={it.name} className={`w-full h-full object-cover transition-transform duration-500 ${out?"grayscale":"group-hover:scale-105"}`}/>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"/>
        <div className="absolute top-3 left-3"><Badge t={it.tag}/></div>
        {out&&<div className="absolute inset-0 flex items-center justify-center bg-black/60"><span className="text-2xl font-black tracking-widest text-red-500" style={{transform:"rotate(-12deg)"}}>SOLD OUT</span></div>}
      </div>
      <div className="p-4 bg-zinc-950">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center"><Dot v={it.v}/><h3 className="font-bold text-zinc-100 text-sm truncate">{it.name}</h3></div>
            <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">{it.sub}</p>
          </div>
          <span className="text-lg font-bold text-zinc-100 shrink-0" style={tn}>₹{it.price}</span>
        </div>
        <InvBar rem={it.rem} tot={it.tot}/>
        <div className="mt-3">
          {qty>0?(
            <div className="flex items-center justify-between bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2">
              <button onClick={()=>onAdd(it.id,-1)} className="w-7 h-7 flex items-center justify-center bg-zinc-800 rounded-md text-zinc-200 hover:bg-zinc-700 text-lg font-bold">−</button>
              <span className="text-amber-300 font-bold" style={tn}>{qty}</span>
              <button onClick={()=>onAdd(it.id,1)} disabled={qty>=3||out} className="w-7 h-7 flex items-center justify-center bg-zinc-800 rounded-md text-zinc-200 hover:bg-zinc-700 text-lg font-bold disabled:opacity-30">+</button>
            </div>
          ):(
            <button onClick={()=>onAdd(it.id,1)} disabled={out} className="w-full py-2.5 rounded-lg text-sm font-bold tracking-wide bg-zinc-800 text-zinc-200 hover:bg-zinc-700 active:scale-[0.98] transition-all disabled:opacity-30 disabled:cursor-not-allowed">{out?"SOLD OUT":"ADD TO CART"}</button>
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
        <div className="bg-zinc-900/95 border border-zinc-700/50 rounded-2xl shadow-2xl p-4" style={{backdropFilter:"blur(20px)"}}>
          <div className="space-y-1.5 mb-3">
            {ents.map(([id,q])=>{const i=items.find(x=>x.id===id);if(!i)return null;return(
              <div key={id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2"><Dot v={i.v}/><span className="text-zinc-300">{i.name}</span><span className="text-zinc-600">×{q}</span></div>
                <span className="text-zinc-300" style={tn}>₹{i.price*q}</span>
              </div>
            );})}
            <div className="flex justify-between text-xs text-zinc-500 pt-1 border-t border-zinc-800"><span>Delivery</span><span>₹{fee}</span></div>
          </div>
          <button onClick={onGo} className="w-full flex items-center justify-between bg-amber-500 hover:bg-amber-400 text-black font-bold py-3.5 px-5 rounded-xl transition-all active:scale-[0.98]">
            <span className="text-sm tracking-wide">{cnt} ITEM{cnt>1?"S":""} · CHECKOUT</span>
            <span className="text-lg" style={tn}>₹{total}</span>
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

  const ic="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-100 text-sm placeholder:text-zinc-700 focus:outline-none focus:border-amber-500/50 transition-colors";
  const bc="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl transition-all active:scale-[0.98]";

  return(
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/70" style={{backdropFilter:"blur(6px)"}} onClick={step!=="processing"?onX:undefined}/>
      <div className="relative w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[85vh] overflow-y-auto">
        <div className="sticky top-0 bg-zinc-950/95 border-b border-zinc-800/50 px-5 py-4 flex items-center justify-between z-10" style={{backdropFilter:"blur(10px)"}}>
          <h2 className="text-lg font-bold text-zinc-100">
            {step==="phone"&&"Verify Phone"}{step==="details"&&"Delivery Details"}{step==="processing"&&"Processing…"}{step==="done"&&"Order Confirmed 🎉"}
          </h2>
          {step!=="processing"&&step!=="done"&&<button onClick={onX} className="w-8 h-8 flex items-center justify-center rounded-full bg-zinc-800 text-zinc-400 hover:text-zinc-200">✕</button>}
        </div>
        <div className="p-5">
          {er&&<div className="mb-4 px-3 py-2 bg-red-900/30 border border-red-800/50 rounded-lg text-sm text-red-400">{er}</div>}

          {step==="phone"&&(
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-zinc-500 uppercase tracking-wider mb-1.5">Phone Number</label>
                <div className="flex gap-2">
                  <span className="flex items-center px-3 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 text-sm">+91</span>
                  <input type="tel" maxLength={10} value={ph} onChange={e=>setPh(e.target.value.replace(/\D/g,""))} placeholder="9876543210" className={ic+" flex-1"} autoFocus/>
                </div>
              </div>
              {!otpOk?<button onClick={()=>{if(ph.length!==10){setEr("Enter valid 10-digit number");return;}setEr("");setOtpOk(true);}} className={bc}>SEND OTP</button>:(
                <>
                  <div>
                    <label className="block text-xs text-zinc-500 uppercase tracking-wider mb-1.5">Enter OTP</label>
                    <input type="tel" maxLength={4} value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,""))} placeholder="1234" className={ic+" text-center tracking-[0.8em] font-mono"} autoFocus/>
                    <p className="text-xs text-zinc-600 mt-1.5">Demo — enter any 4 digits</p>
                  </div>
                  <button onClick={()=>{if(otp.length<4){setEr("Enter 4-digit OTP");return;}setEr("");setStep("details");}} className={bc}>VERIFY & CONTINUE</button>
                </>
              )}
            </div>
          )}

          {step==="details"&&(
            <div className="space-y-4">
              <div><label className="block text-xs text-zinc-500 uppercase tracking-wider mb-1.5">Your Name</label><input type="text" value={nm} onChange={e=>setNm(e.target.value)} placeholder="Your name" className={ic} autoFocus/></div>
              <div><label className="block text-xs text-zinc-500 uppercase tracking-wider mb-1.5">Delivery Address</label><textarea value={ad} onChange={e=>setAd(e.target.value)} placeholder="Full address with pin code" rows={3} className={ic+" resize-none"}/></div>
              <div><label className="block text-xs text-zinc-500 uppercase tracking-wider mb-1.5">Landmark (optional)</label><input type="text" value={lm} onChange={e=>setLm(e.target.value)} placeholder="Near…" className={ic}/></div>

              <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-3 space-y-1.5">
                {ents.map(([id,q])=>{const i=items.find(x=>x.id===id);if(!i)return null;return <div key={id} className="flex justify-between text-xs text-zinc-400"><span>{i.name} × {q}</span><span style={tn}>₹{i.price*q}</span></div>;})}
                <div className="flex justify-between text-xs text-zinc-500 pt-1 border-t border-zinc-800/50"><span>Delivery</span><span>₹{fee}</span></div>
                <div className="flex justify-between text-sm font-bold text-zinc-100 pt-1 border-t border-zinc-800/50"><span>Total</span><span>₹{total}</span></div>
              </div>

              <button onClick={()=>{if(!nm.trim()||!ad.trim()){setEr("Name and address required");return;}setEr("");setStep("processing");setTimeout(()=>{setStep("done");onDone({ph,nm,ad,lm,total,items:ents.map(([id,q])=>({id,q})),oid:oid.current});},2200);}} className={bc+" text-lg"}>PAY ₹{total}</button>
              <p className="text-center text-[10px] text-zinc-600">Powered by Razorpay · UPI / Cards / Wallets</p>
            </div>
          )}

          {step==="processing"&&<div className="py-14 text-center"><div className="w-12 h-12 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"/><p className="text-zinc-400 text-sm mt-4">Processing payment…</p></div>}

          {step==="done"&&(
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto"><span className="text-3xl text-emerald-400">✓</span></div>
              <div><h3 className="text-xl font-bold text-zinc-100">You're in!</h3><p className="text-zinc-400 text-sm mt-1">Order #{oid.current}</p></div>
              <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-4 text-left space-y-1">
                <p className="text-xs text-zinc-500">DELIVERING TO</p><p className="text-sm text-zinc-200">{nm}</p><p className="text-xs text-zinc-400">{ad}</p><p className="text-xs text-zinc-500 mt-2">ETA 35–50 mins</p>
              </div>
              <p className="text-xs text-zinc-500">Updates sent to +91 {ph}</p>
              <button onClick={onX} className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold rounded-xl transition-all">DONE</button>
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
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/70" style={{backdropFilter:"blur(6px)"}} onClick={onX}/>
      <div className="relative w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-t-3xl sm:rounded-3xl shadow-2xl p-5">
        {ok?(
          <div className="py-8 text-center space-y-3">
            <span className="text-4xl block">🙏</span>
            <h3 className="text-lg font-bold text-zinc-100">Thanks for the feedback!</h3>
            <p className="text-sm text-zinc-400">Helps us make every drop better.</p>
            <button onClick={onX} className="mt-4 px-6 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold rounded-xl transition-all">CLOSE</button>
          </div>
        ):(
          <>
            <h2 className="text-lg font-bold text-zinc-100 mb-4">How was your order?</h2>
            <div className="mb-4">
              <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">Overall</p>
              <div className="flex gap-2">{[1,2,3,4,5].map(n=><button key={n} onClick={()=>setR(n)} className={`w-10 h-10 rounded-lg text-lg transition-all ${r>=n?"bg-amber-500 text-black":"bg-zinc-800 text-zinc-600 hover:bg-zinc-700"}`}>★</button>)}</div>
            </div>
            <div className="mb-4">
              <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">Favourite</p>
              <div className="flex flex-wrap gap-2">{items.map(i=><button key={i.id} onClick={()=>setFv(i.id)} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${fv===i.id?"bg-amber-500/20 text-amber-300 border-amber-500/40":"bg-zinc-800 text-zinc-400 border-zinc-800 hover:border-zinc-700"}`}>{i.name}</button>)}</div>
            </div>
            <div className="mb-4">
              <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">Comments</p>
              <textarea value={cm} onChange={e=>setCm(e.target.value)} placeholder="What did you love? What can we improve?" rows={3} className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-100 text-sm placeholder:text-zinc-700 focus:outline-none focus:border-amber-500/50 transition-colors resize-none"/>
            </div>
            <button onClick={()=>{onSub?.({r,fv,cm});setOk(true);}} disabled={!r} className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl transition-all active:scale-[0.98] disabled:opacity-30">SUBMIT FEEDBACK</button>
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
    <div className="fixed inset-0 z-[100] bg-zinc-950/98 overflow-y-auto">
      <div className="max-w-lg mx-auto p-5">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-zinc-100">🔧 Admin Panel</h2>
          <button onClick={onX} className="px-3 py-1.5 bg-zinc-800 text-zinc-300 rounded-lg text-sm hover:bg-zinc-700">Close</button>
        </div>
        <div className="space-y-3">
          {items.map(it=>(
            <div key={it.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2"><span className="text-sm font-bold text-zinc-200">{it.name}</span><span className="text-xs text-zinc-500">₹{it.price}</span></div>
              <div className="flex items-center gap-3">
                <button onClick={()=>u(it.id,-1)} className="w-8 h-8 bg-zinc-800 rounded-md text-zinc-300 hover:bg-zinc-700 flex items-center justify-center font-bold">−</button>
                <span className="text-amber-400 font-bold text-lg w-12 text-center" style={tn}>{it.rem}</span>
                <button onClick={()=>u(it.id,1)} className="w-8 h-8 bg-zinc-800 rounded-md text-zinc-300 hover:bg-zinc-700 flex items-center justify-center font-bold">+</button>
                <span className="text-xs text-zinc-600">/ {it.tot}</span>
                <button onClick={()=>u(it.id,-it.rem)} className="ml-auto text-[10px] text-red-400 hover:text-red-300 uppercase tracking-wider">Sell Out</button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 p-4 bg-zinc-900/50 border border-zinc-800/50 rounded-xl">
          <h3 className="text-sm font-bold text-zinc-300 mb-2">Quick Actions</h3>
          <div className="flex flex-wrap gap-2">
            <button onClick={()=>setItems(p=>p.map(i=>({...i,rem:i.tot})))} className="px-3 py-1.5 bg-emerald-900/30 text-emerald-400 border border-emerald-800/30 rounded-lg text-xs hover:bg-emerald-900/50">Reset All</button>
            <button onClick={()=>setItems(p=>p.map(i=>({...i,rem:0})))} className="px-3 py-1.5 bg-red-900/30 text-red-400 border border-red-800/30 rounded-lg text-xs hover:bg-red-900/50">Sell Out All</button>
          </div>
        </div>
        <div className="mt-6 p-4 bg-zinc-900/50 border border-zinc-800/50 rounded-xl">
          <h3 className="text-sm font-bold text-zinc-300 mb-2">Deploy Checklist</h3>
          <div className="space-y-1.5 text-xs text-zinc-400">
            <p>☐ Replace Razorpay test key with live key</p>
            <p>☐ Connect Supabase for real-time inventory</p>
            <p>☐ Set up OTP via Supabase Auth or MSG91</p>
            <p>☐ Configure Dunzo/Porter API for dispatch</p>
            <p>☐ Replace placeholder images with real photos</p>
            <p>☐ Update DROP_TIME for your actual drop schedule</p>
            <p>☐ Set up WhatsApp Business API for order updates</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   MAIN
   ════════════════════════════════════════════════════════════ */

export default function App(){
  const [items,setItems]=useState(INIT);
  const [cart,setCart]=useState({});
  const [live,setLive]=useState(true); // false to show countdown
  const [co,setCo]=useState(false);
  const [fb,setFb]=useState(false);
  const [adm,setAdm]=useState(false);
  const tp=useRef(0);

  const add=useCallback((id,d)=>{
    setCart(p=>({...p,[id]:Math.max(0,Math.min(3,(p[id]||0)+d))}));
  },[]);

  const done=(order)=>{
    setCo(false); setCart({});
    setItems(p=>p.map(it=>{const o=order.items.find(x=>x.id===it.id);return o?{...it,rem:Math.max(0,it.rem-o.q)}:it;}));
    setTimeout(()=>setFb(true),3500);
  };

  const tap=()=>{tp.current++;if(tp.current>=5){setAdm(true);tp.current=0;}setTimeout(()=>{tp.current=0;},2e3);};
  const tq=Object.values(cart).reduce((a,b)=>a+b,0);

  return(
    <div className="min-h-screen bg-black text-zinc-100" style={{fontFamily:"'DM Sans',sans-serif"}}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,500;9..40,700&family=Space+Mono:wght@700&display=swap" rel="stylesheet"/>

      <header className="sticky top-0 z-40 bg-black/90 border-b border-zinc-900" style={{backdropFilter:"blur(20px)"}}>
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div onClick={tap} className="select-none" style={{cursor:"default"}}>
            <h1 className="text-xl font-bold tracking-tight" style={{fontFamily:"'Space Mono',monospace"}}>{CFG.BRAND}</h1>
            <p className="text-[10px] text-zinc-500 tracking-[0.15em] uppercase">{CFG.TAG}</p>
          </div>
          {live&&<div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full"><span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"/><span className="text-[10px] text-emerald-400 font-bold tracking-wider uppercase">DROP LIVE</span></div>}
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pb-36">
        <div className="py-6 border-b border-zinc-900/50">
          <div className="relative overflow-hidden border border-zinc-800/50 rounded-2xl p-5" style={{background:"linear-gradient(135deg,rgba(245,158,11,0.08) 0%,transparent 50%,rgba(244,63,94,0.06) 100%)"}}>
            <p className="text-[10px] text-zinc-500 tracking-[0.3em] uppercase mb-2">DROP #001</p>
            <h2 className="text-2xl font-bold leading-tight">
              Birria Tacos.<br/><span className="text-amber-400">NYC Dirty Dogs.</span><br/><span className="text-zinc-500">Limited Quantity.</span>
            </h2>
            <p className="text-sm text-zinc-400 mt-3 leading-relaxed">Handcrafted by chefs from Taj, Holiday Inn & Arjun's Kitchen.<br/>Once they're gone, they're gone.</p>
          </div>
        </div>

        {!live?(
          <Countdown target={CFG.DROP_TIME} onDone={()=>setLive(true)}/>
        ):(
          <>
            <div className="flex items-center justify-between py-4">
              <h3 className="text-xs tracking-[0.3em] text-zinc-500 uppercase">Today's Menu</h3>
              <span className="text-xs text-zinc-600">{items.reduce((a,i)=>a+i.rem,0)} items left</span>
            </div>
            <div className="grid grid-cols-1 gap-4">{items.map(it=><Card key={it.id} it={it} onAdd={add} qty={cart[it.id]||0}/>)}</div>
            <div className="mt-8 space-y-4">
              <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-4">
                <h4 className="text-xs text-zinc-500 uppercase tracking-wider mb-2">How It Works</h4>
                <div className="space-y-2 text-sm text-zinc-400">
                  <p><span className="text-amber-400 font-bold mr-2">1.</span>Pick items — limited stock per drop</p>
                  <p><span className="text-amber-400 font-bold mr-2">2.</span>Checkout — phone, address, UPI</p>
                  <p><span className="text-amber-400 font-bold mr-2">3.</span>Delivered in 35–50 mins</p>
                </div>
              </div>
              <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-4">
                <h4 className="text-xs text-zinc-500 uppercase tracking-wider mb-2">The Team</h4>
                <p className="text-sm text-zinc-400 leading-relaxed">Built by 5 passionate food lovers — a Taj sous chef, a Holiday Inn Singapore chef, a food creator with 1M+ followers, and two founders who believe you deserve world-class street food.</p>
              </div>
            </div>
          </>
        )}
      </main>

      {live&&tq>0&&!co&&<CartBar cart={cart} items={items} fee={CFG.DEL_FEE} onGo={()=>setCo(true)}/>}
      {co&&<CO cart={cart} items={items} fee={CFG.DEL_FEE} onX={()=>setCo(false)} onDone={done}/>}
      {fb&&<FB items={items} onX={()=>setFb(false)} onSub={d=>console.log("FEEDBACK:",d)}/>}
      {adm&&<Adm items={items} setItems={setItems} onX={()=>setAdm(false)}/>}

      <footer className="border-t border-zinc-900 py-6 text-center">
        <p className="text-[10px] text-zinc-700 tracking-wider">© 2026 {CFG.BRAND} · Follow us on Instagram</p>
      </footer>
    </div>
  );
}

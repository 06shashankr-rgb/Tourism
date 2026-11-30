import React,{useEffect,useState}from"react";
import{api}from"./api";

const shell={maxWidth:760,margin:"42px auto",padding:"0 20px 56px",color:"#202020"};
const card={background:"#fff",border:"1px solid #dedbd5",borderRadius:16,padding:26,boxShadow:"0 8px 28px rgba(0,0,0,.05)"};
const field={display:"grid",gap:7,marginBottom:16,fontWeight:650,fontSize:14};
const control={width:"100%",padding:"13px 14px",border:"1px solid #d5d2ca",borderRadius:9,font:"inherit",boxSizing:"border-box"};
const primary={border:0,borderRadius:9,padding:"13px 18px",background:"#a4123f",color:"#fff",fontWeight:750,cursor:"pointer"};
const secondary={border:"1px solid #a4123f",borderRadius:9,padding:"10px 14px",background:"#fff",color:"#a4123f",fontWeight:700,cursor:"pointer"};
export default function DriverPortal(){
 const[mode,setMode]=useState("login"),[driver,setDriver]=useState(null),[rides,setRides]=useState([]),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const[form,setForm]=useState({name:"",email:"",phone:"",password:"",vehicleType:"auto",vehicleNumber:"",licenceNumber:""});
 async function loadDashboard(){setBusy(true);setError("");try{const me=await api.driverMe();setDriver(me.driver);const list=await api.driverRides();setRides(list);setMode("dashboard")}catch(e){localStorage.removeItem("tmDriverToken");localStorage.removeItem("tmDriver");setDriver(null);setMode("login");setError(e.message)}finally{setBusy(false)}}
 useEffect(()=>{if(localStorage.getItem("tmDriverToken"))loadDashboard()},[]);
 function change(key,value){setForm(old=>({...old,[key]:value}))}
 async function submitSignup(e){e.preventDefault();setBusy(true);setError("");setNotice("");try{const result=await api.driverSignup(form);setNotice(result.message||"Registration submitted for approval.");setMode("login");setForm(old=>({...old,password:""}))}catch(e){setError(e.message)}finally{setBusy(false)}}
 async function submitLogin(e){e.preventDefault();setBusy(true);setError("");try{const result=await api.driverLogin({email:form.email,password:form.password});localStorage.setItem("tmDriverToken",result.token);localStorage.setItem("tmDriver",JSON.stringify(result.driver));setDriver(result.driver);const list=await api.driverRides();setRides(list);setMode("dashboard")}catch(e){setError(e.message)}finally{setBusy(false)}}
 async function accept(id){setBusy(true);setError("");try{const result=await api.acceptDriverRide(id);setRides(old=>old.filter(x=>x.id!==id));setNotice("Ride accepted. Passenger contact: "+(result.ride?.driverPhone||driver?.phone||"your registered phone")+".")}catch(e){setError(e.message);try{setRides(await api.driverRides())}catch{}}finally{setBusy(false)}}
 function logout(){localStorage.removeItem("tmDriverToken");localStorage.removeItem("tmDriver");setDriver(null);setRides([]);setMode("login");setNotice("You have signed out of the Driver Portal.");setError("")}
 const title=mode==="signup"?"Driver registration":mode==="dashboard"?"Driver dashboard":"Driver sign in";
 return <main style={shell}>
  <div style={{marginBottom:18}}><div style={{fontSize:12,fontWeight:800,letterSpacing:1.5,color:"#a4123f"}}>TRAVELMATE / DRIVER PARTNER</div><h1 style={{fontSize:34,margin:"8px 0"}}>{title}</h1><p style={{color:"#666",lineHeight:1.6}}>Register as a local Auto, Cab or Bike Taxi driver and receive matching ride requests after approval.</p></div>
  {error&&<div role="alert" style={{background:"#fff0f0",border:"1px solid #e8b8b8",padding:12,borderRadius:9,marginBottom:14,color:"#8b1b1b"}}>{error}</div>}
  {notice&&<div role="status" style={{background:"#f4f7f1",border:"1px solid #cbd9c4",padding:12,borderRadius:9,marginBottom:14}}>{notice}</div>}
  {mode!=="dashboard"?<section style={card}>
   <div style={{display:"flex",gap:10,marginBottom:22}}><button type="button" style={mode==="login"?primary:secondary} onClick={()=>{setMode("login");setError("")}}>Driver Login</button><button type="button" style={mode==="signup"?primary:secondary} onClick={()=>{setMode("signup");setError("")}}>Driver Sign Up</button></div>
   <form onSubmit={mode==="signup"?submitSignup:submitLogin}>
    {mode==="signup"&&<label style={field}>Full name<input style={control} required autoComplete="name" value={form.name} onChange={e=>change("name",e.target.value)}/></label>}
    <label style={field}>Contact email<input style={control} type="email" required autoComplete="email" value={form.email} onChange={e=>change("email",e.target.value)}/></label>
    {mode==="signup"&&<label style={field}>Phone number<input style={control} required type="tel" value={form.phone} onChange={e=>change("phone",e.target.value)} placeholder="10-digit mobile number"/></label>}
    <label style={field}>Password<input style={control} required minLength={mode==="signup"?8:1} type="password" autoComplete={mode==="signup"?"new-password":"current-password"} value={form.password} onChange={e=>change("password",e.target.value)}/>{mode==="signup"&&<small style={{color:"#777",fontWeight:400}}>Use at least 8 characters.</small>}</label>
    {mode==="signup"&&<>
     <label style={field}>Vehicle type<select style={control} value={form.vehicleType} onChange={e=>change("vehicleType",e.target.value)}><option value="auto">Auto</option><option value="taxi">Cab</option><option value="bike">Bike Taxi</option></select></label>
     <label style={field}>Vehicle number<input style={control} required value={form.vehicleNumber} onChange={e=>change("vehicleNumber",e.target.value)} placeholder="e.g. KA09AB1234"/></label>
     <label style={field}>Driving licence number<input style={control} required value={form.licenceNumber} onChange={e=>change("licenceNumber",e.target.value)}/></label>
     <p style={{fontSize:13,color:"#666",lineHeight:1.6}}>Your details are submitted for administrator review. You cannot sign in or accept rides until your driver account is approved.</p>
    </>}
    <button style={{...primary,width:"100%",opacity:busy ? .65 : 1}} disabled={busy}>{busy?"Please wait…":mode==="signup"?"Submit driver registration":"Sign in to Driver Portal"}</button>
   </form>
  </section>:<section style={card}>
   <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap"}}><div><h2 style={{margin:"0 0 6px"}}>Welcome, {driver?.name}</h2><p style={{margin:0,color:"#666"}}>{String(driver?.vehicleType||"").toUpperCase()} · {driver?.vehicleNumber}</p></div><button style={secondary} onClick={logout}>Sign out</button></div>
   <hr style={{border:0,borderTop:"1px solid #e5e2dc",margin:"22px 0"}}/><h3>Available ride requests</h3>
   {busy&&<p>Refreshing requests…</p>}
   {!rides.length&&!busy&&<p style={{color:"#666"}}>No matching ride requests are available right now. New requests for your vehicle type will appear here when you refresh.</p>}
   {rides.map(ride=><article key={ride.id} style={{border:"1px solid #e2ded7",borderRadius:11,padding:16,marginTop:12}}>
    <div style={{fontSize:12,color:"#a4123f",fontWeight:800}}>{String(ride.rideType).toUpperCase()} · {new Date(ride.createdAt).toLocaleString()}</div>
    <h3 style={{margin:"9px 0"}}>{ride.pickup?.label||"Pickup"} → {ride.drop?.name||ride.drop?.address||"Destination"}</h3>
    <p style={{color:"#666",margin:"6px 0"}}>{ride.distanceKm?Number(ride.distanceKm).toFixed(1)+" km · ":""}Estimated fare: {ride.estimatedFare!=null?"₹"+ride.estimatedFare:"Not available"}</p>
    <button style={primary} disabled={busy} onClick={()=>accept(ride.id)}>Accept ride</button>
   </article>)}
   <button style={{...secondary,marginTop:18}} disabled={busy} onClick={loadDashboard}>Refresh requests</button>
  </section>}
  <p style={{fontSize:12,color:"#777",lineHeight:1.6,marginTop:18}}>TravelMate driver dispatch is an in-app project feature. Driver verification, commercial licensing checks, live GPS tracking and payment processing are not integrated yet.</p>
 </main>
}

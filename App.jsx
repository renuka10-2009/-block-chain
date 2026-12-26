import React, { useMemo, useState } from "react";
import { ShieldCheck, Blocks, Search, FilePlus2, LayoutDashboard, LockKeyhole, Wallet, ArrowUpRight, CheckCircle2, XCircle, Menu, GraduationCap, Fingerprint, Clock3, Copy, ExternalLink, UploadCloud, Activity, Award, FileCheck2, ChevronRight } from "lucide-react";
import { connectWallet, getRegistry, hashFile } from "./contract";

const short = (s) => s ? `${s.slice(0, 7)}...${s.slice(-5)}` : "Not connected";
export default function App() {
  const [page, setPage] = useState("overview");
  const [wallet, setWallet] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({type:"", text:""});
  const [file, setFile] = useState(null);
  const [form, setForm] = useState({name:"", reg:"", course:"", id:""});
  const [verifyId, setVerifyId] = useState("");
  const [result, setResult] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [issued, setIssued] = useState(0);
  const nav = [{id:"overview",label:"Overview",icon:LayoutDashboard},{id:"issue",label:"Issue certificate",icon:FilePlus2},{id:"verify",label:"Verify certificate",icon:Search}];
  const setField = (k,v) => setForm(p=>({...p,[k]:v}));
  const toast = (type,text) => setNotice({type,text});
  async function walletConnect() {
    try { const w = await connectWallet(); setWallet(w.address); toast("success","Wallet connected successfully."); }
    catch(e) { toast("error",e.message || "Wallet connection failed."); }
  }
  async function issueCertificate(e) {
    e.preventDefault();
    if (!file) return toast("error","Please select the original certificate file.");
    if (!form.name || !form.reg || !form.course || !form.id) return toast("error","Complete all certificate details.");
    setBusy(true); setNotice({type:"",text:""});
    try {
      const w = await connectWallet(); setWallet(w.address);
      const contract = await getRegistry(w.signer);
      const digest = await hashFile(file);
      const tx = await contract.issueCertificate(digest, form.name.trim(), form.course.trim(), form.id.trim());
      toast("info","Transaction submitted. Confirm it in MetaMask...");
      await tx.wait();
      setIssued(v=>v+1); setResult({status:"valid",name:form.name,course:form.course,id:form.id,hash:digest,issuedAt:Date.now()/1000});
      toast("success","Certificate issued and recorded on blockchain.");
      setForm({name:"",reg:"",course:"",id:""}); setFile(null);
      document.getElementById("certificate-file")?.value && (document.getElementById("certificate-file").value = "");
    } catch(e) { toast("error",e.shortMessage || e.reason || e.message || "Unable to issue certificate."); }
    finally { setBusy(false); }
  }
  async function verifyCertificate(e) {
    e?.preventDefault(); if (!verifyId.trim()) return toast("error","Enter a certificate ID.");
    setBusy(true); setResult(null);
    try {
      const w = await connectWallet(); setWallet(w.address);
      const contract = await getRegistry(w.provider);
      const r = await contract.verifyById(verifyId.trim());
      if (!r[0]) setResult({status:"notfound"});
      else setResult({status:r[5] ? "revoked" : "valid", id:verifyId.trim(), hash:r[1], name:r[2], course:r[3], issuedAt:Number(r[4])});
      toast("success","Blockchain lookup completed.");
    } catch(e) { toast("error",e.shortMessage || e.reason || e.message || "Verification failed."); }
    finally { setBusy(false); }
  }
  const stats = [{label:"Certificates issued",value:issued.toString(),icon:Award,sub:"This session"},{label:"Verification checks",value:result ? "1" : "0",icon:ShieldCheck,sub:"This session"},{label:"Network status",value:"Local",icon:Activity,sub:"Configure your network"}];
  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen?"open":""}`}>
      <div className="brand"><div className="brand-mark"><Blocks size={22}/></div><div><b>VeriChain</b><span>TRUST. VERIFIED.</span></div></div>
      <div className="workspace"><span className="workspace-icon"><GraduationCap size={18}/></span><div><b>Institution Portal</b><small>Certificate management</small></div><span className="chev">⌄</span></div>
      <p className="nav-label">WORKSPACE</p>
      <nav>{nav.map(n=><button key={n.id} className={`nav-item ${page===n.id?"active":""}`} onClick={()=>{setPage(n.id);setMenuOpen(false);}}><n.icon size={18}/><span>{n.label}</span>{n.id==="verify"&&<span className="nav-arrow"><ChevronRight size={15}/></span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="security-card"><div className="security-icon"><LockKeyhole size={18}/></div><b>Secured by blockchain</b><p>Every certificate fingerprint is permanently recorded and independently verifiable.</p><div className="security-link">How it works <ArrowUpRight size={13}/></div></div><div className="profile"><div className="avatar">AD</div><div><b>Institution Admin</b><small>{wallet?short(wallet):"Wallet not connected"}</small></div><span className="online-dot"/></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMenuOpen(!menuOpen)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>{nav.find(n=>n.id===page)?.label}</b></div><div className="top-actions"><div className="network-pill"><i/> Local network</div><button className="wallet-btn" onClick={walletConnect}><Wallet size={16}/>{wallet?short(wallet):"Connect wallet"}</button></div></header>
      <div className="content">
        {notice.text&&<div className={`notice ${notice.type}`}><span>{notice.type==="success"?"✓":notice.type==="error"?"!":"•"}</span>{notice.text}<button onClick={()=>setNotice({type:"",text:""})}>×</button></div>}
        {page==="overview"&&<><div className="welcome-row"><div><div className="eyebrow"><span/> BLOCKCHAIN CERTIFICATE INFRASTRUCTURE</div><h1>Certificate <span>command center.</span></h1><p>Issue, manage and verify academic credentials with transparent, tamper-evident records.</p></div><button className="primary-btn" onClick={()=>setPage("issue")}><FilePlus2 size={17}/> Issue new certificate</button></div>
          <div className="hero-panel"><div className="hero-copy"><div className="hero-tag"><ShieldCheck size={14}/> TRUST LAYER ACTIVE</div><h2>Credentials you can<br/><em>prove. Not just claim.</em></h2><p>Each certificate is secured with a unique cryptographic fingerprint on the blockchain. Verify authenticity in seconds.</p><button className="hero-btn" onClick={()=>setPage("verify")}>Verify a certificate <ArrowUpRight size={16}/></button></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="block-cube"><div className="cube-top"/><div className="cube-front"><Blocks size={54}/><span>VERICHAIN</span></div><div className="cube-side"/></div><div className="float-chip chip-a"><Fingerprint size={16}/> SHA-256 HASH</div><div className="float-chip chip-b"><CheckCircle2 size={16}/> VERIFIED</div><div className="float-chip chip-c"><Blocks size={16}/> ON-CHAIN</div></div></div>
          <div className="section-head"><div><h3>System overview</h3><p>Your certificate activity at a glance.</p></div><span className="live-label"><i/> LIVE SESSION</span></div>
          <div className="stats-grid">{stats.map((s,i)=><div className="stat-card" key={s.label}><div className={`stat-icon si-${i}`}><s.icon size={19}/></div><div className="stat-label">{s.label}</div><div className="stat-value">{s.value}</div><div className="stat-sub">{s.sub}</div></div>)}</div>
          <div className="bottom-grid"><div className="panel"><div className="panel-head"><div><h3>Quick actions</h3><p>Manage your institution's credentials.</p></div></div><div className="action-row" onClick={()=>setPage("issue")}><div className="action-icon purple"><FilePlus2/></div><div><b>Issue a certificate</b><small>Register a new credential on-chain</small></div><ArrowUpRight/></div><div className="action-row" onClick={()=>setPage("verify")}><div className="action-icon teal"><Search/></div><div><b>Verify a certificate</b><small>Check authenticity using certificate ID</small></div><ArrowUpRight/></div></div><div className="panel how-panel"><div className="panel-head"><div><h3>How verification works</h3><p>Simple. Secure. Transparent.</p></div></div><div className="step"><span>01</span><div><b>Generate fingerprint</b><small>Document is converted into a unique hash.</small></div></div><div className="step"><span>02</span><div><b>Record on blockchain</b><small>Hash and certificate details are registered.</small></div></div><div className="step"><span>03</span><div><b>Verify authenticity</b><small>Compare the record with the original file.</small></div></div></div></div>
        </>}
        {page==="issue"&&<><div className="page-title"><div className="eyebrow"><span/> INSTITUTION WORKSPACE</div><h1>Issue a <span>certificate.</span></h1><p>Create a verifiable academic credential and register its fingerprint on the blockchain.</p></div><div className="form-layout"><form className="panel issue-form" onSubmit={issueCertificate}><div className="panel-head"><div><h3>Certificate information</h3><p>Enter the student's official academic details.</p></div><span className="required-label">* REQUIRED</span></div><div className="field-grid"><label>Student full name *<input value={form.name} onChange={e=>setField("name",e.target.value)} placeholder="e.g. Priya Kumar" required/></label><label>Register number *<input value={form.reg} onChange={e=>setField("reg",e.target.value)} placeholder="e.g. 22CS104" required/></label><label className="full">Course / Qualification *<input value={form.course} onChange={e=>setField("course",e.target.value)} placeholder="e.g. Bachelor of Computer Science" required/></label><label className="full">Unique certificate ID *<input value={form.id} onChange={e=>setField("id",e.target.value)} placeholder="e.g. VC-2026-0001" required/><small className="field-help">This ID is used by employers and institutions to verify the credential.</small></label></div><div className="upload-area"><UploadCloud size={25}/><b>Upload original certificate</b><p>Choose the PDF or image file to fingerprint.</p><input id="certificate-file" type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={e=>setFile(e.target.files?.[0]||null)}/><label htmlFor="certificate-file" className="file-button">Choose file</label>{file&&<div className="selected-file"><FileCheck2 size={15}/>{file.name}</div>}</div><div className="form-footer"><div><LockKeyhole size={15}/> Only the file fingerprint is stored on-chain.</div><button className="primary-btn" disabled={busy}>{busy?"Processing...":"Issue certificate"} <ArrowUpRight size={16}/></button></div></form><div className="side-info"><div className="panel"><div className="side-icon"><Fingerprint/></div><h3>Cryptographic integrity</h3><p>Your document is hashed locally in the browser. The original certificate file is not uploaded to the blockchain.</p><div className="mini-divider"/><div className="info-line"><CheckCircle2/> Tamper-evident record</div><div className="info-line"><CheckCircle2/> Institution-controlled issuing</div><div className="info-line"><CheckCircle2/> Public verification</div></div><div className="notice-card"><LockKeyhole size={18}/><div><b>Authorized access</b><p>Only the wallet that deployed the smart contract can issue or revoke certificates.</p></div></div></div></div></>}
        {page==="verify"&&<><div className="page-title"><div className="eyebrow"><span/> PUBLIC VERIFICATION PORTAL</div><h1>Verify a <span>credential.</span></h1><p>Confirm the authenticity and status of an academic certificate using its unique ID.</p></div><div className="verify-wrap"><div className="panel verify-panel"><div className="verify-emblem"><ShieldCheck size={30}/></div><h2>Trust, backed by proof.</h2><p>Enter the certificate ID exactly as it appears on the document. We will check its on-chain registration and status.</p><form onSubmit={verifyCertificate}><label>Certificate ID<input value={verifyId} onChange={e=>setVerifyId(e.target.value)} placeholder="Enter certificate ID (e.g. VC-2026-0001)"/></label><button className="primary-btn" disabled={busy}>{busy?"Checking blockchain...":"Verify certificate"} <Search size={16}/></button></form><div className="privacy-note"><LockKeyhole size={13}/> Verification is read directly from the connected blockchain.</div></div>
          {result&&<div className={`result-card ${result.status}`}><div className="result-top">{result.status==="valid"?<CheckCircle2/>:result.status==="revoked"?<XCircle/>:<Search/>}<div><b>{result.status==="valid"?"Certificate verified":result.status==="revoked"?"Certificate revoked":"No record found"}</b><small>{result.status==="valid"?"This credential exists on the blockchain.":result.status==="revoked"?"This credential has been revoked by the institution.":"No matching certificate ID was found on this network."}</small></div><span className="status-pill">{result.status==="valid"?"AUTHENTIC":result.status.toUpperCase()}</span></div>{result.status!=="notfound"&&<div className="result-details"><div><small>STUDENT NAME</small><b>{result.name}</b></div><div><small>COURSE</small><b>{result.course}</b></div><div><small>CERTIFICATE ID</small><b>{result.id}</b></div><div><small>ISSUED ON</small><b>{new Date(result.issuedAt*1000).toLocaleDateString()}</b></div><div className="hash-field"><small>DOCUMENT FINGERPRINT</small><code>{result.hash}</code><button onClick={()=>navigator.clipboard?.writeText(result.hash)}><Copy size={14}/></button></div></div>}</div>}
        </div><div className="verify-foot"><div><Fingerprint/><span><b>Cryptographic verification</b><small>Checks the certificate's registered fingerprint.</small></span></div><div><Blocks/><span><b>Blockchain-backed record</b><small>Transparent and tamper-evident issuance.</small></span></div><div><Clock3/><span><b>Instant status check</b><small>Read the latest on-chain status.</small></span></div></div></>}
        <footer><div>© 2026 VeriChain <span>•</span> Blockchain Certificate Verification System</div><div><ShieldCheck size={14}/> Built for trust and transparency</div></footer>
      </div>
    </main>
  </div>;
}
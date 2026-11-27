"use client";

import { useMemo, useState } from "react";
import { Document, HeadingLevel, Packer, Paragraph, TextRun, AlignmentType, BorderStyle } from "docx";
import { jsPDF } from "jspdf";
import { ArrowDownToLine, FileText, Languages, Sparkles, ClipboardPaste, CheckCircle2, AlertCircle, BriefcaseBusiness, UserRound, GraduationCap, ShieldCheck, RotateCcw } from "lucide-react";

type Lang = "en" | "fr";
type Profile = { name:string; email:string; phone:string; location:string; linkedin:string; summary:string; experience:string; education:string; skills:string; languages:string; certifications:string; };
const empty: Profile = { name:"", email:"", phone:"", location:"", linkedin:"", summary:"", experience:"", education:"", skills:"", languages:"", certifications:"" };
const stop = new Set("the and for with you your are our will from that this have has must can job work experience ability skills including required preferred candidate position duties responsibilities qualifications".split(" "));
const labels = {
  en: { summary:"PROFESSIONAL SUMMARY", skills:"CORE SKILLS", experience:"PROFESSIONAL EXPERIENCE", education:"EDUCATION", certs:"CERTIFICATIONS", languages:"LANGUAGES", dear:"Dear Hiring Manager,", apply:"I am applying for the", at:"position at", closing:"I would welcome the opportunity to discuss how my documented experience and skills may contribute to your team.", sincerely:"Sincerely," },
  fr: { summary:"PROFIL PROFESSIONNEL", skills:"COMPÉTENCES CLÉS", experience:"EXPÉRIENCE PROFESSIONNELLE", education:"FORMATION", certs:"CERTIFICATIONS", languages:"LANGUES", dear:"Madame, Monsieur,", apply:"Je vous présente ma candidature au poste de", at:"au sein de", closing:"Je serais heureux de discuter de la manière dont mon expérience et mes compétences documentées pourraient contribuer à votre équipe.", sincerely:"Cordialement," }
};

function lines(value:string) { return value.split(/\n+/).map(s=>s.trim()).filter(Boolean); }
function extractKeywords(text:string) {
  const words = text.toLocaleLowerCase().match(/[a-zÀ-ÿ][a-zÀ-ÿ+#.-]{2,}/g) || [];
  const freq = new Map<string,number>();
  for (const w of words) if (!stop.has(w)) freq.set(w,(freq.get(w)||0)+1);
  return [...freq.entries()].sort((a,b)=>b[1]-a[1]).slice(0,22).map(x=>x[0]);
}
function buildResume(p:Profile, jobTitle:string, employer:string, lang:Lang) {
  const t=labels[lang], exp=lines(p.experience), edu=lines(p.education), skills=lines(p.skills), certs=lines(p.certifications), langs=lines(p.languages);
  const title = jobTitle.trim() || (lang==="fr"?"Candidature":"Job application");
  const header = [p.email,p.phone,p.location,p.linkedin].filter(Boolean).join("  |  ");
  const sections:{heading:string; body:string[]}[]=[];
  if(p.summary.trim()) sections.push({heading:t.summary,body:[p.summary.trim()]});
  if(skills.length) sections.push({heading:t.skills,body:skills});
  if(exp.length) sections.push({heading:t.experience,body:exp});
  if(edu.length) sections.push({heading:t.education,body:edu});
  if(certs.length) sections.push({heading:t.certs,body:certs});
  if(langs.length) sections.push({heading:t.languages,body:langs});
  const letter = [t.dear,"",`${t.apply} ${title}${employer.trim() ? " "+t.at+" "+employer.trim() : ""}.`,"",p.summary.trim(),"",t.closing,"",t.sincerely,p.name].filter((v,i)=>v!=="" || (i>0 && i<8)).join("\n");
  return {title,header,sections,letter};
}

export default function Home() {
  const [p,setP]=useState<Profile>(empty);
  const [job,setJob]=useState(""); const [jobTitle,setJobTitle]=useState(""); const [employer,setEmployer]=useState("");
  const [lang,setLang]=useState<Lang>("en"); const [notice,setNotice]=useState("");
  const update=(key:keyof Profile,value:string)=>setP(old=>({...old,[key]:value}));
  const keywords=useMemo(()=>extractKeywords(job),[job]);
  const allProfile=useMemo(()=>Object.values(p).join(" ").toLocaleLowerCase(),[p]);
  const matched=keywords.filter(k=>allProfile.includes(k));
  const missing=keywords.filter(k=>!allProfile.includes(k));
  const coverage=keywords.length?Math.round(matched.length/keywords.length*100):0;
  const generated=useMemo(()=>buildResume(p,jobTitle,employer,lang),[p,jobTitle,employer,lang]);
  const ready=!!(p.name.trim() && (p.email.trim()||p.phone.trim()) && jobTitle.trim() && job.trim().length>=30 && (p.summary.trim()||p.experience.trim()||p.skills.trim()));
  const field=(key:keyof Profile,label:string,placeholder:string,multi=false)=> <label className="field" key={key}><span>{label}</span>{multi?<textarea value={p[key]} onChange={e=>update(key,e.target.value)} placeholder={placeholder} rows={key==="summary"?4:5}/>:<input value={p[key]} onChange={e=>update(key,e.target.value)} placeholder={placeholder}/>}</label>;
  const exportPdf=(kind:"resume"|"letter")=>{
    if(!ready){setNotice("Completa nombre, contacto, cargo, descripción y al menos una sección profesional.");return;}
    const pdf=new jsPDF({unit:"mm",format:"letter"}); const margin=18; const width=pdf.internal.pageSize.getWidth()-margin*2; let y=20;
    const add=(txt:string,size:number,bold=false,space=5)=>{pdf.setFont("helvetica",bold?"bold":"normal");pdf.setFontSize(size);const wrapped=pdf.splitTextToSize(txt,width);if(y+wrapped.length*size*.42>260){pdf.addPage();y=20;}pdf.text(wrapped,margin,y);y+=wrapped.length*size*.42+space;};
    if(kind==="resume"){add(p.name,21,true,3);if(generated.header)add(generated.header,8,false,8);for(const s of generated.sections){add(s.heading,10,true,3);for(const b of s.body)add(b,9,false,4);y+=2;}}
    else {add(p.name,19,true,3);if(generated.header)add(generated.header,8,false,10);for(const part of generated.letter.split("\n"))add(part,10,false,3);}
    pdf.save(kind==="resume"?"Canadian-Resume.pdf":"Canadian-Cover-Letter.pdf");setNotice("Documento PDF generado en este dispositivo.");
  };
  const exportDocx=async(kind:"resume"|"letter")=>{
    if(!ready){setNotice("Completa nombre, contacto, cargo, descripción y al menos una sección profesional.");return;}
    const children:Paragraph[]=[];
    children.push(new Paragraph({text:p.name,heading:HeadingLevel.TITLE,spacing:{after:100}}));
    if(generated.header)children.push(new Paragraph({text:generated.header,spacing:{after:260}}));
    if(kind==="resume"){
      for(const s of generated.sections){children.push(new Paragraph({text:s.heading,heading:HeadingLevel.HEADING_2,border:{bottom:{style:BorderStyle.SINGLE,size:4,color:"9AA8B8"}},spacing:{before:180,after:80}}));for(const b of s.body)children.push(new Paragraph({text:b,bullet:s.heading===labels[lang].skills?{indent:240}:undefined,spacing:{after:80}}));}
    } else {for(const part of generated.letter.split("\n"))children.push(new Paragraph({text:part,spacing:{after:140}}));}
    const doc=new Document({sections:[{properties:{page:{size:{width:12240,height:15840},margin:{top:850,right:900,bottom:850,left:900}}},children}]});
    const blob=await Packer.toBlob(doc);const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=kind==="resume"?"Canadian-Resume.docx":"Canadian-Cover-Letter.docx";a.click();URL.revokeObjectURL(url);setNotice("Documento Word generado en este dispositivo.");
  };
  const reset=()=>{setP(empty);setJob("");setJobTitle("");setEmployer("");setNotice("");};
  return <main>
    <header className="topbar"><a className="brand" href="#"><span className="brandIcon"><FileText size={21}/></span><span>Canadian Resume <b>AI</b></span></a><span className="topTag"><ShieldCheck size={14}/> Uso personal · Sin cuenta</span></header>
    <section className="hero"><div className="eyebrow"><Sparkles size={15}/> CANADIAN CAREER DOCUMENT STUDIO</div><h1>Tu próxima oportunidad<br/><em>empieza con tu historia.</em></h1><p>Prepara una hoja de vida clara, profesional y adaptada a cada oferta laboral en Canadá. En inglés o francés, lista para exportar.</p><div className="heroPills"><span><CheckCircle2 size={15}/> Formato canadiense</span><span><CheckCircle2 size={15}/> PDF + Word</span><span><CheckCircle2 size={15}/> Sin foto ni datos sensibles</span></div></section>
    <div className="workspace">
      <section className="panel"><div className="sectionHead"><div className="step">01</div><div><h2>Tu perfil profesional</h2><p>Introduce información real. No inventaremos experiencia ni certificaciones.</p></div></div>
        <div className="formGrid">{field("name","Nombre completo *","Ej. Alex Morgan")}{field("email","Correo electrónico","nombre@email.com")}{field("phone","Teléfono","Ej. +1 000 000 0000")}{field("location","Ciudad y provincia","Ej. Toronto, Ontario")}{field("linkedin","LinkedIn (opcional)","linkedin.com/in/tu-perfil")}</div>
        <div className="formGrid single">{field("summary","Perfil profesional / resumen","Resume tu experiencia, fortalezas y el tipo de trabajo que buscas...",true)}</div>
        <div className="formGrid">{field("experience","Experiencia laboral","Un empleo por bloque. Incluye cargo, empresa, ciudad, fechas y logros verificables.",true)}{field("education","Educación","Título, institución, ciudad y año.",true)}{field("skills","Habilidades","Una habilidad por línea.",true)}{field("languages","Idiomas y nivel","Ej. Spanish — Native; English — B1.",true)}{field("certifications","Certificaciones y licencias","Incluye solo credenciales vigentes o verificables.",true)}</div>
      </section>
      <section className="panel"><div className="sectionHead"><div className="step">02</div><div><h2>La oferta de empleo</h2><p>Pega el anuncio completo para identificar requisitos y palabras clave.</p></div></div>
        <div className="formGrid">{<label className="field"><span>Título del cargo *</span><input value={jobTitle} onChange={e=>setJobTitle(e.target.value)} placeholder="Ej. Warehouse Associate"/></label>}{<label className="field"><span>Empresa / contratista</span><input value={employer} onChange={e=>setEmployer(e.target.value)} placeholder="Nombre de la empresa"/></label>}</div>
        <label className="field"><span>Descripción completa del empleo *</span><textarea className="jobBox" value={job} onChange={e=>setJob(e.target.value)} placeholder="Pega aquí el título, responsabilidades, requisitos, experiencia solicitada, habilidades y condiciones del empleo..." rows={9}/></label>
        <div className="analysisBox"><div className="analysisTitle"><ClipboardPaste size={17}/> Análisis de compatibilidad por palabras clave</div>{job.length>=30?<><div className="scoreLine"><div><strong>{coverage}%</strong><small> coincidencia textual orientativa</small></div><div className="progress"><span style={{width:coverage+"%"}}/></div></div><div className="keywordCols"><div><b className="greenText">Detectadas en tu perfil ({matched.length})</b><div className="chips">{matched.slice(0,12).map(k=><span className="chip good" key={k}>{k}</span>)}</div></div><div><b className="amberText">Revisar si las tienes ({missing.length})</b><div className="chips">{missing.slice(0,12).map(k=><span className="chip" key={k}>{k}</span>)}</div></div></div><p className="finePrint">Este indicador compara palabras del anuncio con el texto de tu perfil. No es una puntuación ATS ni predice una contratación. Comprueba manualmente cada requisito.</p></>:<p className="muted">El análisis aparecerá cuando pegues una descripción de al menos 30 caracteres.</p>}</div>
      </section>
      <section className="panel"><div className="sectionHead"><div className="step">03</div><div><h2>Idioma y documentos</h2><p>Elige el idioma de los documentos. Puedes descargar ambos formatos.</p></div></div>
        <div className="languageChoices"><button className={lang==="en"?"choice active":"choice"} onClick={()=>setLang("en")}><Languages size={18}/><span><b>English</b><small>Resume + Cover Letter</small></span></button><button className={lang==="fr"?"choice active":"choice"} onClick={()=>setLang("fr")}><Languages size={18}/><span><b>Français</b><small>CV + Lettre de motivation</small></span></button></div>
        <div className="downloadGrid"><div className="downloadCard"><div className="fileIcon blue"><FileText/></div><div><b>Hoja de vida</b><small>Canadian-style resume</small></div><div className="downloadActions"><button disabled={!ready} onClick={()=>exportPdf("resume")}>PDF</button><button disabled={!ready} onClick={()=>exportDocx("resume")}>Word</button></div></div><div className="downloadCard"><div className="fileIcon purple"><BriefcaseBusiness/></div><div><b>Carta de presentación</b><small>Cover letter</small></div><div className="downloadActions"><button disabled={!ready} onClick={()=>exportPdf("letter")}>PDF</button><button disabled={!ready} onClick={()=>exportDocx("letter")}>Word</button></div></div></div>
        {!ready&&<p className="hint"><AlertCircle size={15}/> Para habilitar la descarga completa: nombre, correo o teléfono, cargo, descripción y al menos una sección profesional.</p>}
        {notice&&<div className="notice"><CheckCircle2 size={16}/>{notice}</div>}
        <div className="bottomActions"><button className="reset" onClick={reset}><RotateCcw size={15}/> Limpiar formulario</button><span>Los documentos se generan localmente en tu navegador.</span></div>
      </section>
    </div>
    <footer><span>CANADIAN RESUME AI</span><span>Diseñado para postulaciones en Canadá · No inventa datos del candidato</span></footer>
  </main>;
}
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Award, Code2, Download, ExternalLink, Trophy, X, ArrowUpRight, BadgeCheck } from 'lucide-react'
import { achievements, certificates } from './data'

const icons = { award: Award, trophy: Trophy, code: Code2 }
const STORAGE_KEY = 'achievement-popup-dismissed'
export const isPdf = (file = '') => file.toLowerCase().endsWith('.pdf')

/* ---------- Rotating "recent achievements" pop-up ---------- */
export function AchievementPopup({ onOpenCert }) {
  const [visible, setVisible] = useState(false)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    let dismissed = false
    try { dismissed = sessionStorage.getItem(STORAGE_KEY) === '1' } catch { /* storage blocked */ }
    if (dismissed) return
    const t = setTimeout(() => setVisible(true), 2500)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!visible || paused) return
    const t = setInterval(() => setIndex(i => (i + 1) % achievements.length), 5000)
    return () => clearInterval(t)
  }, [visible, paused])

  const close = () => {
    setVisible(false)
    try { sessionStorage.setItem(STORAGE_KEY, '1') } catch { /* ignore */ }
  }

  const a = achievements[index]
  const Icon = icons[a.icon] || Award

  return <AnimatePresence>
    {visible && <motion.aside className="ach-popup" role="status" aria-live="polite"
      initial={{ opacity: 0, y: 40, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: .96 }}
      transition={{ duration: .45, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <button className="ach-close" aria-label="Dismiss achievements" onClick={close}><X size={15}/></button>
      <div className="ach-head"><span className="ach-live"/> RECENT ACHIEVEMENTS</div>
      <AnimatePresence mode="wait">
        <motion.div key={a.id} className="ach-body" initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 }} transition={{ duration: .25 }}>
          <span className="ach-icon"><Icon size={20}/></span>
          <div>
            <small>{a.tag}</small>
            <strong>{a.title}</strong>
            <p>{a.text}</p>
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="ach-foot">
        <div className="ach-dots">{achievements.map((x, i) => <button key={x.id} aria-label={`Show achievement ${i + 1}`} className={i === index ? 'on' : ''} onClick={() => setIndex(i)}/>)}</div>
        {a.certId
          ? <button className="ach-cta" onClick={() => { onOpenCert(a.certId); close() }}>View certificate <ArrowUpRight size={14}/></button>
          : <a className="ach-cta" href="#certificates" onClick={close}>All certificates <ArrowUpRight size={14}/></a>}
      </div>
    </motion.aside>}
  </AnimatePresence>
}

/* ---------- Certificate viewer modal ---------- */
export function CertificateModal({ certId, onClose }) {
  const cert = certificates.find(c => c.id === certId)
  const closeRef = useRef(null)

  useEffect(() => {
    if (!cert) return
    const onKey = e => { if (e.key === 'Escape') onClose() }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [cert, onClose])

  return <AnimatePresence>
    {cert && <motion.div className="cert-backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .2 }}>
      <motion.div className="cert-modal" role="dialog" aria-modal="true" aria-label={cert.title} onClick={e => e.stopPropagation()}
        initial={{ opacity: 0, y: 30, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: .97 }} transition={{ duration: .3, ease: [0.22, 1, 0.36, 1] }}>
        <div className="cert-modal-top">
          <div><small>{cert.issuer}{cert.date && ` · ${cert.date}`}</small><strong>{cert.title}</strong></div>
          <div className="cert-modal-actions">
            {cert.verifyUrl && <a href={cert.verifyUrl} target="_blank" rel="noreferrer"><BadgeCheck size={15}/> Verify</a>}
            <a href={cert.file} target="_blank" rel="noreferrer"><ExternalLink size={15}/> Open</a>
            <a href={cert.file} download><Download size={15}/> Download</a>
            <button ref={closeRef} aria-label="Close certificate" onClick={onClose}><X size={18}/></button>
          </div>
        </div>
        <div className="cert-modal-view">
          {isPdf(cert.file)
            ? <iframe title={cert.title} src={`${cert.file}#view=FitH`}/>
            : <img src={cert.file} alt={`${cert.title} certificate`}/>}
        </div>
      </motion.div>
    </motion.div>}
  </AnimatePresence>
}

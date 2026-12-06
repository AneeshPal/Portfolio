import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Download, ExternalLink, Trophy, X, BadgeCheck } from 'lucide-react'
import { achievements, certificates } from './data'

const STORAGE_KEY = 'achievement-popup-dismissed'
export const isPdf = (file = '') => file.toLowerCase().endsWith('.pdf')

/* ---------- Rotating "recent achievements" pop-up ---------- */
export function AchievementPopup() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let dismissed = false
    try { dismissed = sessionStorage.getItem(STORAGE_KEY) === '1' } catch {}
    if (dismissed) return
    const t = setTimeout(() => setVisible(true), 1500)
    return () => clearTimeout(t)
  }, [])

  const close = () => {
    setVisible(false)
    try { sessionStorage.setItem(STORAGE_KEY, '1') } catch {}
  }

  useEffect(() => {
    if (!visible) return
    const onKey = e => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [visible])

  return <AnimatePresence>
    {visible && <motion.div className="ach-backdrop" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="ach-modal" role="dialog" aria-modal="true" aria-label="Recent achievements" onClick={e => e.stopPropagation()}
        initial={{ opacity: 0, y: 40, scale: .95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: .95 }}
        transition={{ duration: .45, ease: [0.22, 1, 0.36, 1] }}>
        <button className="ach-close" aria-label="Close" onClick={close}><X size={16}/></button>
        <div className="ach-head"><span className="ach-live"/> RECENT ACHIEVEMENTS</div>
        <h3 className="ach-title">Placed through <span className="gradient-text">campus placements.</span></h3>
        <div className="ach-timeline">
          <span className="ach-line"/>
          {achievements.map((a, i) => <motion.div key={a.id} className="ach-event"
            initial={{ opacity: 0, rotateX: -55, z: -140, y: 30 }} animate={{ opacity: 1, rotateX: 0, z: 0, y: 0 }}
            transition={{ delay: .35 + i * .3, duration: .8, ease: [0.22, 1, 0.36, 1] }}>
            <span className="ach-node"><Trophy size={11}/></span>
            <div className="ach-card">
              <small>{a.date}</small>
              <strong>{a.company}</strong>
              <em>{a.status}</em>
              <span>{a.role}</span>
              <p>{a.text}</p>
            </div>
          </motion.div>)}
        </div>
      </motion.div>
    </motion.div>}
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
          <div><small>{cert.issuer}{cert.date && ` · ${cert.date}`}</small><strong>{cert.title}</strong>{cert.description && <p className="cert-modal-desc">{cert.description}</p>}</div>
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

import { useRef, useState } from 'react'
import { FileText, Paperclip, ShieldCheck, Upload, X } from 'lucide-react'

const ALLOWED_EXTENSIONS = new Set(['pdf', 'png', 'jpg', 'jpeg', 'webp'])
const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024

export function UploadModal({ onClose, onUpload }) {
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  function chooseFile(candidate) {
    if (!candidate) return
    const extension = candidate.name.split('.').pop().toLowerCase()
    if (!ALLOWED_EXTENSIONS.has(extension)) { setError('Choose a PDF, JPG, PNG, or WEBP attachment.'); return }
    if (candidate.size > MAX_FILE_SIZE_BYTES) { setError('Files must be 20 MB or smaller.'); return }
    setError('')
    setFile(candidate)
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="upload-title">
        <div className="modal-heading"><div><div className="eyebrow">ADD DOCUMENT</div><h2 id="upload-title">Upload an attachment</h2><p>Attach a purchase order to add it to your workspace.</p></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
        <div className={`drop-zone ${dragging ? 'drop-zone-active' : ''} ${file ? 'drop-zone-has-file' : ''}`} onDragOver={(event) => { event.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); chooseFile(event.dataTransfer.files[0]) }} onClick={() => !file && inputRef.current?.click()}>
          {file ? <><span className="upload-file-icon"><FileText size={21} /></span><b>{file.name}</b><span>{(file.size / (1024 * 1024)).toFixed(2)} MB · Ready to upload</span><button type="button" className="remove-file" onClick={(event) => { event.stopPropagation(); setFile(null) }}><X size={15} /></button></> : <><span className="upload-icon"><Upload size={20} /></span><b>Drop your file here, or <span>browse</span></b><span>PDF, JPG, PNG or WEBP · Up to 20 MB</span></>}
          <input ref={inputRef} hidden type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={(event) => chooseFile(event.target.files?.[0])} />
        </div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="modal-info"><ShieldCheck size={16} /><span>This frontend preview adds the selected document to the local session only.</span></div>
        <div className="modal-actions"><button className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" onClick={() => file && onUpload(file)} disabled={!file}><Paperclip size={15} /> Add attachment</button></div>
      </section>
    </div>
  )
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle, ArrowLeft, Check, ChevronRight, Download, File, FileArchive,
  FileAudio, FileImage, FileSpreadsheet, FileText, Folder as FolderIcon, FolderPlus, HardDrive,
  Inbox, Loader2, Pencil, Presentation, RotateCcw, Search, Trash2, Upload, UploadCloud, X,
} from 'lucide-react'
import PageHeading from '../components/PageHeading'
import EmptyState from '../components/EmptyState'
import Modal from '../components/Modal'
import { useToast } from '../components/Toast'
import {
  countActiveFiles, countTrashedFiles, createPreviewUrl, deleteFilesForever,
  downloadFile, emptyTrash, listFiles, moveFiles, readTextFile, renameFile,
  restoreFiles, storageUsage, trashFiles, uploadFile,
} from '../lib/data/files'
import {
  createFolder, deleteFolderDeep, folderTrail, listAllFolders,
  listChildFolders, renameFolder,
} from '../lib/data/folders'
import { FILE_CATEGORIES, formatBytes, previewKind, relativeTime } from '../lib/format'

const CATEGORY_FILTERS = ['all', ...FILE_CATEGORIES]

const iconForCategory = (category) => {
  if (category === 'Gambar') return FileImage
  if (category === 'Spreadsheet') return FileSpreadsheet
  if (category === 'Presentasi') return Presentation
  if (category === 'Arsip') return FileArchive
  if (category === 'Dokumen') return FileText
  return File
}

function flattenFolders(folders, excludeId = null) {
  const childrenOf = new Map()
  for (const folder of folders) {
    const key = folder.parent_id || 'root'
    if (!childrenOf.has(key)) childrenOf.set(key, [])
    childrenOf.get(key).push(folder)
  }
  const result = []
  const walk = (parentKey, depth) => {
    for (const folder of childrenOf.get(parentKey) || []) {
      if (folder.id === excludeId) continue
      result.push({ ...folder, depth })
      walk(folder.id, depth + 1)
    }
  }
  walk('root', 0)
  return result
}

function NameDialog({ title, initialValue, confirmLabel, onClose, onSubmit }) {
  const [value, setValue] = useState(initialValue || '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (!value.trim()) return setError('Nama tidak boleh kosong.')
    setBusy(true)
    try {
      await onSubmit(value.trim())
      onClose()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return <Modal title={title} eyebrow="RUANGKU" onClose={onClose}>
    <form onSubmit={submit}>
      <label className="field">
        <span>Nama</span>
        <input autoFocus value={value} onChange={e => setValue(e.target.value)} placeholder="Tulis nama..."/>
      </label>
      {error && <div className="form-error">{error}</div>}
      <div className="modal-actions">
        <button type="button" className="button button-secondary" onClick={onClose}>Batal</button>
        <button className="button button-primary" type="submit" disabled={busy}>
          {busy ? 'Menyimpan…' : confirmLabel} <Check size={16}/>
        </button>
      </div>
    </form>
  </Modal>
}

function MoveDialog({ folders, onClose, onMove }) {
  const [target, setTarget] = useState('root')
  const [busy, setBusy] = useState(false)
  const options = useMemo(() => flattenFolders(folders), [folders])

  async function confirm() {
    setBusy(true)
    try {
      await onMove(target === 'root' ? null : target)
      onClose()
    } catch {
      setBusy(false)
    }
  }

  return <Modal title="Pindahkan ke folder" eyebrow="RUANGKU" onClose={onClose}>
    <div className="folder-picker">
      <button className={target === 'root' ? 'folder-option chosen' : 'folder-option'} onClick={() => setTarget('root')}>
        <HardDrive size={15}/> Beranda (folder utama)
      </button>
      {options.map(folder => <button
        key={folder.id}
        className={target === folder.id ? 'folder-option chosen' : 'folder-option'}
        style={{ paddingLeft: `${13 + folder.depth * 15}px` }}
        onClick={() => setTarget(folder.id)}
      >
        <FolderIcon size={15}/> {folder.name}
      </button>)}
      {!options.length && <p className="picker-empty">Belum ada folder lain. Pilih Beranda atau buat folder baru dulu.</p>}
    </div>
    <div className="modal-actions">
      <button type="button" className="button button-secondary" onClick={onClose}>Batal</button>
      <button className="button button-primary" onClick={confirm} disabled={busy}>
        {busy ? 'Memindahkan…' : 'Pindahkan'}
      </button>
    </div>
  </Modal>
}

function PreviewDialog({ file, onClose, onDownload }) {
  const kind = previewKind(file)
  const [url, setUrl] = useState('')
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  const needsUrl = ['image', 'pdf', 'video', 'audio', 'office'].includes(kind)

  useEffect(() => {
    if (!needsUrl) return undefined
    let active = true
    createPreviewUrl(file)
      .then(signed => { if (active) setUrl(signed) })
      .catch(err => { if (active) setError(err.message) })
    return () => { active = false }
  }, [file, needsUrl])

  useEffect(() => {
    if (kind !== 'text') return undefined
    let active = true
    readTextFile(file)
      .then(content => { if (active) setText(content) })
      .catch(err => { if (active) setError(err.message) })
    return () => { active = false }
  }, [file, kind])

  const loading = (needsUrl && !url && !error) || (kind === 'text' && !text && !error)
  const ready = !loading && !error

  return <Modal title={file.name} eyebrow={`${file.category} · ${formatBytes(file.size_bytes)}`} onClose={onClose} wide>
    <div className="viewer">
      {loading && <div className="list-loading"><Loader2 size={16}/> Menyiapkan pratinjau…</div>}
      {!loading && error && <div className="form-error">{error}</div>}
      {ready && kind === 'image' && <img className="viewer-image" src={url} alt={file.name}/>}
      {ready && kind === 'pdf' && <iframe className="viewer-frame" src={url} title={file.name}/>}
      {ready && kind === 'video' && <video className="viewer-video" src={url} controls playsInline/>}
      {ready && kind === 'audio' && <>
        <span className="viewer-audio-icon"><FileAudio size={30}/></span>
        <span className="viewer-audio-name">{file.name}</span>
        <audio className="viewer-audio" src={url} controls/>
      </>}
      {ready && kind === 'text' && <pre className="viewer-text">{text}</pre>}
      {ready && kind === 'office' && <>
        <iframe
          className="viewer-frame"
          src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`}
          title={file.name}
        />
        <span className="viewer-hint">Jika pratinjau tidak muncul, unduh file untuk membukanya.</span>
      </>}
      {ready && kind === 'none' && <EmptyState
        icon={iconForCategory(file.category)}
        title="Pratinjau tidak tersedia"
        text="Format ini belum bisa ditampilkan langsung di browser. Silakan unduh untuk membukanya."
      />}
    </div>
    <div className="modal-actions">
      <button type="button" className="button button-secondary" onClick={onClose}>Tutup</button>
      <button type="button" className="button button-primary" onClick={() => onDownload(file)}>
        <Download size={16}/> Unduh
      </button>
    </div>
  </Modal>
}

export default function FilesPage() {
  const notify = useToast()
  const inputRef = useRef(null)
  const dragDepth = useRef(0)

  const [mode, setMode] = useState('active')
  const [dragging, setDragging] = useState(false)
  const [folderId, setFolderId] = useState(null)
  const [trail, setTrail] = useState([])
  const [folders, setFolders] = useState([])
  const [allFolders, setAllFolders] = useState([])
  const [files, setFiles] = useState([])
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState('')
  const [usage, setUsage] = useState(0)
  const [activeCount, setActiveCount] = useState(0)
  const [trashCount, setTrashCount] = useState(0)
  const [dialog, setDialog] = useState(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(query), 300)
    return () => window.clearTimeout(timer)
  }, [query])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      if (mode === 'trash') {
        setFolders([])
        setTrail([])
        setFiles(await listFiles({ mode: 'trash', search, category }))
      } else {
        const [children, rows, tree] = await Promise.all([
          listChildFolders(folderId),
          listFiles({ folderId, search, category, mode: 'active' }),
          listAllFolders(),
        ])
        setAllFolders(tree)
        setFolders(search.trim() ? [] : children)
        setFiles(rows)
        setTrail(folderId ? await folderTrail(folderId) : [])
      }
    } catch (err) {
      notify(err.message)
    } finally {
      setLoading(false)
    }
  }, [mode, folderId, search, category, notify])

  const loadCounters = useCallback(async () => {
    try {
      const [used, active, trashed] = await Promise.all([
        storageUsage(), countActiveFiles(), countTrashedFiles(),
      ])
      setUsage(used)
      setActiveCount(active)
      setTrashCount(trashed)
    } catch {
      // Penghitung hanya informasi tambahan, kegagalan tidak perlu menghentikan halaman.
    }
  }, [])

  useEffect(() => { load() }, [load])
  useEffect(() => { loadCounters() }, [loadCounters])

  // Cegah browser membuka file saat dijatuhkan di luar area unggah.
  useEffect(() => {
    const prevent = event => event.preventDefault()
    window.addEventListener('dragover', prevent)
    window.addEventListener('drop', prevent)
    return () => {
      window.removeEventListener('dragover', prevent)
      window.removeEventListener('drop', prevent)
    }
  }, [])

  async function afterMutation(message) {
    notify(message)
    await Promise.all([load(), loadCounters()])
  }

  async function uploadFiles(picked) {
    if (!picked.length) return
    setUploading(`Mengunggah ${picked.length} file…`)
    let uploaded = 0
    try {
      for (const file of picked) {
        await uploadFile({ file, folderId, category: category === 'all' ? null : category })
        uploaded += 1
      }
      await afterMutation(`${uploaded} file berhasil diunggah.`)
    } catch (err) {
      notify(uploaded ? `${uploaded} file terunggah, lalu gagal: ${err.message}` : err.message)
      await Promise.all([load(), loadCounters()])
    } finally {
      setUploading('')
    }
  }

  function handleUpload(event) {
    const picked = Array.from(event.target.files || [])
    event.target.value = ''
    uploadFiles(picked)
  }

  function onDragEnter(event) {
    if (!activeMode || !event.dataTransfer?.types?.includes('Files')) return
    event.preventDefault()
    dragDepth.current += 1
    setDragging(true)
  }

  function onDragOver(event) {
    if (!activeMode || !event.dataTransfer?.types?.includes('Files')) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
  }

  function onDragLeave() {
    dragDepth.current = Math.max(0, dragDepth.current - 1)
    if (dragDepth.current === 0) setDragging(false)
  }

  function onDrop(event) {
    if (!activeMode) return
    event.preventDefault()
    dragDepth.current = 0
    setDragging(false)
    const dropped = Array.from(event.dataTransfer?.files || [])
    if (dropped.length) uploadFiles(dropped)
  }

  async function runAction(action) {
    setBusy(true)
    try {
      await action()
      await load()
    } catch (err) {
      notify(err.message)
    } finally {
      setBusy(false)
    }
  }

  function openFolder(id) {
    setFolderId(id)
    setQuery('')
    setSearch('')
    setCategory('all')
  }

  function switchMode(next) {
    setMode(next)
    setFolderId(null)
    setCategory('all')
  }

  const activeMode = mode === 'active'
  const currentFolderName = trail.length ? trail[trail.length - 1].name : 'File saya'

  return <div
    className="dropzone"
    onDragEnter={onDragEnter}
    onDragOver={onDragOver}
    onDragLeave={onDragLeave}
    onDrop={onDrop}
  >
    <PageHeading
      eyebrow="PENYIMPANAN PRIBADI"
      title="File saya"
      description="Simpan, atur, dan temukan kembali dokumen pentingmu."
      action={<>
        <input ref={inputRef} type="file" multiple hidden onChange={handleUpload}/>
        <button className="button button-primary" onClick={() => inputRef.current?.click()} disabled={Boolean(uploading)}>
          {uploading ? <><Loader2 size={16}/> {uploading}</> : <><Upload size={16}/> Upload file</>}
        </button>
      </>}
    />

    <div className="mode-tabs">
      <button className={activeMode ? 'mode-tab active' : 'mode-tab'} onClick={() => switchMode('active')}>
        <FolderIcon size={15}/> File saya
      </button>
      <button className={activeMode ? 'mode-tab' : 'mode-tab active'} onClick={() => switchMode('trash')}>
        <Trash2 size={15}/> Recycle Bin
        {trashCount > 0 && <span className="chip-count">{trashCount}</span>}
      </button>
    </div>

    {activeMode && <div className="storage-card">
      <div className="storage-icon"><HardDrive size={22}/></div>
      <div>
        <strong>{activeCount} file tersimpan</strong>
        <span>Total {formatBytes(usage)} terpakai. Maksimal 25 MB per file.</span>
      </div>
    </div>}

    <div className="files-toolbar">
      <label className="search-field">
        <Search size={15}/>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={activeMode ? 'Cari file di semua folder...' : 'Cari di Recycle Bin...'}
        />
        {query && <button type="button" onClick={() => setQuery('')} aria-label="Bersihkan pencarian"><X size={14}/></button>}
      </label>
      <div className="filter-chips">
        {CATEGORY_FILTERS.map(item => <button
          key={item}
          className={category === item ? 'filter-chip chosen' : 'filter-chip'}
          onClick={() => setCategory(item)}
        >{item === 'all' ? 'Semua' : item}</button>)}
      </div>
    </div>

    {activeMode && !search.trim() && trail.length > 0 && <nav className="breadcrumb" aria-label="Lokasi folder">
      <button onClick={() => openFolder(null)}>Beranda</button>
      {trail.map((crumb, index) => <span key={crumb.id}>
        <ChevronRight size={13}/>
        <button
          className={index === trail.length - 1 ? 'current' : ''}
          onClick={() => openFolder(crumb.id)}
        >{crumb.name}</button>
      </span>)}
    </nav>}

    {activeMode && !search.trim() && <div className="folder-head">
      <h2>{folderId ? 'Folder' : 'Folder saya'}</h2>
      <button className="text-button" onClick={() => setDialog({ type: 'new-folder' })}>
        <FolderPlus size={15}/> Folder baru
      </button>
    </div>}

    {loading
      ? <div className="list-loading"><Loader2 size={16}/> Memuat file…</div>
      : <>
          {activeMode && folders.length > 0 && <div className="folder-grid">
            {folders.map(folder => <div className="folder-tile" key={folder.id}>
              <button className="folder-tile-main" onClick={() => openFolder(folder.id)}>
                <span className="folder-icon"><FolderIcon size={21}/></span>
                <strong>{folder.name}</strong>
                <span>{relativeTime(folder.created_at)}</span>
              </button>
              <div className="folder-tile-actions">
                <button aria-label="Ubah nama folder" disabled={busy} onClick={() => setDialog({ type: 'rename-folder', folder })}><Pencil size={14}/></button>
                <button aria-label="Hapus folder" disabled={busy} onClick={() => {
                  if (window.confirm(`Hapus folder "${folder.name}" beserta seluruh isinya?`)) {
                    runAction(async () => {
                      await deleteFolderDeep(folder.id)
                      notify('Folder dihapus.')
                    })
                  }
                }}><Trash2 size={14}/></button>
              </div>
            </div>)}
          </div>}

          {files.length > 0 && <div className="file-list">
            {files.map(file => {
              const Icon = iconForCategory(file.category)
              return <div className="file-item" key={file.id}>
                <button className="file-main" onClick={() => setDialog({ type: 'preview', file })}>
                  <span className="file-thumb"><Icon size={19}/></span>
                  <span className="file-meta">
                    <strong>{file.name}</strong>
                    <span>{file.category} · {formatBytes(file.size_bytes)} · {activeMode ? relativeTime(file.created_at) : `dihapus ${relativeTime(file.deleted_at)}`}</span>
                  </span>
                </button>
                <div className="file-actions">
                  {activeMode ? <>
                    <button aria-label="Ubah nama" disabled={busy} onClick={() => setDialog({ type: 'rename-file', file })}><Pencil size={15}/></button>
                    <button aria-label="Pindahkan" disabled={busy} onClick={() => setDialog({ type: 'move', file })}><ArrowLeft size={15}/></button>
                    <button aria-label="Unduh" disabled={busy} onClick={() => runAction(() => downloadFile(file))}><Download size={15}/></button>
                    <button aria-label="Pindahkan ke Recycle Bin" disabled={busy} onClick={() => {
                      if (window.confirm(`Pindahkan "${file.name}" ke Recycle Bin?`)) {
                        runAction(async () => {
                          await trashFiles([file.id])
                          notify('File dipindahkan ke Recycle Bin.')
                        })
                      }
                    }}><Trash2 size={15}/></button>
                  </> : <>
                    <button aria-label="Pulihkan" disabled={busy} onClick={() => runAction(async () => {
                      await restoreFiles([file.id])
                      notify('File dipulihkan.')
                    })}><RotateCcw size={15}/></button>
                    <button aria-label="Hapus permanen" disabled={busy} onClick={() => {
                      if (window.confirm(`Hapus "${file.name}" secara permanen? Tindakan ini tidak bisa dibatalkan.`)) {
                        runAction(async () => {
                          await deleteFilesForever([file.id])
                          notify('File dihapus permanen.')
                        })
                      }
                    }}><Trash2 size={15}/></button>
                  </>}
                </div>
              </div>
            })}
          </div>}

          {!files.length && !(activeMode && folders.length) && (activeMode
            ? <div className="surface-card">
                <EmptyState
                  icon={Inbox}
                  title={search.trim() ? 'Tidak ada file yang cocok' : 'Folder ini masih kosong'}
                  text={search.trim() ? 'Coba kata kunci atau kategori lain.' : 'Unggah file pertama atau buat folder baru untuk merapikan dokumenmu.'}
                />
              </div>
            : <div className="surface-card">
                <EmptyState icon={Trash2} title="Recycle Bin kosong" text="File yang kamu hapus akan muncul di sini dan masih bisa dipulihkan."/>
              </div>)}
        </>}

    {!activeMode && trashCount > 0 && <div className="trash-actions">
      <button className="button button-secondary" disabled={busy} onClick={() => {
        if (window.confirm('Hapus permanen seluruh isi Recycle Bin?')) {
          runAction(async () => {
            await emptyTrash()
            notify('Recycle Bin dikosongkan.')
          })
        }
      }}>
        <AlertTriangle size={16}/> Kosongkan Recycle Bin
      </button>
    </div>}

    <div className="tip-box">
      <FileText size={17}/>
      <span>Mendukung PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, JPG, PNG, ZIP, dan lainnya hingga 25 MB per file. File yang dihapus masuk ke Recycle Bin sebelum dihapus permanen.</span>
    </div>

    {dialog?.type === 'new-folder' && <NameDialog
      title="Folder baru" initialValue="" confirmLabel="Buat folder"
      onClose={() => setDialog(null)}
      onSubmit={async name => {
        await createFolder({ name, parentId: folderId })
        await afterMutation('Folder dibuat.')
      }}
    />}

    {dialog?.type === 'rename-folder' && <NameDialog
      title="Ubah nama folder" initialValue={dialog.folder.name} confirmLabel="Simpan"
      onClose={() => setDialog(null)}
      onSubmit={async name => {
        await renameFolder(dialog.folder.id, name)
        await afterMutation('Nama folder diperbarui.')
      }}
    />}

    {dialog?.type === 'rename-file' && <NameDialog
      title="Ubah nama file" initialValue={dialog.file.name} confirmLabel="Simpan"
      onClose={() => setDialog(null)}
      onSubmit={async name => {
        await renameFile(dialog.file.id, name)
        await afterMutation('Nama file diperbarui.')
      }}
    />}

    {dialog?.type === 'move' && <MoveDialog
      folders={allFolders}
      onClose={() => setDialog(null)}
      onMove={async destination => {
        setBusy(true)
        try {
          await moveFiles([dialog.file.id], destination)
          await afterMutation('File dipindahkan.')
        } finally {
          setBusy(false)
        }
      }}
    />}

    {dialog?.type === 'preview' && <PreviewDialog
      file={dialog.file}
      onClose={() => setDialog(null)}
      onDownload={file => runAction(() => downloadFile(file))}
    />}

    {dragging && <div className="drop-overlay">
      <div className="drop-card">
        <span className="drop-icon"><UploadCloud size={26}/></span>
        <strong>Lepaskan file di sini</strong>
        <span className="drop-hint">File akan diunggah ke “{currentFolderName}”.</span>
      </div>
    </div>}
  </div>
}

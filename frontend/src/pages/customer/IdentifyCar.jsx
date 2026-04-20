import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/Layout'
import { api } from '../../api/client'
import { supabase } from '../../lib/supabase'
import { getRandomCar } from '../../lib/aiSimulation'

const LUXURY_STYLE = {
  1: { badge: 'bg-bg-elevated text-text-muted border-border-light', dot: 'bg-text-dim' },
  2: { badge: 'bg-bg-elevated text-text-secondary border-border-medium', dot: 'bg-accent/50' },
  3: { badge: 'text-accent border-accent/40', dot: 'bg-accent' },
}
const LUXURY_LABEL = { 1: 'Standard', 2: 'Premium', 3: 'Ultra-Luxury' }

// 10 messages × 300 ms = 3 000 ms exactly
const SCAN_MESSAGES = [
  'Initializing neural scan...',
  'Analyzing geometry...',
  'Hex-code: 0x4F2A...',
  'Searching database...',
  'Pattern match: 0x7C1B...',
  'Analyzing chassis structure...',
  'Hex-code: 0xA3D9...',
  'Matching luxury database...',
  'Neural scan: 0xF4E2...',
  'Finalising identification...',
]

const SCAN_STEP_MS = 300            // each message lasts 300 ms
const SCAN_TOTAL_MS = 3000          // total overlay duration

const GOLD_BAR = { background: 'linear-gradient(90deg,transparent,#C9A84C 40%,#D4B86A 60%,transparent)' }

export default function IdentifyCar() {
  const navigate  = useNavigate()
  const fileRef   = useRef(null)
  const timerRef  = useRef(null)   // holds the setInterval id

  const [makes,         setMakes]        = useState([])
  const [models,        setModels]       = useState([])
  const [selectedMake,  setMake]         = useState('')
  const [selectedModel, setModel]        = useState('')
  const [car,           setCar]          = useState(null)
  const [loadingMakes,  setLoadingMakes] = useState(true)
  const [loadingModels, setLoadingModels]= useState(false)
  const [error,         setError]        = useState('')

  const [scanFile,     setScanFile]    = useState(null)
  const [scanPreview,  setScanPreview] = useState(null)
  const [scanning,     setScanning]   = useState(false)
  const [scanStep,     setScanStep]   = useState(0)
  const [scanError,    setScanError]  = useState('')
  const [aiMatchLabel, setAiMatchLabel] = useState('')   // "Make Model"

  // ── Load makes ──────────────────────────────────────────
  useEffect(() => {
    api.get('/cars/makes')
      .then(d => setMakes(d.makes))
      .catch(e => setError(e.message))
      .finally(() => setLoadingMakes(false))
  }, [])

  // ── Load models when make changes ────────────────────────
  useEffect(() => {
    if (!selectedMake) { setModels([]); setModel(''); setCar(null); return }
    setLoadingModels(true); setModel(''); setCar(null)
    api.get('/cars/models?make=' + encodeURIComponent(selectedMake))
      .then(d => setModels(d.models))
      .catch(e => setError(e.message))
      .finally(() => setLoadingModels(false))
  }, [selectedMake])

  function handleModelChange(id) {
    setModel(id)
    setCar(models.find(m => String(m.id) === String(id)) || null)
  }

  function proceedToQuote() {
    localStorage.setItem('vv_car', JSON.stringify(car))
    navigate('/customer/quote')
  }

  function handleDrop(e) {
    e.preventDefault()
    const file = e.dataTransfer.files && e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) startScan(file)
  }

  // ── Core simulation ──────────────────────────────────────
  async function startScan(file) {
    setScanFile(file)
    setScanPreview(URL.createObjectURL(file))
    setScanning(true)
    setScanStep(0)
    setScanError('')
    setAiMatchLabel('')
    setMake(''); setModel(''); setCar(null)

    // Cycle messages every SCAN_STEP_MS for exactly SCAN_TOTAL_MS
    let idx = 0
    timerRef.current = setInterval(() => {
      idx += 1
      if (idx < SCAN_MESSAGES.length) setScanStep(idx)
    }, SCAN_STEP_MS)

    await new Promise(r => setTimeout(r, SCAN_TOTAL_MS))
    clearInterval(timerRef.current)
    setScanning(false)

    // ── Fetch all cars and pick one at random ────────────────
    try {
      const { data, error: dbErr } = await supabase
        .from('cars_metadata')
        .select('*')

      if (dbErr) throw dbErr
      if (!data || data.length === 0) {
        setScanError('No vehicles found in database.')
        return
      }

      const picked = getRandomCar(data)

      // Auto-fill make → fetch models for that make → set model + car
      setMake(picked.make)
      const modelsResult = await api.get('/cars/models?make=' + encodeURIComponent(picked.make))
      const list = modelsResult.models || []
      setModels(list)

      const found = list.find(m => m.id === picked.id)
      if (found) {
        setModel(String(found.id))
        setCar(found)
        setAiMatchLabel(`${picked.make} ${picked.model}`)
      } else {
        // Fallback: use first model of that make
        if (list.length > 0) {
          setModel(String(list[0].id))
          setCar(list[0])
          setAiMatchLabel(`${picked.make} ${list[0].model}`)
        } else {
          setScanError('Could not auto-fill model. Please select manually.')
        }
      }
    } catch (err) {
      setScanError(err.message || 'Identification failed.')
    }
  }

  function resetScan() {
    if (timerRef.current) clearInterval(timerRef.current)
    setScanFile(null); setScanPreview(null); setScanning(false)
    setScanStep(0); setScanError(''); setAiMatchLabel('')
    setMake(''); setModel(''); setCar(null)
  }

  const level = car ? LUXURY_STYLE[car.luxury_level] : null
  const progress = ((scanStep + 1) / SCAN_MESSAGES.length) * 100

  return (
    <Layout>
      <div className="page-header">
        <h2 className="page-title">Select Your Vehicle</h2>
        <p className="page-sub">Upload a photo for AI identification, or select manually.</p>
      </div>

      <div className="max-w-xl space-y-5">
        {error && <div className="alert-error"><p className="text-sm text-text-primary">{error}</p></div>}

        {/* ── AI Upload Zone ──────────────────────────────── */}
        <div className="card relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px]" style={GOLD_BAR} />
          <p className="form-label mb-3">AI Vehicle Scanner</p>

          {/* Empty state — show when no file is selected yet */}
          {!scanFile && !scanning && (
            <div
              className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer"
              style={{ borderColor: '#D3D3D3', transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)' }}
              onDragOver={e => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileRef.current && fileRef.current.click()}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = '#C9A84C'
                e.currentTarget.style.backgroundColor = 'rgba(201,168,76,0.03)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = '#D3D3D3'
                e.currentTarget.style.backgroundColor = ''
              }}
            >
              <input ref={fileRef} type="file" accept="image/*" className="hidden"
                onChange={e => { const f = e.target.files && e.target.files[0]; if (f) startScan(f) }} />
              <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.25)' }}>
                <svg className="w-7 h-7 text-accent" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <circle cx="12" cy="13" r="3" />
                </svg>
              </div>
              <p className="text-sm font-medium text-text-primary mb-1">Drop a vehicle photo here</p>
              <p className="text-xs text-text-muted">or click to browse</p>
            </div>
          )}

          {/* ── Scanning overlay (active for 3 s) ─────────── */}
          {scanning && scanPreview && (
            <div className="relative rounded-xl overflow-hidden" style={{ height: '220px' }}>
              <img src={scanPreview} alt="Scanning" className="w-full h-full object-cover"
                style={{ filter: 'brightness(0.45) grayscale(0.3)' }} />

              {/* Moving scan line */}
              <div style={{
                position: 'absolute', left: 0, right: 0, height: '2px',
                background: 'linear-gradient(90deg,transparent,#C9A84C,transparent)',
                animation: 'scanMove 1.4s ease-in-out infinite',
                boxShadow: '0 0 12px rgba(201,168,76,0.8)',
              }} />

              {/* Corner brackets */}
              <div className="absolute top-4 left-4 w-6 h-6"
                style={{ borderTop: '2px solid #C9A84C', borderLeft: '2px solid #C9A84C' }} />
              <div className="absolute top-4 right-4 w-6 h-6"
                style={{ borderTop: '2px solid #C9A84C', borderRight: '2px solid #C9A84C' }} />
              <div className="absolute bottom-14 left-4 w-6 h-6"
                style={{ borderBottom: '2px solid #C9A84C', borderLeft: '2px solid #C9A84C' }} />
              <div className="absolute bottom-14 right-4 w-6 h-6"
                style={{ borderBottom: '2px solid #C9A84C', borderRight: '2px solid #C9A84C' }} />

              {/* Bottom HUD strip */}
              <div className="absolute bottom-0 left-0 right-0 px-5 py-4"
                style={{ background: 'linear-gradient(transparent,rgba(0,0,0,0.8))' }}>
                <div className="flex items-center gap-2.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse flex-shrink-0" />
                  <p className="text-white text-sm font-medium" style={{ color: '#C9A84C' }}>
                    {SCAN_MESSAGES[scanStep]}
                  </p>
                </div>
                <div className="mt-2 h-0.5 rounded-full bg-white/20 overflow-hidden">
                  <div className="h-full rounded-full"
                    style={{
                      width: progress + '%',
                      background: 'linear-gradient(90deg,#C9A84C,#D4B86A)',
                      transition: 'width 0.28s cubic-bezier(0.4,0,0.2,1)',
                    }} />
                </div>
              </div>
            </div>
          )}

          {/* ── Post-scan preview strip (success state) ────── */}
          {scanFile && !scanning && aiMatchLabel && (
            <div className="relative rounded-xl overflow-hidden animate-fade-up" style={{ height: '120px' }}>
              <img src={scanPreview} alt="Scanned vehicle" className="w-full h-full object-cover"
                style={{ filter: 'brightness(0.6)' }} />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-8 h-8 rounded-full mx-auto mb-1.5 flex items-center justify-center text-white text-sm font-bold"
                    style={{ background: '#C9A84C' }}>
                    ✓
                  </div>
                  <p className="text-white text-xs font-medium">AI Scan Complete</p>
                </div>
              </div>
              <button
                onClick={resetScan}
                className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs"
                style={{ background: 'rgba(0,0,0,0.55)', transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)' }}
                title="Scan a different photo"
              >✕</button>
            </div>
          )}

          {/* ── Post-scan preview strip (error state) ─────── */}
          {scanFile && !scanning && !aiMatchLabel && scanError && (
            <div className="mt-3 text-center">
              <p className="text-xs text-text-muted mb-2">{scanError}</p>
              <button onClick={resetScan} className="btn-secondary text-xs">Try another photo</button>
            </div>
          )}
        </div>

        {/* ── Divider ─────────────────────────────────────── */}
        <div className="flex items-center gap-3">
          <div className="divider flex-1" />
          <span className="text-[11px] text-text-muted uppercase tracking-widest">or select manually</span>
          <div className="divider flex-1" />
        </div>

        {/* ── Manual dropdowns ────────────────────────────── */}
        <div className="card space-y-5">

          {/* AI Match label — shown above dropdowns after a successful scan */}
          {aiMatchLabel && (
            <div className="flex items-center gap-2 animate-fade-up"
              style={{ transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)' }}>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
                style={{
                  color: '#C9A84C',
                  border: '1px solid rgba(201,168,76,0.45)',
                  backgroundColor: 'rgba(201,168,76,0.08)',
                  letterSpacing: '0.02em',
                }}>
                <svg className="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd" />
                </svg>
                AI Match Found: {aiMatchLabel} &mdash; 92% Confidence
              </span>
            </div>
          )}

          <div>
            <label className="form-label">Step 1 - Select Make</label>
            <div className="relative">
              <select
                className="form-input appearance-none pr-10 cursor-pointer"
                value={selectedMake}
                onChange={e => { setMake(e.target.value); setAiMatchLabel('') }}
                disabled={loadingMakes}
              >
                <option value="">{loadingMakes ? 'Loading makes...' : '- Choose a brand -'}</option>
                {makes.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <ChevronIcon />
            </div>
          </div>

          <div className={'transition-all duration-300 ' + (selectedMake ? 'opacity-100' : 'opacity-40 pointer-events-none')}>
            <label className="form-label">Step 2 - Select Model</label>
            <div className="relative">
              <select
                className="form-input appearance-none pr-10 cursor-pointer"
                value={selectedModel}
                onChange={e => handleModelChange(e.target.value)}
                disabled={!selectedMake || loadingModels}
              >
                <option value="">
                  {loadingModels
                    ? 'Loading models...'
                    : (selectedMake ? '- Choose a ' + selectedMake + ' model -' : '- Select make first -')}
                </option>
                {models.map(m => <option key={m.id} value={m.id}>{m.model} ({m.year})</option>)}
              </select>
              <ChevronIcon />
            </div>
          </div>
        </div>

        {/* ── Vehicle confirmed card (pricing trigger) ────── */}
        {car && (
          <div className="card animate-fade-up relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[2px]" style={GOLD_BAR} />
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="text-[10px] text-text-muted uppercase tracking-widest mb-1">
                  {aiMatchLabel ? 'AI Confirmed' : 'Vehicle Confirmed'}
                </p>
                <h3 className="text-xl font-bold text-text-primary">{car.make} {car.model}</h3>
              </div>
              <span className={'badge flex-shrink-0 ' + (level ? level.badge : '')}>
                <span className={'w-1.5 h-1.5 rounded-full mr-1.5 ' + (level ? level.dot : '')} />
                {LUXURY_LABEL[car.luxury_level]}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-5">
              {[
                { label: 'Year',      value: car.year },
                { label: 'Body Type', value: car.body_type },
                { label: 'Level',     value: 'L' + car.luxury_level },
              ].map(({ label, value }) => (
                <div key={label} className="bg-bg-elevated border border-border-light rounded-lg px-3 py-2.5 text-center">
                  <p className="text-[10px] text-text-muted uppercase tracking-wider mb-1">{label}</p>
                  <p className="text-sm font-semibold text-text-primary">{value}</p>
                </div>
              ))}
            </div>
            <button onClick={proceedToQuote} className="btn-primary w-full">Get a Quote</button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes scanMove {
          0%   { top: 5%;  }
          50%  { top: 88%; }
          100% { top: 5%;  }
        }
      `}</style>
    </Layout>
  )
}

function ChevronIcon() {
  return (
    <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
      <svg className="w-4 h-4 text-text-muted" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  )
}

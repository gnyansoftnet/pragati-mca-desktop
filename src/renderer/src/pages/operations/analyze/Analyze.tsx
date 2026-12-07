// import React, { useState, useEffect } from 'react'
// import { Search, Activity, CheckCircle2, Clock, RefreshCw } from 'lucide-react'
// import { toast } from 'react-toastify'
// import { useAuth } from '@renderer/context/AuthContext'
// import PageBreadcrumb from '@renderer/components/breadcrumbs/PageBreadcrumb'
// import CustomForm from '@renderer/components/customform/CustomForm'
// import Button1 from '@renderer/components/buttons/Button1'
// import { useSerialSnapshot } from '@renderer/hooks/useSerial'

// import api from '@renderer/services'
// import { MilkSampleDto, MilkSampleUpdateDto } from '@shared/dtos/milk-collection/milk-sample.dto'
// import { analyzerName, isAnalyzer } from '@shared/dtos/connection/serial-com-port.dto'
// import useShift from '@renderer/hooks/useShift'

// export const Analyze: React.FC = () => {
//   const { user } = useAuth()
//   const { shiftOptions, currentShiftId, getShiftLabel } = useShift(user?.plant)

//   // Current Date default
//   const getCurrentLocalDate = (): string => {
//     const today = new Date()
//     const year = today.getFullYear()
//     const month = String(today.getMonth() + 1).padStart(2, '0')
//     const day = String(today.getDate()).padStart(2, '0')
//     return `${year}-${month}-${day}`
//   }

//   const [date, setDate] = useState<string>(getCurrentLocalDate())
//   const [shift, setShift] = useState<string>(currentShiftId)
//   useEffect(() => {
//     if (currentShiftId) {
//       setShift(currentShiftId)
//     }
//   }, [currentShiftId])

//   const [plant, setPlant] = useState<string>(user?.plant)

//   const [samples, setSamples] = useState<MilkSampleDto[]>([])
//   const [loading, setLoading] = useState<boolean>(false)
//   const [updatingSampleId, setUpdatingSampleId] = useState<number | null>(null)
//   const [selectedPorts, setSelectedPorts] = useState<Record<number, string>>({})
//   const [activeSampleId, setActiveSampleId] = useState<number | null>(null)

//   // Live serial snapshot to detect connected Milk Analyzer ports
//   const snap = useSerialSnapshot()
//   const connectedAnalyzers = snap.ports
//     .filter((p) => isAnalyzer(p.parserType) && p.status === 'connected')
//     .sort((a, b) => a.parserType.localeCompare(b.parserType))

//   // const shifts = [
//   //   { value: '1', label: 'Morning' },
//   //   { value: '2', label: 'Evening' }
//   // ]
//   const shifts = shiftOptions

//   // const plantOptions = [
//   //   { value: '1102', label: 'Raipur' },
//   //   { value: '1103', label: 'Jagatpur' }
//   // ]

//   // 1. Fetch samples when user clicks "Find"
//   const fetchMilkSamples = async () => {
//     try {
//       setLoading(true)
//       const result = await api.sample.getMilkSamples(date, Number(shift), plant)
//       setSamples(Array.isArray(result) ? result : [])
//       toast.success(`Found ${result?.length || 0} milk samples.`)
//     } catch (error) {
//       console.error('Failed to fetch milk samples:', error)
//       toast.error('Failed to fetch milk samples.')
//     } finally {
//       setLoading(false)
//     }
//   }

//   // Set to true while testing without physical hardware, false in production
//   const IS_TEST_MODE = false
//   const DEFAULT_TEST_FAT = 4.2
//   const DEFAULT_TEST_SNF = 8.5

//   // Lookup live FAT/SNF for a specific analyzer ("analyzer-1" ... "analyzer-4")
//   const getLiveReading = (analyzerRole?: string) => {
//     if (!analyzerRole) return { fat: null as number | null, snf: null as number | null }
//     const rawFat = snap.readings[`${analyzerRole}.fat`]?.value
//     const rawSnf = snap.readings[`${analyzerRole}.snf`]?.value
//     return {
//       fat: rawFat !== undefined ? Number(rawFat) : IS_TEST_MODE ? DEFAULT_TEST_FAT : null,
//       snf: rawSnf !== undefined ? Number(rawSnf) : IS_TEST_MODE ? DEFAULT_TEST_SNF : null
//     }
//   }

//   // 1. On dropdown change: select analyzer & track this sample as active
//   const handlePortSelect = (sample: MilkSampleDto, chosenAnalyzer: string) => {
//     if (!chosenAnalyzer) {
//       setSelectedPorts((prev) => {
//         const next = { ...prev }
//         delete next[sample.id]
//         return next
//       })
//       if (activeSampleId === sample.id) {
//         setActiveSampleId(null)
//       }
//       return
//     }
//     setSelectedPorts((prev) => ({ ...prev, [sample.id]: chosenAnalyzer }))
//     setActiveSampleId(sample.id)
//     // toast.info(
//     //   `${analyzerName(chosenAnalyzer)} selected for Sample #${sample.sampleCode}. Ready for reading.`
//     // )
//   }

//   // 2. Global Enter key listener: saves the active sample with machine readings
//   useEffect(() => {
//     const handleKeyDown = (e: KeyboardEvent) => {
//       if (e.key !== 'Enter') return
//       // Don't intercept Enter if user is typing in date/search inputs
//       const target = e.target as HTMLElement | null
//       const tagName = target?.tagName
//       if (tagName === 'INPUT' || tagName === 'TEXTAREA') {
//         return
//       }
//       // 1. Check current active sample
//       let targetSample = samples.find(
//         (s) => s.id === activeSampleId && selectedPorts[s.id] && Number(s.isAnalyse) !== 1
//       )
//       // 2. Fallback: find any pending sample with port selected and live readings > 0
//       if (!targetSample) {
//         targetSample = samples.find((s) => {
//           const port = selectedPorts[s.id]
//           if (!port || Number(s.isAnalyse) === 1) return false
//           const { fat, snf } = getLiveReading(port)
//           return (fat ?? 0) > 0 || (snf ?? 0) > 0
//         })
//       }
//       if (targetSample && updatingSampleId === null) {
//         e.preventDefault()
//         handleSubmitSample(targetSample)
//       }
//     }
//     window.addEventListener('keydown', handleKeyDown)
//     return () => window.removeEventListener('keydown', handleKeyDown)
//   }, [activeSampleId, samples, selectedPorts, updatingSampleId, snap.readings, date, shift, plant])

//   // 2. Submit only when valid machine data (> 0.0) arrives for that row's analyzer
//   const handleSubmitSample = async (sample: MilkSampleDto) => {
//     const chosenAnalyzer = selectedPorts[sample.id]
//     if (!chosenAnalyzer) {
//       toast.warn('Please select an Analyzer Port first.')
//       return
//     }

//     const { fat: liveFat, snf: liveSnf } = getLiveReading(chosenAnalyzer)
//     const fatToSubmit = liveFat !== null ? liveFat : Number(sample.fat ?? 0)
//     const snfToSubmit = liveSnf !== null ? liveSnf : Number(sample.snf ?? 0)

//     if (fatToSubmit <= 0 && snfToSubmit <= 0) {
//       toast.error('Cannot submit: Machine reading is 0.0! Please wait for analyzer reading.')
//       return
//     }

//     try {
//       setUpdatingSampleId(sample.id)
//       const payload = {
//         sampleDate: date,
//         shift: Number(shift),
//         plant: String(user?.plant || plant),
//         sampleCode: String(sample.sampleCode),
//         fat: fatToSubmit,
//         snf: snfToSubmit
//       }

//       await api.sample.updateMilkSample(payload)

//       // Clear only this analyzer's readings so old FAT/SNF cannot be reused
//       if (window.api?.clearSerialReadings) {
//         await window.api.clearSerialReadings([
//           `${chosenAnalyzer}.fat`,
//           `${chosenAnalyzer}.snf`,
//           `${chosenAnalyzer}.wtr`,
//           `${chosenAnalyzer}.temp`
//         ])
//       }

//       setSelectedPorts((prev) => {
//         const next = { ...prev }
//         delete next[sample.id]
//         return next
//       })
//       setActiveSampleId(null)

//       toast.success(
//         `Sample #${sample.sampleCode} submitted! (FAT: ${fatToSubmit.toFixed(2)}%, SNF: ${snfToSubmit.toFixed(2)}%)`
//       )
//       await fetchMilkSamples()
//     } catch (error) {
//       console.error('Failed to submit analysis:', error)
//       toast.error('Failed to submit analysis.')
//     } finally {
//       setUpdatingSampleId(null)
//     }
//   }

//   return (
//     <div className="space-y-3">
//       <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//         <PageBreadcrumb
//           title="Analyze"
//           //  desc="Test milk samples with connected Milk Analyzer"
//         />

//         {/* Analyzer Connection Status Indicator */}
//         <div className="flex items-center gap-2">
//           {connectedAnalyzers.length > 0 ? (
//             <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
//               <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
//               {connectedAnalyzers.length}{' '}
//               {connectedAnalyzers.length === 1 ? 'Analyzer Connected' : 'Analyzers Connected'}
//             </span>
//           ) : (
//             <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
//               <Activity className="w-3.5 h-3.5 text-amber-600" />
//               No Analyzer Connected
//             </span>
//           )}
//         </div>
//       </div>

//       {/* Filter Parameters Form */}
//       <div className="mt-2 p-3 sm:p-4 bg-white rounded-2xl border border-slate-100 shadow-xs">
//         <CustomForm
//           onSubmit={(e) => {
//             e.preventDefault()
//             fetchMilkSamples()
//           }}
//           className="w-full"
//         >
//           <div className="grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-2.5 items-end">
//             {/* Date */}
//             <div className="space-y-1.5">
//               <label className="text-xs font-semibold text-slate-700">Date</label>
//               <CustomForm.CustomDateField
//                 name="date"
//                 value={date}
//                 onChange={(e: any) => setDate(e.target.value)}
//                 readOnly={true}
//               />
//             </div>

//             {/* Shift */}
//             <div className="space-y-1.5">
//               <label className="text-xs font-semibold text-slate-700">Select Shift</label>
//               <CustomForm.CustomSelectField
//                 name="shift"
//                 value={shift}
//                 onChange={(e: any) => setShift(e.target.value)}
//                 options={shifts}
//                 tabIndex={1}
//                 readOnly={true}
//               />
//             </div>

//             {/* Chilling Center */}
//             <div className="space-y-1.5">
//               <label className="text-xs font-semibold text-slate-700">Chilling Center</label>
//               <CustomForm.CustomTextField
//                 name="chilling"
//                 value={`${user?.plant || ''}, ${user?.plantName || ''}`}
//                 readOnly={true}
//                 tabIndex={-1}
//               />
//             </div>

//             {/* Find Button */}
//             <div className="flex justify-end">
//               <Button1
//                 variant="primary"
//                 icon={<Search className="w-3.5 h-3.5 text-white" />}
//                 label={loading ? 'Searching...' : 'Find'}
//                 onClick={fetchMilkSamples}
//                 disabled={loading}
//               />
//             </div>
//           </div>
//         </CustomForm>
//       </div>

//       {/* Samples Table */}
//       <div className="mt-2 p-3 sm:p-4 bg-white rounded-2xl border border-slate-100 shadow-xs">
//         <div className="overflow-x-auto">
//           <table className="w-full text-left border-collapse">
//             <thead>
//               <tr className="border-b border-slate-100 bg-slate-500/10 text-[10px] font-bold text-slate-800 uppercase tracking-wider">
//                 <th className="py-2 px-2 whitespace-nowrap">Sample No</th>
//                 <th className="py-2 px-2 whitespace-nowrap min-w-30">Analyzer Port</th>
//                 <th className="py-2 px-2 whitespace-nowrap">Net Weight</th>
//                 <th className="py-2 px-2 whitespace-nowrap">FAT (%)</th>
//                 <th className="py-2 px-2 whitespace-nowrap">SNF (%)</th>
//                 <th className="py-2 px-2 whitespace-nowrap text-center">Status</th>
//                 <th className="py-2 px-2 whitespace-nowrap text-center">Action</th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-slate-100 text-xs">
//               {loading && (
//                 <tr>
//                   <td colSpan={7} className="py-4 text-center text-slate-400 font-medium">
//                     <div className="flex items-center justify-center gap-2">
//                       <RefreshCw className="w-4 h-4 animate-spin text-primary" />
//                       <span>Loading milk samples...</span>
//                     </div>
//                   </td>
//                 </tr>
//               )}

//               {!loading && samples.length === 0 && (
//                 <tr>
//                   <td colSpan={7} className="py-4 text-center text-slate-400 font-medium">
//                     No samples found. Click &quot;Find&quot; to load pending milk samples.
//                   </td>
//                 </tr>
//               )}

//               {!loading &&
//                 samples.map((item, index) => {
//                   const isAnalyzed = Number(item.isAnalyse) === 1
//                   const isUpdating = updatingSampleId === item.id
//                   const selectedAnalyzer = selectedPorts[item.id]
//                   const { fat: liveFat, snf: liveSnf } = getLiveReading(selectedAnalyzer)

//                   return (
//                     <tr
//                       key={item.id ?? index}
//                       onClick={() => {
//                         if (!isAnalyzed) {
//                           setActiveSampleId(item.id)
//                         }
//                       }}
//                       className={`hover:bg-slate-50/70 transition cursor-pointer ${
//                         activeSampleId === item.id ? 'bg-primary/5' : ''
//                       }`}
//                     >
//                       <td className="py-1 px-3 font-bold text-primary">{item.sampleCode}</td>

//                       <td className="py-1 px-3">
//                         <select
//                           value={selectedAnalyzer || ''}
//                           disabled={isUpdating || isAnalyzed || connectedAnalyzers.length === 0}
//                           onChange={(e) => handlePortSelect(item, e.target.value)}
//                           onKeyDown={(e) => {
//                             if (e.key === 'Enter') {
//                               e.preventDefault()
//                               handleSubmitSample(item)
//                             }
//                           }}
//                           className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer disabled:bg-slate-100 disabled:cursor-not-allowed"
//                         >
//                           <option value="">
//                             {connectedAnalyzers.length === 0
//                               ? 'No Analyzer Connected'
//                               : 'Select Analyzer to Read...'}
//                           </option>
//                           {connectedAnalyzers.map((port) => (
//                             <option key={port.path} value={port.parserType}>
//                               {analyzerName(port.parserType)} ({port.path})
//                             </option>
//                           ))}
//                         </select>
//                       </td>

//                       <td className="py-1 px-3 font-semibold text-green-800">
//                         {item.netWeight ?? '0.0'}
//                       </td>

//                       <td className="py-1 px-3 font-bold text-slate-800">
//                         {isAnalyzed ? (
//                           <span className="text-slate-800">
//                             {Number(item.fat ?? 0).toFixed(1)}%
//                           </span>
//                         ) : selectedPorts[item.id] && liveFat !== null && liveFat > 0 ? (
//                           <span className="inline-flex items-center gap-1 text-emerald-600 font-extrabold">
//                             {liveFat.toFixed(1)}%
//                             <span className="text-[9px] px-1 py-0.2 bg-emerald-100 text-emerald-700 rounded-xs font-semibold uppercase">
//                               Live
//                             </span>
//                           </span>
//                         ) : (
//                           <span className="text-slate-400">0.0%</span>
//                         )}
//                       </td>

//                       <td className="py-1 px-3 font-bold text-slate-800">
//                         {isAnalyzed ? (
//                           <span className="text-slate-800">
//                             {Number(item.snf ?? 0).toFixed(1)}%
//                           </span>
//                         ) : selectedPorts[item.id] && liveSnf !== null && liveSnf > 0 ? (
//                           <span className="inline-flex items-center gap-1 text-blue-600 font-extrabold">
//                             {liveSnf.toFixed(1)}%
//                             <span className="text-[9px] px-1 py-0.2 bg-blue-100 text-blue-700 rounded-xs font-semibold uppercase">
//                               Live
//                             </span>
//                           </span>
//                         ) : (
//                           <span className="text-slate-400">0.0%</span>
//                         )}
//                       </td>

//                       <td className="py-1 px-3 text-center">
//                         {isUpdating ? (
//                           <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary animate-pulse">
//                             <RefreshCw className="w-3 h-3 animate-spin" />
//                             Saving...
//                           </span>
//                         ) : isAnalyzed ? (
//                           <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
//                             <CheckCircle2 className="w-3 h-3 text-emerald-600" />
//                             Analyzed
//                           </span>
//                         ) : (
//                           <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
//                             <Clock className="w-3 h-3 text-amber-600" />
//                             Pending
//                           </span>
//                         )}
//                       </td>

//                       <td className="py-1 px-3 text-center">
//                         {isAnalyzed ? (
//                           <span className="text-[11px] text-slate-400 font-medium">Done</span>
//                         ) : (
//                           <button
//                             type="button"
//                             disabled={
//                               isUpdating ||
//                               !selectedPorts[item.id] ||
//                               ((liveFat ?? 0) <= 0 && (liveSnf ?? 0) <= 0)
//                             }
//                             onClick={() => handleSubmitSample(item)}
//                             title={
//                               !selectedPorts[item.id]
//                                 ? 'Select port first'
//                                 : (liveFat ?? 0) <= 0
//                                   ? 'Waiting for analyzer reading > 0.0'
//                                   : 'Click or press Enter to save machine reading'
//                             }
//                             className={`px-3 py-1 rounded-xl text-xs font-semibold transition cursor-pointer inline-flex items-center justify-center gap-1.5 ${
//                               selectedPorts[item.id] && ((liveFat ?? 0) > 0 || (liveSnf ?? 0) > 0)
//                                 ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs ring-2 ring-emerald-300'
//                                 : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
//                             }`}
//                           >
//                             <CheckCircle2 className="w-3 h-3" />
//                             <span>Save (Enter)</span>
//                           </button>
//                         )}
//                       </td>
//                     </tr>
//                   )
//                 })}
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default Analyze

// import React, { useState, useEffect, useRef } from 'react'
// import { Search, Activity, CheckCircle2, Clock, RefreshCw } from 'lucide-react'
// import { toast } from 'react-toastify'
// import { useAuth } from '@renderer/context/AuthContext'
// import PageBreadcrumb from '@renderer/components/breadcrumbs/PageBreadcrumb'
// import CustomForm from '@renderer/components/customform/CustomForm'
// import Button1 from '@renderer/components/buttons/Button1'
// import { useSerialSnapshot } from '@renderer/hooks/useSerial'

// import api from '@renderer/services'
// import { MilkSampleDto, MilkSampleUpdateDto } from '@shared/dtos/milk-collection/milk-sample.dto'
// import { analyzerName, isAnalyzer } from '@shared/dtos/connection/serial-com-port.dto'
// import useShift from '@renderer/hooks/useShift'

// export const Analyze: React.FC = () => {
//   const { user } = useAuth()
//   const { shiftOptions, currentShiftId, getShiftLabel } = useShift(user?.plant)

//   // Current Date default
//   const getCurrentLocalDate = (): string => {
//     const today = new Date()
//     const year = today.getFullYear()
//     const month = String(today.getMonth() + 1).padStart(2, '0')
//     const day = String(today.getDate()).padStart(2, '0')
//     return `${year}-${month}-${day}`
//   }

//   const [date, setDate] = useState<string>(getCurrentLocalDate())
//   const [shift, setShift] = useState<string>(currentShiftId)
//   useEffect(() => {
//     if (currentShiftId) {
//       setShift(currentShiftId)
//     }
//   }, [currentShiftId])

//   const [plant, setPlant] = useState<string>(user?.plant)

//   const [samples, setSamples] = useState<MilkSampleDto[]>([])
//   const [loading, setLoading] = useState<boolean>(false)
//   const [updatingSampleId, setUpdatingSampleId] = useState<number | null>(null)
//   const [selectedPorts, setSelectedPorts] = useState<Record<number, string>>({})
//   const [activeSampleId, setActiveSampleId] = useState<number | null>(null)

//   // Ref to track the timestamp when a port was assigned to a sample (prevents reusing old readings)
//   const portSelectedAtRef = useRef<Record<number, number>>({})

//   // Ref to track samples currently submitting (prevents duplicate submissions)
//   const submittingRef = useRef<Set<number>>(new Set())

//   // Live serial snapshot to detect connected Milk Analyzer ports
//   const snap = useSerialSnapshot()
//   const connectedAnalyzers = snap.ports
//     .filter((p) => isAnalyzer(p.parserType) && p.status === 'connected')
//     .sort((a, b) => a.parserType.localeCompare(b.parserType))

//     // console.log("connectedAnalyzers", connectedAnalyzers)

//   // const shifts = [
//   //   { value: '1', label: 'Morning' },
//   //   { value: '2', label: 'Evening' }
//   // ]
//   const shifts = shiftOptions

//   // const plantOptions = [
//   //   { value: '1102', label: 'Raipur' },
//   //   { value: '1103', label: 'Jagatpur' }
//   // ]

//   // 1. Fetch samples when user clicks "Find"
//   const fetchMilkSamples = async () => {
//     try {
//       setLoading(true)
//       const result = await api.sample.getMilkSamples(date, Number(shift), plant)
//       setSamples(Array.isArray(result) ? result : [])
//       toast.success(`Found ${result?.length || 0} milk samples.`)
//     } catch (error) {
//       console.error('Failed to fetch milk samples:', error)
//       toast.error('Failed to fetch milk samples.')
//     } finally {
//       setLoading(false)
//     }
//   }

//   // Hotkey 'f' (or Alt+F) to trigger fetchMilkSamples()
//   useEffect(() => {
//     const handleKeyDownF = (e: KeyboardEvent) => {
//       // Preserve standard browser/system shortcuts (Ctrl+F for in-page search)
//       if (e.ctrlKey || e.metaKey) return

//       const isAltF = e.altKey && e.key.toLowerCase() === 'f'
//       const isPlainF = !e.altKey && e.key.toLowerCase() === 'f'

//       if (isAltF) {
//         e.preventDefault()
//         fetchMilkSamples()
//         return
//       }

//       if (isPlainF) {
//         const target = e.target as HTMLElement | null
//         const tagName = target?.tagName
//         if (tagName === 'INPUT' || tagName === 'TEXTAREA') {
//           return
//         }
//         e.preventDefault()
//         fetchMilkSamples()
//       }
//     }

//     window.addEventListener('keydown', handleKeyDownF)
//     return () => window.removeEventListener('keydown', handleKeyDownF)
//   }, [date, shift, plant])

//   // Set to true while testing without physical hardware, false in production
//   const IS_TEST_MODE = false
//   const DEFAULT_TEST_FAT = 4.2
//   const DEFAULT_TEST_SNF = 8.5

//   // Lookup live FAT/SNF for a specific analyzer ("analyzer-1" ... "analyzer-4")
//   const getLiveReading = (analyzerRole?: string) => {
//     if (!analyzerRole) return { fat: null as number | null, snf: null as number | null, at: null as number | null }
//     const fatObj = snap.readings[`${analyzerRole}.fat`]
//     const snfObj = snap.readings[`${analyzerRole}.snf`]
//     const rawFat = fatObj?.value
//     const rawSnf = snfObj?.value
//     const at = fatObj?.at || snfObj?.at || null

//     return {
//       fat: rawFat !== undefined ? Number(rawFat) : IS_TEST_MODE ? DEFAULT_TEST_FAT : null,
//       snf: rawSnf !== undefined ? Number(rawSnf) : IS_TEST_MODE ? DEFAULT_TEST_SNF : null,
//       at: at ?? (IS_TEST_MODE ? Date.now() : null)
//     }
//   }

//   // 1. On dropdown change: select analyzer & track this sample as active
//   const handlePortSelect = async (sample: MilkSampleDto, chosenAnalyzer: string) => {
//     if (!chosenAnalyzer) {
//       const prevPort = selectedPorts[sample.id]
//       if (prevPort && typeof window !== 'undefined' && window.api?.clearSerialReadings) {
//         await window.api.clearSerialReadings([
//           `${prevPort}.fat`,
//           `${prevPort}.snf`,
//           `${prevPort}.clr`,
//           `${prevPort}.wtr`,
//           `${prevPort}.temp`
//         ])
//       }
//       setSelectedPorts((prev) => {
//         const next = { ...prev }
//         delete next[sample.id]
//         return next
//       })
//       delete portSelectedAtRef.current[sample.id]
//       if (activeSampleId === sample.id) {
//         setActiveSampleId(null)
//       }
//       return
//     }

//     // Clear only this analyzer's readings so old FAT/SNF cannot be reused
//     if (typeof window !== 'undefined' && window.api?.clearSerialReadings) {
//       await window.api.clearSerialReadings([
//         `${chosenAnalyzer}.fat`,
//         `${chosenAnalyzer}.snf`,
//         `${chosenAnalyzer}.clr`,
//         `${chosenAnalyzer}.wtr`,
//         `${chosenAnalyzer}.temp`
//       ])
//     }

//     portSelectedAtRef.current[sample.id] = Date.now()
//     setSelectedPorts((prev) => ({ ...prev, [sample.id]: chosenAnalyzer }))
//     setActiveSampleId(sample.id)
//     // toast.info(
//     //   `${analyzerName(chosenAnalyzer)} selected for Sample #${sample.sampleCode}. Ready for reading.`
//     // )
//   }

//   // 2. Submit only when valid machine data (> 0.0) arrives for that row's analyzer
//   const handleSubmitSample = async (
//     sample: MilkSampleDto,
//     fatValue?: number,
//     snfValue?: number,
//     analyzer?: string
//   ) => {
//     const chosenAnalyzer = analyzer || selectedPorts[sample.id]
//     if (!chosenAnalyzer) {
//       submittingRef.current.delete(sample.id)
//       return
//     }

//     const { fat: liveFat, snf: liveSnf } = getLiveReading(chosenAnalyzer)
//     const fatToSubmit = fatValue !== undefined ? fatValue : liveFat !== null ? liveFat : Number(sample.fat ?? 0)
//     const snfToSubmit = snfValue !== undefined ? snfValue : liveSnf !== null ? liveSnf : Number(sample.snf ?? 0)

//     // console.log("fatToSubmit", fatToSubmit)
//     // console.log("snfToSubmit", snfToSubmit)

//     if (fatToSubmit <= 0 && snfToSubmit <= 0) {
//       submittingRef.current.delete(sample.id)
//       return
//     }

//     try {
//       setUpdatingSampleId(sample.id)
//       const payload: MilkSampleUpdateDto = {
//         sampleDate: date,
//         shift: Number(shift),
//         plant: String(user?.plant || plant),
//         sampleCode: String(sample.sampleCode),
//         fat: fatToSubmit,
//         snf: snfToSubmit
//       }

//       await api.sample.updateMilkSample(payload)

//       // Clear only this analyzer's readings so old FAT/SNF cannot be reused
//       if (typeof window !== 'undefined' && window.api?.clearSerialReadings) {
//         await window.api.clearSerialReadings([
//           `${chosenAnalyzer}.fat`,
//           `${chosenAnalyzer}.snf`,
//           `${chosenAnalyzer}.clr`,
//           `${chosenAnalyzer}.wtr`,
//           `${chosenAnalyzer}.temp`
//         ])
//       }

//       delete portSelectedAtRef.current[sample.id]
//       setSelectedPorts((prev) => {
//         const next = { ...prev }
//         delete next[sample.id]
//         return next
//       })
//       setActiveSampleId(null)

//       toast.success(
//         `Sample #${sample.sampleCode} submitted! (FAT: ${fatToSubmit.toFixed(1)}%, SNF: ${snfToSubmit.toFixed(1)}%)`
//       )
//       await fetchMilkSamples()
//     } catch (error) {
//       console.error('Failed to submit analysis:', error)
//       toast.error('Failed to submit analysis.')
//     } finally {
//       submittingRef.current.delete(sample.id)
//       setUpdatingSampleId(null)
//     }
//   }

//   // Automatically submit when machine data arrives for a selected port
//   useEffect(() => {
//     samples.forEach((sample) => {
//       if (Number(sample.isAnalyse) === 1 || submittingRef.current.has(sample.id)) {
//         return
//       }

//       const chosenAnalyzer = selectedPorts[sample.id]
//       if (!chosenAnalyzer) return

//       const { fat, snf, at } = getLiveReading(chosenAnalyzer)
//       const selectedAt = portSelectedAtRef.current[sample.id] || 0

//       // Only accept readings generated after the port was selected
//       const isFresh = IS_TEST_MODE || (at !== null && at >= selectedAt)
//       const hasValidReading = (fat !== null && fat > 0) && (snf !== null && snf > 0)

//       if (isFresh && hasValidReading) {
//         submittingRef.current.add(sample.id)
//         handleSubmitSample(sample, fat!, snf!, chosenAnalyzer)
//       }
//     })
//   }, [snap.readings, selectedPorts, samples])

//   return (
//     <div className="space-y-3">
//       <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//         <PageBreadcrumb
//           title="Analyze"
//           //  desc="Test milk samples with connected Milk Analyzer"
//         />

//         {/* Analyzer Connection Status Indicator */}
//         <div className="flex items-center gap-2">
//           {connectedAnalyzers.length > 0 ? (
//             <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
//               <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
//               {connectedAnalyzers.length}{' '}
//               {connectedAnalyzers.length === 1 ? 'Analyzer Connected' : 'Analyzers Connected'}
//             </span>
//           ) : (
//             <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
//               <Activity className="w-3.5 h-3.5 text-amber-600" />
//               No Analyzer Connected
//             </span>
//           )}
//         </div>
//       </div>

//       {/* Filter Parameters Form */}
//       <div className="mt-2 p-3 sm:p-4 bg-white rounded-2xl border border-slate-100 shadow-xs">
//         <CustomForm
//           onSubmit={(e) => {
//             e.preventDefault()
//             fetchMilkSamples()
//           }}
//           className="w-full"
//         >
//           <div className="grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-2.5 items-end">

//             <div className="space-y-1.5">
//               <label className="text-xs font-semibold text-slate-700">Date</label>
//               <CustomForm.CustomDateField
//                 name="date"
//                 value={date}
//                 onChange={(e: any) => setDate(e.target.value)}
//                 readOnly={true}
//               />
//             </div>

//             <div className="space-y-1.5">
//               <label className="text-xs font-semibold text-slate-700">Select Shift</label>
//               <CustomForm.CustomSelectField
//                 name="shift"
//                 value={shift}
//                 onChange={(e: any) => setShift(e.target.value)}
//                 options={shifts}
//                 tabIndex={1}
//                 readOnly={true}
//               />
//             </div>

//             <div className="space-y-1.5">
//               <label className="text-xs font-semibold text-slate-700">Chilling Center</label>
//               <CustomForm.CustomTextField
//                 name="chilling"
//                 value={`${user?.plant || ''}, ${user?.plantName || ''}`}
//                 readOnly={true}
//                 tabIndex={-1}
//               />
//             </div>

//             <div className="flex justify-end">
//               <Button1
//                 variant="primary"
//                 icon={<Search className="w-3.5 h-3.5 text-white" />}
//                 // label={loading ? 'Finding...' : 'Find (F)'}
//                 label={loading ? 'Finding...' : <><u>F</u>ind</>}
//                 onClick={fetchMilkSamples}
//                 disabled={loading}
//               />
//             </div>
//           </div>
//         </CustomForm>
//       </div>

//       <div className="mt-2 p-3 sm:p-4 bg-white rounded-2xl border border-slate-100 shadow-xs">
//         <div className="overflow-x-auto">
//           <table className="w-full text-left border-collapse">
//             <thead>
//               <tr className="border-b border-slate-100 bg-slate-500/10 text-[10px] font-bold text-slate-800 uppercase tracking-wider">
//                 <th className="py-2 px-2 whitespace-nowrap">Sample No</th>
//                 <th className="py-2 px-2 whitespace-nowrap min-w-30">Analyzer Port</th>
//                 <th className="py-2 px-2 whitespace-nowrap">Net Weight</th>
//                 <th className="py-2 px-2 whitespace-nowrap">FAT (%)</th>
//                 <th className="py-2 px-2 whitespace-nowrap">SNF (%)</th>
//                 <th className="py-2 px-2 whitespace-nowrap text-center">Status</th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-slate-100 text-xs">
//               {loading && (
//                 <tr>
//                   <td colSpan={6} className="py-4 text-center text-slate-400 font-medium">
//                     <div className="flex items-center justify-center gap-2">
//                       <RefreshCw className="w-4 h-4 animate-spin text-primary" />
//                       <span>Loading milk samples...</span>
//                     </div>
//                   </td>
//                 </tr>
//               )}

//               {!loading && samples.length === 0 && (
//                 <tr>
//                   <td colSpan={6} className="py-4 text-center text-slate-400 font-medium">
//                     No samples found. Click &quot;Find&quot; / Enter "f" to load pending milk samples.
//                   </td>
//                 </tr>
//               )}

//               {!loading &&
//                 samples.map((item, index) => {
//                   const isAnalyzed = Number(item.isAnalyse) === 1
//                   const isUpdating = updatingSampleId === item.id
//                   const selectedAnalyzer = selectedPorts[item.id]
//                   const { fat: liveFat, snf: liveSnf } = getLiveReading(selectedAnalyzer)

//                   // Active rows rule: only the first N rows equal to connected analyzers are active
//                   const isRowActive = index < connectedAnalyzers.length
//                   // const isRowActive = index < 3

//                   // Filter out ports already selected in OTHER rows
//                   const usedPorts = Object.entries(selectedPorts)
//                     .filter(([sId]) => Number(sId) !== item.id)
//                     .map(([_, port]) => port)

//                   const availableAnalyzers = connectedAnalyzers.filter(
//                     (port) => !usedPorts.includes(port.parserType) || port.parserType === selectedAnalyzer
//                   )

//                   return (
//                     <tr
//                       key={item.id ?? index}
//                       onClick={() => {
//                         if (!isAnalyzed && isRowActive) {
//                           setActiveSampleId(item.id)
//                         }
//                       }}
//                       className={`transition ${
//                         !isRowActive
//                           ? ' cursor-not-allowed'
//                           : activeSampleId === item.id
//                             ? 'bg-primary/5 cursor-pointer'
//                             : selectedAnalyzer
//                               ? 'bg-amber-50/20 hover:bg-amber-50/40 cursor-pointer'
//                               : 'hover:bg-slate-50/70 cursor-pointer'
//                       }`}
//                     >
//                       <td className="py-1 px-3 font-bold text-primary">{item.sampleCode}</td>

//                       <td className="py-1 px-3">
//                         <select
//                           value={selectedAnalyzer || ''}
//                           disabled={!isRowActive || isUpdating || isAnalyzed || connectedAnalyzers.length === 0}
//                           onChange={(e) => handlePortSelect(item, e.target.value)}
//                           className={`w-full border rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${
//                             !isRowActive
//                               ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
//                               : selectedAnalyzer
//                                 ? 'bg-amber-50/70 border-amber-300 text-slate-800'
//                                 : 'bg-white border-slate-200 text-slate-800 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer'
//                           }`}
//                         >
//                           <option value="">
//                             {connectedAnalyzers.length === 0
//                               ? 'No Analyzer Connected'
//                               : !isRowActive
//                                 ? 'Slot Inactive'
//                                 : selectedAnalyzer
//                                   ? '(Waiting for machine data...)'
//                                   : 'Select Analyzer...'}
//                           </option>
//                           {availableAnalyzers.map((port) => (
//                             <option key={port.path} value={port.parserType}>
//                               {analyzerName(port.parserType)} ({port.path})
//                             </option>
//                           ))}
//                         </select>
//                       </td>

//                       <td className="py-1 px-3 font-semibold text-green-800">
//                         {item.netWeight ?? '0.0'}
//                       </td>

//                       <td className="py-1 px-3 font-bold text-slate-800">
//                         {isAnalyzed ? (
//                           <span className="text-slate-800">
//                             {Number(item.fat ?? 0).toFixed(1)}%
//                           </span>
//                         ) : selectedAnalyzer && liveFat !== null && liveFat > 0 ? (
//                           <span className="inline-flex items-center gap-1 text-emerald-600 font-extrabold">
//                             {liveFat.toFixed(1)}%
//                             <span className="text-[9px] px-1 py-0.2 bg-emerald-100 text-emerald-700 rounded-xs font-semibold uppercase">
//                               Live
//                             </span>
//                           </span>
//                         ) : selectedAnalyzer ? (
//                           <span className="text-amber-500 font-semibold italic text-md animate-pulse">
//                             ...
//                           </span>
//                         ) : (
//                           <span className="text-slate-400">0.0%</span>
//                         )}
//                       </td>

//                       <td className="py-1 px-3 font-bold text-slate-800">
//                         {isAnalyzed ? (
//                           <span className="text-slate-800">
//                             {Number(item.snf ?? 0).toFixed(1)}%
//                           </span>
//                         ) : selectedAnalyzer && liveSnf !== null && liveSnf > 0 ? (
//                           <span className="inline-flex items-center gap-1 text-blue-600 font-extrabold">
//                             {liveSnf.toFixed(1)}%
//                             <span className="text-[9px] px-1 py-0.2 bg-blue-100 text-blue-700 rounded-xs font-semibold uppercase">
//                               Live
//                             </span>
//                           </span>
//                         ) : selectedAnalyzer ? (
//                           <span className="text-amber-500 font-semibold italic text-xs animate-pulse">
//                             ...
//                           </span>
//                         ) : (
//                           <span className="text-slate-400">0.0%</span>
//                         )}
//                       </td>

//                       <td className="py-1 px-3 text-center">
//                         {isUpdating ? (
//                           <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary animate-pulse">
//                             <RefreshCw className="w-3 h-3 animate-spin" />
//                             Saving...
//                           </span>
//                         ) : isAnalyzed ? (
//                           <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
//                             <CheckCircle2 className="w-3 h-3 text-emerald-600" />
//                             Analyzed
//                           </span>
//                         ) : selectedAnalyzer ? (
//                           <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 animate-pulse">
//                             <Clock className="w-3 h-3 text-amber-700" />
//                             Wait
//                           </span>
//                         ) : isRowActive ? (
//                           <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
//                             <Activity className="w-3 h-3 text-blue-600" />
//                             Ready
//                           </span>
//                         ) : (
//                           <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
//                             <Clock className="w-3 h-3 text-slate-400" />
//                             Inactive
//                           </span>
//                         )}
//                       </td>
//                     </tr>
//                   )
//                 })}
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default Analyze

import React, { useState, useEffect, useRef } from 'react'
import { Search, Activity, CheckCircle2, Clock, RefreshCw } from 'lucide-react'
import { toast } from 'react-toastify'
import { useAuth } from '@renderer/context/AuthContext'
import PageBreadcrumb from '@renderer/components/breadcrumbs/PageBreadcrumb'
import CustomForm from '@renderer/components/customform/CustomForm'
import Button1 from '@renderer/components/buttons/Button1'
import { useSerialSnapshot, refreshSerialSnapshot } from '@renderer/hooks/useSerial'

import api from '@renderer/services'
import { MilkSampleDto, MilkSampleUpdateDto } from '@shared/dtos/milk-collection/milk-sample.dto'
import { analyzerName, isAnalyzer } from '@shared/dtos/connection/serial-com-port.dto'
import useShift from '@renderer/hooks/useShift'

export const Analyze: React.FC = () => {
  const { user } = useAuth()
  const { shiftOptions, currentShiftId, getShiftLabel } = useShift(user?.plant)

  // Current Date default
  const getCurrentLocalDate = (): string => {
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const [date, setDate] = useState<string>(getCurrentLocalDate())
  const [shift, setShift] = useState<string>(currentShiftId)
  useEffect(() => {
    if (currentShiftId) {
      setShift(currentShiftId)
    }
  }, [currentShiftId])

  const [plant, setPlant] = useState<string>(user?.plant)

  const [samples, setSamples] = useState<MilkSampleDto[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [updatingSampleIds, setUpdatingSampleIds] = useState<number[]>([])
  const [submittingBatch, setSubmittingBatch] = useState<boolean>(false)
  const [selectedPorts, setSelectedPorts] = useState<Record<number, string>>({})
  const [activeSampleId, setActiveSampleId] = useState<number | null>(null)

  // Ref to track the timestamp when a port was assigned to a sample (prevents reusing old readings)
  const portSelectedAtRef = useRef<Record<number, number>>({})

  // Ref to track samples currently submitting (prevents duplicate submissions)
  const submittingRef = useRef<Set<number>>(new Set())

  // Live serial snapshot to detect connected Milk Analyzer ports
  const snap = useSerialSnapshot()
  const connectedAnalyzers = snap.ports
    .filter((p) => isAnalyzer(p.parserType) && p.status === 'connected')
    .sort((a, b) => a.parserType.localeCompare(b.parserType))

  // console.log("connectedAnalyzers", connectedAnalyzers)

  // const shifts = [
  //   { value: '1', label: 'Morning' },
  //   { value: '2', label: 'Evening' }
  // ]
  const shifts = shiftOptions

  // const plantOptions = [
  //   { value: '1102', label: 'Raipur' },
  //   { value: '1103', label: 'Jagatpur' }
  // ]

  // Helper to clear one analyzer's serial readings
  const clearAnalyzerReadings = async (analyzerRole: string) => {
    if (typeof window !== 'undefined' && window.api?.clearSerialReadings) {
      await window.api.clearSerialReadings([
        `${analyzerRole}.fat`,
        `${analyzerRole}.snf`,
        `${analyzerRole}.clr`,
        `${analyzerRole}.wtr`,
        `${analyzerRole}.temp`
      ])
    }
  }

  // 1. Fetch samples when user clicks "Find"
  const fetchMilkSamples = async (showToast = true) => {
    try {
      setLoading(true)
      const result = await api.sample.getMilkSamples(date, Number(shift), plant)
      const nextSamples = Array.isArray(result) ? result : []
      setSamples(nextSamples)
      if (showToast) {
        setSelectedPorts({})
        portSelectedAtRef.current = {}
        setActiveSampleId(null)
        // toast.success(`Found ${result?.length || 0} milk samples.`)
      }
    } catch (error) {
      console.error('Failed to fetch milk samples:', error)
      toast.error('Failed to fetch milk samples.')
    } finally {
      setLoading(false)
    }
  }

  // Hotkey 'f' (or Alt+F) to trigger fetchMilkSamples()
  useEffect(() => {
    const handleKeyDownF = (e: KeyboardEvent) => {
      // Preserve standard browser/system shortcuts (Ctrl+F for in-page search)
      if (e.ctrlKey || e.metaKey) return

      const isAltF = e.altKey && e.key.toLowerCase() === 'f'
      const isPlainF = !e.altKey && e.key.toLowerCase() === 'f'

      if (isAltF) {
        e.preventDefault()
        fetchMilkSamples()
        return
      }

      if (isPlainF) {
        const target = e.target as HTMLElement | null
        const tagName = target?.tagName
        if (tagName === 'INPUT' || tagName === 'TEXTAREA') {
          return
        }
        e.preventDefault()
        fetchMilkSamples()
      }
    }

    window.addEventListener('keydown', handleKeyDownF)
    return () => window.removeEventListener('keydown', handleKeyDownF)
  }, [date, shift, plant])

  // Set to true while testing without physical hardware, false in production
  const IS_TEST_MODE = false
  const DEFAULT_TEST_FAT = 4.2
  const DEFAULT_TEST_SNF = 8.5

  // Lookup live FAT/SNF for a specific analyzer ("analyzer-1" ... "analyzer-4")
  const getLiveReading = (analyzerRole?: string, sampleId?: number) => {
    if (!analyzerRole) {
      return { fat: null as number | null, snf: null as number | null, at: null as number | null }
    }
    const fatObj = snap.readings[`${analyzerRole}.fat`]
    const snfObj = snap.readings[`${analyzerRole}.snf`]
    const rawFat = fatObj?.value
    const rawSnf = snfObj?.value
    const fatAt = fatObj?.at ?? null
    const snfAt = snfObj?.at ?? null
    const at = fatAt || snfAt || null

    // Ignore any reading generated before this port was assigned to this sample row
    const selectedAt = sampleId !== undefined ? (portSelectedAtRef.current[sampleId] ?? 0) : 0
    const isFresh =
      IS_TEST_MODE ||
      (fatAt !== null && snfAt !== null && fatAt >= selectedAt && snfAt >= selectedAt)

    if (!isFresh) {
      return { fat: null as number | null, snf: null as number | null, at: null as number | null }
    }

    return {
      fat: rawFat !== undefined ? Number(rawFat) : IS_TEST_MODE ? DEFAULT_TEST_FAT : null,
      snf: rawSnf !== undefined ? Number(rawSnf) : IS_TEST_MODE ? DEFAULT_TEST_SNF : null,
      at: at ?? (IS_TEST_MODE ? Date.now() : null)
    }
  }

  // 1. On dropdown change: select analyzer & track this sample as active (never auto-submit)
  const handlePortSelect = async (sample: MilkSampleDto, chosenAnalyzer: string) => {
    const prevPort = selectedPorts[sample.id]

    if (!chosenAnalyzer) {
      setSelectedPorts((prev) => {
        const next = { ...prev }
        delete next[sample.id]
        return next
      })
      delete portSelectedAtRef.current[sample.id]
      if (activeSampleId === sample.id) {
        setActiveSampleId(null)
      }
      if (prevPort) {
        await clearAnalyzerReadings(prevPort)
        refreshSerialSnapshot()
      }
      return
    }

    // Record selection time BEFORE async clear so stale snap.readings are ignored immediately
    portSelectedAtRef.current[sample.id] = Date.now()
    setSelectedPorts((prev) => ({ ...prev, [sample.id]: chosenAnalyzer }))
    setActiveSampleId(sample.id)

    if (prevPort && prevPort !== chosenAnalyzer) {
      await clearAnalyzerReadings(prevPort)
    }
    // Clear only this analyzer's readings so old FAT/SNF cannot be reused
    await clearAnalyzerReadings(chosenAnalyzer)
    refreshSerialSnapshot()
    // toast.info(
    //   `${analyzerName(chosenAnalyzer)} selected for Sample #${sample.sampleCode}. Ready for reading.`
    // )
  }

  // Active rows that currently have an analyzer port selected
  const getActiveSelectedRows = () => {
    return samples.filter((item, index) => {
      const isAnalyzed = Number(item.isAnalyse) === 1
      const isRowActive = index < connectedAnalyzers.length
      return !isAnalyzed && isRowActive && Boolean(selectedPorts[item.id])
    })
  }

  // 2. Batch submit all active selected rows on Enter ONLY when none of them are in Wait/Hold state
  const handleBatchSubmit = async () => {
    if (submittingBatch || loading) return

    const activeSelectedRows = getActiveSelectedRows()
    if (activeSelectedRows.length === 0) {
      return
    }

    // Block submission if ANY selected port has not yet received fresh machine data (> 0)
    const waitingRows = activeSelectedRows.filter((item) => {
      const chosenAnalyzer = selectedPorts[item.id]
      const { fat, snf } = getLiveReading(chosenAnalyzer, item.id)
      return !(fat !== null && fat > 0 && snf !== null && snf > 0)
    })

    if (waitingRows.length > 0) {
      const waitingCodes = waitingRows.map((r) => `#${r.sampleCode}`).join(', ')
      toast.warn(
        `Waiting for machine data on Sample ${waitingCodes}. Cannot submit while in Wait state.`
      )
      return
    }

    const rowsToSubmit = activeSelectedRows.map((item) => {
      const chosenAnalyzer = selectedPorts[item.id]
      const { fat, snf } = getLiveReading(chosenAnalyzer, item.id)
      return {
        item,
        chosenAnalyzer,
        fat: fat!,
        snf: snf!
      }
    })

    if (rowsToSubmit.some((r) => submittingRef.current.has(r.item.id))) {
      return
    }

    rowsToSubmit.forEach((r) => submittingRef.current.add(r.item.id))
    setSubmittingBatch(true)
    setUpdatingSampleIds(rowsToSubmit.map((r) => r.item.id))

    const submittedIds: number[] = []
    const clearedPorts: string[] = []
    const failedCodes: string[] = []

    try {
      for (const { item, chosenAnalyzer, fat, snf } of rowsToSubmit) {
        try {
          const payload: MilkSampleUpdateDto = {
            sampleDate: date,
            shift: Number(shift),
            plant: String(user?.plant || plant),
            sampleCode: String(item.sampleCode),
            fat,
            snf
          }

          await api.sample.updateMilkSample(payload)
          submittedIds.push(item.id)
          clearedPorts.push(chosenAnalyzer)
          delete portSelectedAtRef.current[item.id]
        } catch (error) {
          console.error(`Failed to submit analysis for Sample #${item.sampleCode}:`, error)
          failedCodes.push(`#${item.sampleCode}`)
        }
      }

      // Clear serial readings for all submitted analyzers so old FAT/SNF cannot be reused
      if (
        clearedPorts.length > 0 &&
        typeof window !== 'undefined' &&
        window.api?.clearSerialReadings
      ) {
        const keysToClear = clearedPorts.flatMap((port) => [
          `${port}.fat`,
          `${port}.snf`,
          `${port}.clr`,
          `${port}.wtr`,
          `${port}.temp`
        ])
        await window.api.clearSerialReadings(keysToClear)
        refreshSerialSnapshot()
      }

      if (submittedIds.length > 0) {
        setSelectedPorts((prev) => {
          const next = { ...prev }
          submittedIds.forEach((id) => {
            delete next[id]
          })
          return next
        })
        setActiveSampleId(null)

        // toast.success(
        //   `${submittedIds.length} sample${submittedIds.length > 1 ? 's' : ''} submitted successfully!`
        // )
        await fetchMilkSamples(false)
      }

      if (failedCodes.length > 0) {
        toast.error(`Failed to submit analysis for Sample ${failedCodes.join(', ')}.`)
      }
    } finally {
      rowsToSubmit.forEach((r) => submittingRef.current.delete(r.item.id))
      setUpdatingSampleIds([])
      setSubmittingBatch(false)
    }
  }

  // Global Enter key listener: submit all selected active rows when all have machine readings
  useEffect(() => {
    const handleKeyDownEnter = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat) return

      const target = e.target as HTMLElement | null
      const tagName = target?.tagName
      if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'BUTTON') {
        return
      }

      const activeSelectedRows = getActiveSelectedRows()
      if (activeSelectedRows.length === 0) return

      e.preventDefault()
      handleBatchSubmit()
    }

    window.addEventListener('keydown', handleKeyDownEnter)
    return () => window.removeEventListener('keydown', handleKeyDownEnter)
  }, [
    samples,
    selectedPorts,
    snap.readings,
    connectedAnalyzers.length,
    submittingBatch,
    loading,
    date,
    shift,
    plant
  ])

  const activeSelectedRows = getActiveSelectedRows()
  const hasWaitingSelectedPort = activeSelectedRows.some((item) => {
    const chosenAnalyzer = selectedPorts[item.id]
    const { fat, snf } = getLiveReading(chosenAnalyzer, item.id)
    return !(fat !== null && fat > 0 && snf !== null && snf > 0)
  })
  const canSubmitBatch =
    !submittingBatch && !loading && activeSelectedRows.length > 0 && !hasWaitingSelectedPort

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <PageBreadcrumb
          title="Quality Testing"
          //  desc="Test milk samples with connected Milk Analyzer"
        />

        {/* Analyzer Connection Status Indicator */}
        <div className="flex items-center gap-2">
          {connectedAnalyzers.length > 0 ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {connectedAnalyzers.length}{' '}
              {connectedAnalyzers.length === 1 ? 'Analyzer Connected' : 'Analyzers Connected'}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
              <Activity className="w-3.5 h-3.5 text-amber-600" />
              No Analyzer Connected
            </span>
          )}
        </div>
      </div>

      {/* Filter Parameters Form */}
      <div className="mt-2 p-3 sm:p-4 bg-white rounded-2xl border border-slate-100 shadow-xs">
        <CustomForm
          onSubmit={(e) => {
            e.preventDefault()
            fetchMilkSamples()
          }}
          className="w-full"
        >
          <div className="grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-2.5 items-end">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Date</label>
              <CustomForm.CustomDateField
                name="date"
                value={date}
                onChange={(e: any) => setDate(e.target.value)}
                readOnly={true}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Select Shift</label>
              <CustomForm.CustomSelectField
                name="shift"
                value={shift}
                onChange={(e: any) => setShift(e.target.value)}
                options={shifts}
                tabIndex={1}
                readOnly={true}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Chilling Center</label>
              <CustomForm.CustomTextField
                name="chilling"
                value={`${user?.plant || ''}, ${user?.plantName || ''}`}
                readOnly={true}
                tabIndex={-1}
              />
            </div>

            <div className="flex justify-end">
              <Button1
                variant="primary"
                icon={<Search className="w-3.5 h-3.5 text-white" />}
                // label={loading ? 'Finding...' : 'Find (F)'}
                label={
                  loading ? (
                    'Finding...'
                  ) : (
                    <>
                      <u>F</u>ind
                    </>
                  )
                }
                onClick={() => fetchMilkSamples()}
                disabled={loading}
              />
            </div>
          </div>
        </CustomForm>
      </div>

      <div className="mt-2 p-3 sm:p-4 bg-white rounded-2xl border border-slate-100 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-500/10 text-[10px] font-bold text-slate-800 uppercase tracking-wider">
                <th className="py-2 px-2 whitespace-nowrap">Sample No</th>
                <th className="py-2 px-2 whitespace-nowrap min-w-30">Analyzer Port</th>
                <th className="py-2 px-2 whitespace-nowrap">Net Weight</th>
                <th className="py-2 px-2 whitespace-nowrap">FAT (%)</th>
                <th className="py-2 px-2 whitespace-nowrap">SNF (%)</th>
                <th className="py-2 px-2 whitespace-nowrap text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading && (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-slate-400 font-medium">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-primary" />
                      <span>Loading milk samples...</span>
                    </div>
                  </td>
                </tr>
              )}

              {!loading && samples.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-slate-400 font-medium">
                    No samples found. Click &quot;Find&quot; / Enter "f" to load pending milk
                    samples.
                  </td>
                </tr>
              )}

              {!loading &&
                samples.map((item, index) => {
                  const isAnalyzed = Number(item.isAnalyse) === 1
                  const isUpdating = updatingSampleIds.includes(item.id)
                  const selectedAnalyzer = selectedPorts[item.id]
                  const { fat: liveFat, snf: liveSnf } = getLiveReading(selectedAnalyzer, item.id)
                  const hasValidReading =
                    liveFat !== null && liveFat > 0 && liveSnf !== null && liveSnf > 0

                  // Active rows rule: only the first N rows equal to connected analyzers are active
                  const isRowActive = index < connectedAnalyzers.length
                  // const isRowActive = index < 3

                  // Filter out ports already selected in OTHER rows
                  const usedPorts = Object.entries(selectedPorts)
                    .filter(([sId]) => Number(sId) !== item.id)
                    .map(([_, port]) => port)

                  const availableAnalyzers = connectedAnalyzers.filter(
                    (port) =>
                      !usedPorts.includes(port.parserType) || port.parserType === selectedAnalyzer
                  )

                  return (
                    <tr
                      key={item.id ?? index}
                      onClick={() => {
                        if (!isAnalyzed && isRowActive) {
                          setActiveSampleId(item.id)
                        }
                      }}
                      className={`transition ${
                        !isRowActive
                          ? ' cursor-not-allowed'
                          : activeSampleId === item.id
                            ? 'bg-primary/5 cursor-pointer'
                            : selectedAnalyzer
                              ? 'bg-amber-50/20 hover:bg-amber-50/40 cursor-pointer'
                              : 'hover:bg-slate-50/70 cursor-pointer'
                      }`}
                    >
                      <td className="py-1 px-3 font-bold text-primary">{item.sampleCode}</td>

                      <td className="py-1 px-3">
                        <select
                          value={selectedAnalyzer || ''}
                          disabled={
                            submittingBatch ||
                            !isRowActive ||
                            isUpdating ||
                            isAnalyzed ||
                            connectedAnalyzers.length === 0
                          }
                          onChange={(e) => handlePortSelect(item, e.target.value)}
                          className={`w-full border rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${
                            !isRowActive
                              ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                              : selectedAnalyzer
                                ? 'bg-amber-50/70 border-amber-300 text-slate-800'
                                : 'bg-white border-slate-200 text-slate-800 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer'
                          }`}
                        >
                          <option value="">
                            {connectedAnalyzers.length === 0
                              ? 'No Analyzer Connected'
                              : !isRowActive
                                ? 'Slot Inactive'
                                : selectedAnalyzer
                                  ? '(Waiting for machine data...)'
                                  : 'Select Analyzer...'}
                          </option>
                          {availableAnalyzers.map((port) => (
                            <option key={port.path} value={port.parserType}>
                              {analyzerName(port.parserType)} ({port.path})
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-1 px-3 font-semibold text-green-800">
                        {item.netWeight ?? '0.0'}
                      </td>

                      <td className="py-1 px-3 font-bold text-slate-800">
                        {isAnalyzed ? (
                          <span className="text-slate-800">
                            {Number(item.fat ?? 0).toFixed(1)}%
                          </span>
                        ) : selectedAnalyzer && liveFat !== null && liveFat > 0 ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-extrabold">
                            {liveFat.toFixed(1)}%
                            <span className="text-[9px] px-1 py-0.2 bg-emerald-100 text-emerald-700 rounded-xs font-semibold uppercase">
                              Live
                            </span>
                          </span>
                        ) : selectedAnalyzer ? (
                          <span className="text-amber-500 font-semibold italic text-md animate-pulse">
                            ...
                          </span>
                        ) : (
                          <span className="text-slate-400">0.0%</span>
                        )}
                      </td>

                      <td className="py-1 px-3 font-bold text-slate-800">
                        {isAnalyzed ? (
                          <span className="text-slate-800">
                            {Number(item.snf ?? 0).toFixed(1)}%
                          </span>
                        ) : selectedAnalyzer && liveSnf !== null && liveSnf > 0 ? (
                          <span className="inline-flex items-center gap-1 text-blue-600 font-extrabold">
                            {liveSnf.toFixed(1)}%
                            <span className="text-[9px] px-1 py-0.2 bg-blue-100 text-blue-700 rounded-xs font-semibold uppercase">
                              Live
                            </span>
                          </span>
                        ) : selectedAnalyzer ? (
                          <span className="text-amber-500 font-semibold italic text-xs animate-pulse">
                            ...
                          </span>
                        ) : (
                          <span className="text-slate-400">0.0%</span>
                        )}
                      </td>

                      <td className="py-1 px-3 text-center">
                        {isUpdating ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary animate-pulse">
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            Saving...
                          </span>
                        ) : isAnalyzed ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Analyzed
                          </span>
                        ) : selectedAnalyzer && hasValidReading ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                            Received
                          </span>
                        ) : selectedAnalyzer ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 animate-pulse">
                            <Clock className="w-3 h-3 text-amber-700" />
                            Waiting...
                          </span>
                        ) : isRowActive ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                            <Activity className="w-3 h-3 text-blue-600" />
                            Ready
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                            <Clock className="w-3 h-3 text-slate-400" />
                            Inactive
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
            </tbody>
          </table>
        </div>

        {/* Batch Submit Footer */}
        {!loading && samples.length > 0 && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <Button1
              variant="primary"
              icon={<CheckCircle2 className="w-3.5 h-3.5 text-white" />}
              label={
                submittingBatch ? 'Submitting...' : `Submit (${activeSelectedRows.length}) (Enter)`
              }
              onClick={handleBatchSubmit}
              disabled={!canSubmitBatch}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default Analyze

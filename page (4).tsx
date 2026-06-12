'use client'
import { useState } from 'react'
import Navbar from '@/components/Navbar'
import { saveReport, STAFF_LIST } from '@/lib/store'
import { Send, CheckSquare, Square, Paperclip, CheckCircle, X, Upload } from 'lucide-react'

const TASK_TEMPLATES = [
  'จัดทำรายงานประจำเดือน',
  'ประชุม/สัมมนาออนไลน์',
  'วิเคราะห์ข้อมูลและสถิติ',
  'ตรวจสอบและแก้ไขเอกสาร',
  'ประสานงานกับหน่วยงานอื่น',
  'จัดทำแผนงาน/โครงการ',
]

export default function ReportPage() {
  const [staffName, setStaffName] = useState('')
  const [department, setDepartment] = useState('ฝ่ายนโยบาย')
  const [location, setLocation] = useState('บ้าน (Work From Home)')
  const [workDone, setWorkDone] = useState('')
  const [outcomes, setOutcomes] = useState('')
  const [hoursWorked, setHoursWorked] = useState(8)
  const [tasks, setTasks] = useState(TASK_TEMPLATES.map(t => ({ label: t, done: false })))
  const [files, setFiles] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const tasksCompleted = tasks.filter(t => t.done).length

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files || [])
    setFiles(prev => [...prev, ...selected.map(f => f.name)])
  }

  function handleSubmit() {
    if (!staffName.trim()) { setError('กรุณาระบุชื่อ-นามสกุล'); return }
    if (!workDone.trim()) { setError('กรุณาระบุงานที่ทำสำเร็จ'); return }
    setError('')
    saveReport({
      staffName, department, date: new Date().toISOString().split('T')[0],
      location, workDone, outcomes,
      tasksCompleted, tasksTotal: tasks.length,
      hoursWorked, files
    })
    setSubmitted(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (submitted) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={32} className="text-green-600" />
        </div>
        <h1 className="text-xl font-semibold mb-2">ส่งรายงานเรียบร้อยแล้ว!</h1>
        <p className="text-gray-500 mb-6">ผู้บังคับบัญชาจะตรวจสอบและอนุมัติภายใน 24 ชั่วโมง</p>
        <button onClick={() => setSubmitted(false)} className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
          ส่งรายงานเพิ่มเติม
        </button>
      </main>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <h1 className="text-lg font-semibold">รายงานการปฏิบัติงานวันนี้</h1>

        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
            <X size={14} /> {error}
          </div>
        )}

        {/* Staff info */}
        <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-3">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">ข้อมูลผู้รายงาน</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">ชื่อ-นามสกุล <span className="text-red-500">*</span></label>
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" value={staffName} onChange={e => setStaffName(e.target.value)}>
                <option value="">-- เลือกชื่อ --</option>
                {STAFF_LIST.filter(s => s.role === 'staff').map(s => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">ฝ่าย/หน่วยงาน</label>
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" value={department} onChange={e => setDepartment(e.target.value)}>
                {['ฝ่ายนโยบาย', 'ฝ่ายวิชาการ', 'ฝ่ายสารสนเทศ', 'ฝ่ายบริหาร'].map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">วันที่</label>
              <input type="date" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" defaultValue={new Date().toISOString().split('T')[0]} readOnly />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">สถานที่ปฏิบัติงาน</label>
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" value={location} onChange={e => setLocation(e.target.value)}>
                {['บ้าน (Work From Home)', 'Co-Working Space', 'จังหวัดอื่น', 'ต่างประเทศ'].map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Tasks */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">งานที่ได้รับมอบหมาย ({tasksCompleted}/{tasks.length})</h2>
          <div className="space-y-2 mb-3">
            {tasks.map((t, i) => (
              <div key={i} className="flex items-center gap-2 cursor-pointer" onClick={() => setTasks(prev => prev.map((tt, ii) => ii === i ? { ...tt, done: !tt.done } : tt))}>
                {t.done ? <CheckSquare size={17} className="text-green-600 flex-shrink-0" /> : <Square size={17} className="text-gray-300 flex-shrink-0" />}
                <span className={`text-sm ${t.done ? 'line-through text-gray-400' : 'text-gray-700'}`}>{t.label}</span>
              </div>
            ))}
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${(tasksCompleted/tasks.length)*100}%` }} />
          </div>
        </div>

        {/* Work detail */}
        <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-3">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">รายละเอียดงานที่ทำ</h2>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">งานที่ทำสำเร็จวันนี้ <span className="text-red-500">*</span></label>
            <textarea
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-200"
              rows={4}
              placeholder="อธิบายงานที่ทำสำเร็จ, ขั้นตอน, และผู้เกี่ยวข้อง..."
              value={workDone}
              onChange={e => setWorkDone(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">ผลลัพธ์ที่วัดได้</label>
            <textarea
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-200"
              rows={2}
              placeholder="เช่น รายงาน 15 หน้า, ประมวลผล 500 รายการ, ประชุม 3 ชั่วโมง..."
              value={outcomes}
              onChange={e => setOutcomes(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">ชั่วโมงการทำงาน: <span className="text-blue-600 font-semibold">{hoursWorked} ชั่วโมง</span></label>
            <input type="range" min={1} max={12} step={0.5} value={hoursWorked}
              onChange={e => setHoursWorked(Number(e.target.value))}
              className="w-full accent-blue-600" />
          </div>
        </div>

        {/* File upload */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">หลักฐานประกอบการปฏิบัติงาน</h2>
          <label className="flex flex-col items-center gap-2 border-2 border-dashed border-gray-200 rounded-lg p-6 cursor-pointer hover:bg-gray-50 transition-colors">
            <Upload size={24} className="text-gray-400" />
            <span className="text-sm font-medium text-gray-600">คลิกเพื่ออัพโหลดไฟล์</span>
            <span className="text-xs text-gray-400">PDF, Word, Excel, รูปภาพ (สูงสุด 10MB)</span>
            <div className="flex gap-2 mt-1">
              {['PDF', 'Word', 'Excel', 'รูปภาพ'].map(t => (
                <span key={t} className={`text-xs px-2 py-0.5 rounded font-medium ${
                  t === 'PDF' ? 'bg-red-50 text-red-700' : t === 'Word' ? 'bg-blue-50 text-blue-700' : t === 'Excel' ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'
                }`}>{t}</span>
              ))}
            </div>
            <input type="file" multiple className="hidden" accept=".pdf,.docx,.doc,.xlsx,.xls,.jpg,.jpeg,.png" onChange={handleFileInput} />
          </label>
          {files.length > 0 && (
            <div className="mt-3 space-y-1">
              {files.map((f, i) => (
                <div key={i} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2 text-sm">
                  <div className="flex items-center gap-2"><Paperclip size={13} className="text-gray-400" />{f}</div>
                  <button onClick={() => setFiles(prev => prev.filter((_, ii) => ii !== i))} className="text-gray-400 hover:text-red-500"><X size={14} /></button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pb-8">
          <button className="px-5 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
            บันทึกฉบับร่าง
          </button>
          <button onClick={handleSubmit} className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 active:scale-95 transition-all">
            <Send size={15} /> ส่งรายงาน
          </button>
        </div>
      </main>
    </div>
  )
}

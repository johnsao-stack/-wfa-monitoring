'use client'
import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import { getTodayReports, updateReportStatus, type Report } from '@/lib/store'
import { CheckCircle, XCircle, ChevronDown, Paperclip, MessageSquare } from 'lucide-react'

const avatarColors = ['bg-blue-100 text-blue-700', 'bg-green-100 text-green-700', 'bg-purple-100 text-purple-700', 'bg-orange-100 text-orange-700', 'bg-teal-100 text-teal-700', 'bg-pink-100 text-pink-700']

function fileColor(name: string) {
  const ext = name.split('.').pop()?.toLowerCase()
  if (ext === 'pdf') return 'bg-red-50 text-red-700'
  if (ext === 'xlsx' || ext === 'xls') return 'bg-green-50 text-green-700'
  if (ext === 'docx' || ext === 'doc') return 'bg-blue-50 text-blue-700'
  return 'bg-orange-50 text-orange-700'
}

export default function ReviewPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'revision'>('all')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [noteFor, setNoteFor] = useState<string | null>(null)

  useEffect(() => { setReports(getTodayReports()) }, [])

  function refresh() { setReports(getTodayReports()) }

  function approve(id: string) {
    updateReportStatus(id, 'approved')
    refresh()
  }
  function sendRevision(id: string) {
    updateReportStatus(id, 'revision', note)
    setNoteFor(null)
    setNote('')
    refresh()
  }

  const filtered = reports.filter(r => filter === 'all' || r.status === filter)
  const counts = { all: reports.length, pending: reports.filter(r => r.status === 'pending').length, approved: reports.filter(r => r.status === 'approved').length, revision: reports.filter(r => r.status === 'revision').length }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-lg font-semibold">ตรวจสอบรายงาน</h1>
          <div className="text-xs text-gray-400">{new Date().toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
        </div>

        <div className="flex gap-2 mb-4 flex-wrap">
          {([['all', 'ทั้งหมด'], ['pending', 'รอตรวจ'], ['approved', 'อนุมัติ'], ['revision', 'ส่งกลับ']] as const).map(([val, label]) => (
            <button key={val} onClick={() => setFilter(val)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${filter === val ? 'bg-blue-100 text-blue-700 border-blue-300' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'}`}>
              {label} ({counts[val]})
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-100 p-10 text-center text-gray-400 text-sm">ไม่มีรายงานในหมวดนี้</div>
        )}

        <div className="space-y-2">
          {filtered.map((r, i) => {
            const open = expanded === r.id
            return (
              <div key={r.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gray-50" onClick={() => setExpanded(open ? null : r.id)}>
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full ${avatarColors[i % avatarColors.length]} flex items-center justify-center text-xs font-semibold flex-shrink-0`}>
                      {r.staffName.slice(0, 2)}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{r.staffName}
                        <span className="ml-2 text-xs text-gray-400">{r.department}</span>
                      </div>
                      <div className="text-xs text-gray-400">
                        ส่ง {new Date(r.submittedAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น. &middot; {r.workDone.slice(0, 45)}...
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.status === 'approved' && <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-800 font-medium flex items-center gap-1"><CheckCircle size={10} />อนุมัติ</span>}
                    {r.status === 'revision' && <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-800 font-medium">ส่งกลับ</span>}
                    {r.status === 'pending' && <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-medium">รอตรวจ</span>}
                    <ChevronDown size={15} className={`text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </div>
                </div>

                {open && (
                  <div className="border-t border-gray-100 px-4 py-4 space-y-3">
                    <div>
                      <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">งานที่ทำสำเร็จ</div>
                      <p className="text-sm text-gray-700 leading-relaxed">{r.workDone}</p>
                    </div>
                    {r.outcomes && (
                      <div>
                        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">ผลลัพธ์ที่วัดได้</div>
                        <p className="text-sm text-gray-700">{r.outcomes}</p>
                      </div>
                    )}
                    <div className="flex gap-3 text-xs text-gray-500">
                      <span>งานสำเร็จ: <span className="font-medium text-gray-700">{r.tasksCompleted}/{r.tasksTotal}</span></span>
                      <span>ชั่วโมง: <span className="font-medium text-gray-700">{r.hoursWorked} ชม.</span></span>
                      <span>สถานที่: <span className="font-medium text-gray-700">{r.location}</span></span>
                    </div>
                    {r.files.length > 0 && (
                      <div>
                        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">หลักฐานแนบ</div>
                        <div className="flex gap-2 flex-wrap">
                          {r.files.map((f, fi) => (
                            <div key={fi} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium ${fileColor(f)}`}>
                              <Paperclip size={11} />{f}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {r.supervisorNote && (
                      <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-xs text-amber-800">
                        <span className="font-semibold">หมายเหตุ:</span> {r.supervisorNote}
                      </div>
                    )}

                    {/* Note input for revision */}
                    {noteFor === r.id && (
                      <div>
                        <textarea className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-amber-200" rows={2} placeholder="ระบุสิ่งที่ต้องแก้ไข..." value={note} onChange={e => setNote(e.target.value)} />
                      </div>
                    )}

                    {r.status === 'pending' && (
                      <div className="flex gap-2 pt-1">
                        <button onClick={() => approve(r.id)} className="flex items-center gap-1.5 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 active:scale-95 transition-all">
                          <CheckCircle size={14} /> อนุมัติ
                        </button>
                        {noteFor === r.id ? (
                          <button onClick={() => sendRevision(r.id)} className="flex items-center gap-1.5 px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 border border-red-200">
                            <XCircle size={14} /> ยืนยันส่งกลับ
                          </button>
                        ) : (
                          <button onClick={() => setNoteFor(r.id)} className="flex items-center gap-1.5 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-sm hover:bg-gray-50">
                            <XCircle size={14} /> ส่งกลับแก้ไข
                          </button>
                        )}
                        <button className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 text-gray-500 rounded-lg text-sm hover:bg-gray-50">
                          <MessageSquare size={13} /> ความเห็น
                        </button>
                      </div>
                    )}
                    {r.status === 'approved' && (
                      <div className="text-xs text-green-600 flex items-center gap-1"><CheckCircle size={13} /> อนุมัติแล้ว</div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}

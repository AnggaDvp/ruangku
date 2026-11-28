import { useEffect, useState } from 'react'
import { CalendarDays, Check, CheckCircle2, Plus, Trash2 } from 'lucide-react'
import PageHeading from '../components/PageHeading'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/Toast'
import { createTask, deleteTask, listTasksByDate, setTaskDone } from '../lib/data/tasks'
import { todayISO } from '../lib/format'

export default function TasksPage() {
  const notify = useToast()
  const [date, setDate] = useState(todayISO())
  const [tasks, setTasks] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    listTasksByDate(date)
      .then(rows => { if (active) setTasks(rows) })
      .catch(err => notify(err.message))
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [date, notify])

  const done = tasks.filter(task => task.done).length

  async function submit(event) {
    event.preventDefault()
    if (!text.trim()) return
    try {
      const created = await createTask({ title: text, dueDate: date })
      setTasks(rows => [...rows, created])
      setText('')
      notify('Kegiatan ditambahkan.')
    } catch (err) {
      notify(err.message)
    }
  }

  async function toggle(task) {
    const nextDone = !task.done
    setTasks(rows => rows.map(row => row.id === task.id ? { ...row, done: nextDone } : row))
    try {
      await setTaskDone(task.id, nextDone)
    } catch (err) {
      setTasks(rows => rows.map(row => row.id === task.id ? { ...row, done: task.done } : row))
      notify(err.message)
    }
  }

  async function remove(id) {
    if (!window.confirm('Hapus kegiatan ini?')) return
    try {
      await deleteTask(id)
      setTasks(rows => rows.filter(row => row.id !== id))
      notify('Kegiatan dihapus.')
    } catch (err) {
      notify(err.message)
    }
  }

  return <>
    <PageHeading
      eyebrow="PRODUKTIVITAS"
      title="To-Do List"
      description="Tulis kegiatanmu, lalu centang saat sudah selesai."
    />
    <div className="surface-card task-manager-card">
      <div className="task-date-row">
        <div>
          <h2>Daftar kegiatan</h2>
          <p>{done} dari {tasks.length} kegiatan selesai</p>
        </div>
        <label className="month-filter">
          <CalendarDays size={15}/>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} aria-label="Pilih tanggal"/>
        </label>
      </div>

      <div className="task-progress">
        <div style={{ width: `${tasks.length ? (done / tasks.length) * 100 : 0}%` }}/>
      </div>

      <form className="add-task-form" onSubmit={submit}>
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Contoh: Belajar, cuci baju, olahraga..."
        />
        <button className="button button-primary" disabled={!text.trim()}><Plus size={17}/> Tambah</button>
      </form>

      {loading
        ? <div className="list-loading">Memuat kegiatan…</div>
        : tasks.length
          ? <div className="managed-task-list">
              {tasks.map(task => <div className={`managed-task ${task.done ? 'completed' : ''}`} key={task.id}>
                <label>
                  <input type="checkbox" checked={task.done} onChange={() => toggle(task)}/>
                  <span className="custom-check"><Check size={12}/></span>
                  <span>{task.title}</span>
                </label>
                <button aria-label="Hapus tugas" onClick={() => remove(task.id)}><Trash2 size={15}/></button>
              </div>)}
            </div>
          : <EmptyState icon={CheckCircle2} title="Belum ada kegiatan" text="Tambahkan kegiatan pertama untuk tanggal ini."/>}
    </div>
  </>
}

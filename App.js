import React, { useState, useEffect } from 'react';

export default function TaskManagerApp() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [tasks, setTasks] = useState([]);
  const [archived, setArchived] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [priority, setPriority] = useState('Media');
  const [category, setCategory] = useState('Personale');
  const [status, setStatus] = useState('Da programmare');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  const validUser = { username: 'nunzio', password: '1234' };

  useEffect(() => {
    let timer;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning, timeLeft]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const login = () => {
    if (username === validUser.username && password === validUser.password) {
      setIsAuthenticated(true);
    } else {
      alert('Credenziali errate');
    }
  };

  const addTask = () => {
    if (!newTask.trim()) return;
    const task = {
      id: Date.now(),
      title: newTask,
      priority,
      category,
      status,
      date,
      steps: [],
      newStep: ''
    };
    setTasks([task, ...tasks]);
    setNewTask('');
  };

  const toggleStatus = (id) => {
    setTasks(
      tasks.map((t) =>
        t.id === id ? { ...t, status: t.status === 'Completata' ? 'Da iniziare' : 'Completata' } : t
      )
    );
  };

  const addStep = (taskId) => {
    setTasks(tasks.map(t => {
      if (t.id === taskId && t.newStep.trim()) {
        return { ...t, steps: [...t.steps, { text: t.newStep, done: false }], newStep: '' };
      }
      return t;
    }));
  };

  const toggleStep = (taskId, index) => {
    setTasks(tasks.map(t => {
      if (t.id === taskId) {
        const updatedSteps = [...t.steps];
        updatedSteps[index].done = !updatedSteps[index].done;
        return { ...t, steps: updatedSteps };
      }
      return t;
    }));
  };

  const updateNewStep = (taskId, value) => {
    setTasks(tasks.map(t => t.id === taskId ? { ...t, newStep: value } : t));
  };

  const archiveTask = (id) => {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      setArchived([task, ...archived]);
      setTasks(tasks.filter((t) => t.id !== id));
    }
  };

  if (!isAuthenticated) {
    return (
      <div className='flex items-center justify-center h-screen'>
        <div className='bg-white shadow rounded p-6 w-80'>
          <h1 className='text-2xl font-bold mb-4 text-center'>🔒 Login</h1>
          <input className='border p-2 w-full mb-2' placeholder='Username' value={username} onChange={(e) => setUsername(e.target.value)} />
          <input type='password' className='border p-2 w-full mb-4' placeholder='Password' value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className='bg-blue-500 text-white w-full py-2 rounded' onClick={login}>Accedi</button>
        </div>
      </div>
    );
  }

  return (
    <div className='p-6 max-w-3xl mx-auto'>
      <h1 className='text-3xl font-bold text-center mb-6'>📋 Task Manager</h1>

      {/* Add Task */}
      <div className='bg-white p-4 shadow rounded mb-6'>
        <input className='border p-2 w-full mb-2' placeholder='Scrivi una nuova attività...' value={newTask} onChange={(e) => setNewTask(e.target.value)} />
        <div className='flex gap-2 mb-2'>
          <select className='border p-2' value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option>Bassa</option>
            <option>Media</option>
            <option>Alta</option>
          </select>
          <select className='border p-2' value={category} onChange={(e) => setCategory(e.target.value)}>
            <option>Lavoro</option>
            <option>Personale</option>
            <option>Università</option>
            <option>Lavoro2</option>
          </select>
          <select className='border p-2' value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>Da programmare</option>
            <option>Da iniziare</option>
            <option>Da completare</option>
            <option>Quasi completata</option>
            <option>Completata</option>
            <option>Da rivedere</option>
          </select>
          <button className='bg-green-500 text-white px-4 rounded' onClick={addTask}>Aggiungi</button>
        </div>
        <input type='date' className='border p-2' value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      {/* Timer Pomodoro */}
      <div className='bg-white p-4 shadow rounded text-center mb-6'>
        <h2 className='text-xl font-semibold'>⏱ Timer Pomodoro</h2>
        <p className='text-2xl font-bold my-3'>{formatTime(timeLeft)}</p>
        <div className='flex justify-center gap-3'>
          <button className='bg-blue-500 text-white px-4 rounded' onClick={() => setIsRunning(!isRunning)}>{isRunning ? 'Pausa' : 'Start'}</button>
          <button className='border px-4 rounded' onClick={() => { setIsRunning(false); setTimeLeft(25*60); }}>Reset</button>
        </div>
      </div>

      {/* Task List */}
      {tasks.map((task) => (
        <div key={task.id} className='bg-white p-4 shadow rounded mb-4'>
          <div className='flex justify-between items-center'>
            <div>
              <h2 className='font-semibold'>{task.title}</h2>
              <p className='text-sm text-gray-500'>{task.priority} • {task.category}</p>
              <p className='text-xs'>Stato: {task.status}</p>
              <p className='text-xs text-gray-400'>Data: {task.date}</p>
            </div>
            <div className='flex gap-2'>
              <input type='checkbox' checked={task.status === 'Completata'} onChange={() => toggleStatus(task.id)} />
              <button className='border px-2 rounded' onClick={() => archiveTask(task.id)}>Archivia</button>
            </div>
          </div>
          <div className='mt-3'>
            <p className='text-sm font-medium mb-2'>Passi da completare:</p>
            {task.steps.map((step, i) => (
              <div key={i} className='flex items-center gap-2'>
                <input type='checkbox' checked={step.done} onChange={() => toggleStep(task.id, i)} />
                <span className={step.done ? 'line-through text-gray-400' : ''}>{step.text}</span>
              </div>
            ))}
            <div className='flex gap-2 mt-2'>
              <input className='border p-2 flex-1' placeholder='Nuovo passo...' value={task.newStep} onChange={(e) => updateNewStep(task.id, e.target.value)} />
              <button className='bg-green-500 text-white px-3 rounded' onClick={() => addStep(task.id)}>+</button>
            </div>
          </div>
        </div>
      ))}

      {/* Archivio */}
      <div className='bg-white p-4 shadow rounded'>
        <h2 className='text-lg font-semibold mb-2'>📦 Archivio attività</h2>
        {archived.length === 0 ? <p className='text-sm text-gray-500'>Nessuna attività archiviata</p> : (
          <ul className='list-disc ml-5 text-sm'>
            {archived.map((t) => (
              <li key={t.id}>{t.title} ({t.category})</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

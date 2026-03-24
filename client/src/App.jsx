import './index.css';
import io from 'socket.io-client';
import { useEffect, useState } from 'react';

const App = () => {
  const [socket, setSocket] = useState();
  const [tasks, setTasks] = useState([]);
  const [taskName, setTaskName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editedName, setEditedName] = useState('');

  useEffect(() => {
    const socket = io('ws://localhost:8000', { transports: ['websocket'] });
    setSocket(socket);
    socket.on('updateData', (data) => { setTasks(data) });
    socket.on('removeTask', (id) => {
      setTasks(tasks => tasks.filter(task => task.id !== id))
    });
    socket.on('addTask', (task) => {
      setTasks(tasks => [...tasks, task])
    });
    socket.on('editTask', (task) => {
      setTasks(tasks => tasks.map(currentTask => {
        if (currentTask.id === task.id) {
          return { ...currentTask, name: task.name }
        } else {
          return currentTask
        }
      }))
    })
    return () => {
      socket.disconnect();
    };
  }, []);

  const removeTask = (id) => {
    setTasks(tasks => tasks.filter(task => task.id !== id))
    if (socket) {
      socket.emit('removeTask', id)
    }
  }
  const addTask = (task) => {
    setTasks(tasks => [...tasks, task])
  }

  const editTask = (id, newName) => {
    setTasks(tasks => tasks.map(task => {
      if (task.id === id) {
        return { ...task, name: newName }
      } else {
        return task
      }
    }));
    if (socket) {
      socket.emit('editTask', { id: id, name: newName })
    }

  };

  const submitForm = (e) => {
    e.preventDefault()
    const task = { id: Date.now(), name: taskName }
    addTask(task)
    if (socket) {
      socket.emit('addTask', task)
    }
    setTaskName('')
  }

  return (
    <div className="App">
      <header>
        <h1>ToDoList.app</h1>
      </header>
      <section className="tasks-section" id="tasks-section">
        <h2>Tasks</h2>
        <ul className="task-section__list" id="tasks-list">
          {tasks.map(task =>
          (<li key={task.id}> {editingId === task.id ? (<input onKeyDown={(e) => {
            if (e.key === 'Enter') {
              editTask(task.id, editedName)
              setEditingId(null)
              setEditedName('')
            }
          }}
            value={editedName} onChange={(e) => setEditedName(e.target.value)} />) : (task.name)}
            <button className="btn btn--orange" onClick={() => {
              setEditingId(task.id)
              setEditedName(task.name)
            }}>Edit</button>
            <button className="btn btn--red" onClick={() => removeTask(task.id)}>Remove</button> </li>))}
        </ul>

        <form id="add-task-form" onSubmit={submitForm}>
          <input className="text-input" autoComplete="off" type="text" placeholder="Type your description" id="task-name" value={taskName} onChange={(e) => setTaskName(e.target.value)} />
          <button className="btn" type="submit">Add</button>
        </form>

      </section>
    </div>
  );
}

export default App;
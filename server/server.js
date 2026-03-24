const express = require("express");
const app = express();
const socket = require("socket.io");

let tasks = [];

const server = app.listen(8000, () => {
    console.log('Server is running on Port:', 8000)
});
const io = socket(server);

io.on('connection', (socket) => {
    console.log('New client! its id' + socket.id);
    socket.emit('updateData', tasks);
    socket.on('addTask', (task) => {
        console.log('ADD:', task)
        tasks.push(task);
        socket.broadcast.emit('addTask', task);
    });

    socket.on('editTask', (task) => {
        console.log('edit:', task)
        tasks = tasks.map(currentTask => {
            if (currentTask.id === task.id) {
                return { ...currentTask, name: task.name }
            } else {
                return currentTask
            }
        });
        socket.broadcast.emit('editTask', task)
    });

    socket.on('removeTask', (id) => {
        console.log('REMOVE:', id)
        tasks = tasks.filter(task => task.id !== id);
        socket.broadcast.emit('removeTask', id);
    });
});
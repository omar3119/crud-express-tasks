const express = require("express");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const { validateTask } = require("./utils/validationTasks");

dotenv.config();

const PORT = process.env.PORT || 3005;
const tasksPath = path.join(__dirname, "tasks.json");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("Hello World!");
});
app.get("/tasks", (req, res) => {
  fs.readFile(tasksPath, "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Error al leer las tareas" });
    }
    const tasks = JSON.parse(data);
    res.json(tasks);
  });
});

app.get("/tasks/:id", (req, res) => {
  const tasksId = req.params.id;
  fs.readFile(tasksPath, "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Error al leer las tareas" });
    }
    const tasks = JSON.parse(data);

    const task = tasks.find((t) => t.id === tasksId);
    if (!task) {
      return res.status(404).json({ error: "Tarea no encontrada" });
    }
    res.json(task);
  });
});

app.get("/tasks/status/:status", (req, res) => {
  const status = req.params.status;
  fs.readFile(tasksPath, "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Error al leer las tareas" });
    }

    const tasks = JSON.parse(data);

    const filterTasksStatus = tasks.filter((task) => task.status === status);

    if (!filterTasksStatus || filterTasksStatus.length === 0) {
      return res.status(404).json({
        error: "No hay tareas con ese estado",
        info: "El estado puede ser 'pendiente', 'en progreso' o 'completada'",
      });
    }
    res.json(filterTasksStatus);
  });
});

app.get("/tasks/priority/:priority", (req, res) => {
  const priority = req.params.priority;
  fs.readFile(tasksPath, "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Error al leer las tareas" });
    }
    let tasks = JSON.parse(data);
    const filterTasksPriority = tasks.filter(
      (task) => task.priority === priority
    );
    if (!filterTasksPriority || filterTasksPriority.length === 0) {
      return res.status(404).json({
        error: "No hay tareas con esa prioridad",
        info: "La prioridad puede ser 'alta', 'media' o 'baja'",
      });
    }

    res.json(filterTasksPriority);
  });
});
//POST
app.post("/tasks", (req, res) => {
  const newTask = {
    id: uuidv4(),
    title: req.body.title,
    description: req.body.description,
    status: req.body.status,
    priority: req.body.priority,
    createdAt: new Date().toISOString(),
  };

  fs.readFile(tasksPath, "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Error al leer las tareas" });
    }
    let tasks = JSON.parse(data);
    const validation = validateTask(newTask);

    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    tasks.push(newTask);
    const orderPriority = {
      alta: 1,
      media: 2,
      baja: 3,
    };
    tasks.sort((a, b) => orderPriority[a.priority] - orderPriority[b.priority]);
    fs.writeFile(tasksPath, JSON.stringify(tasks, null, 2), (err) => {
      if (err) {
        return res.status(500).json({ error: "Error al guardar la tarea" });
      }

      res.json({ message: "Tarea guardada exitosamente", task: newTask });
    });
  });
});

app.put("/tasks/:id", (req, res) => {
  const taskId = req.params.id;
  const updateTask = req.body;
  fs.readFile(tasksPath, "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Error al leer las tareas" });
    }
    let tasks = JSON.parse(data);
    const validation = validateTask(updateTask);

    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }
    const taskExists = tasks.some((task) => task.id === taskId);

    if (!taskExists) {
      return res
        .status(404)
        .json({ error: "No se puede actualizar, la tarea no existe" });
    }
    tasks = tasks.map((task) =>
      task.id === taskId ? { ...task, ...updateTask } : task
    );
    fs.writeFile(tasksPath, JSON.stringify(tasks, null, 2), (err) => {
      if (err) {
        return res.status(500).json({ error: "Error al guardar la tarea" });
      }
      res.json({
        message: "Tarea actualizada exitosamente",
        task: { ...updateTask, id: taskId },
      });
    });
  });
});

app.delete("/tasks/:id", (req, res) => {
  const taskId = req.params.id;
  fs.readFile(tasksPath, "utf-8", (err, data) => {
    if (err) {
      res.status(500).json({ error: "Error al leer las tareas" });
    }
    let tasks = JSON.parse(data);
    const taskExists = tasks.some((task) => task.id === taskId);

    if (!taskExists) {
      return res
        .status(404)
        .json({ error: "No se puede eliminar, la tarea no existe" });
    }
    tasks = tasks.filter((task) => task.id !== taskId);
    fs.writeFile(tasksPath, JSON.stringify(tasks, null, 2), (err) => {
      if (err) {
        return res.status(500).json({ error: "Error al guardar las tareas" });
      }
      res.json({ message: "Tarea eliminada exitosamente" });
    });
  });
});

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});

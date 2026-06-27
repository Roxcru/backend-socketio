const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

// 👇 aquí guardamos usuarios conectados
let usuarios = [];

io.on("connection", (socket) => {
  console.log("🟢 Conectado:", socket.id);

  socket.on("mensaje", (msg) => {
    console.log("mensaje:", msg);

    // 🔥 ENVIAR A TODOS LOS CLIENTES
    io.emit("mensaje", msg);
  });

  // agregar usuario
  socket.on("usuario:conectado", (user) => {
    const usuario = {
      socket: socket.id,
      nombre: user.nombre,
    };

    usuarios.push(usuario);

    // enviar lista actualizada a todos
    io.emit("usuarios:lista", usuarios);

    console.log("👤 Usuarios:", usuarios);
  });

  // desconexión
  socket.on("disconnect", () => {
    usuarios = usuarios.filter(u => u.socket !== socket.id);

    io.emit("usuarios:lista", usuarios);

    console.log("🔴 Desconectado:", socket.id);
  });
});

// server.listen(3000, () => {
//   console.log("Servidor en puerto 3000");
// });

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log("server running on port", PORT);
});
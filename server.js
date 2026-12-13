const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true }, transports: ["websocket", "polling"] });
const PORT = process.env.PORT || 10000;
const publicDir = path.join(__dirname, "public");
app.use(express.static(publicDir));
app.get("/health", (_req,res)=>res.json({ok:true,game:"THE BELOW",version:"0.3.0"}));
app.get("*", (_req,res)=>res.sendFile(path.join(publicDir,"index.html")));

const rooms = new Map();
const roomCode = () => {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code;
  do { code = Array.from({length:4},()=>alphabet[Math.floor(Math.random()*alphabet.length)]).join(""); }
  while (rooms.has(code));
  return code;
};
function roomState(code) {
  if (!rooms.has(code)) rooms.set(code,{players:{}, pickups:{water:true,food:true,med:true}, weather:"CLEAR", day:1, time:8, friendlyFire:false, entities:[], survivors:[]});
  return rooms.get(code);
}
function publicPlayers(room) {
  return Object.entries(room.players).map(([id,p])=>({id,name:p.name,x:p.x||0,y:p.y||0,z:p.z||0,yaw:p.yaw||0,health:p.health??100}));
}
io.on("connection", socket => {
  socket.on("host-room", ({name}={}) => {
    const code=roomCode(), room=roomState(code);
    socket.join(code); socket.data.room=code; socket.data.host=true;
    room.players[socket.id]={name:String(name||"Host").slice(0,18),x:0,y:1.7,z:10,yaw:0,health:100};
    socket.emit("room-joined",{code,host:true,state:room,players:publicPlayers(room)});
    io.to(code).emit("players-update",publicPlayers(room));
  });
  socket.on("join-room", ({code,name}={}) => {
    code=String(code||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,4);
    const room=rooms.get(code);
    if(!room){socket.emit("room-error","ROOM CODE NOT FOUND");return;}
    if(Object.keys(room.players).length>=4){socket.emit("room-error","ROOM IS FULL (4 PLAYERS MAX)");return;}
    socket.join(code);socket.data.room=code;socket.data.host=false;
    room.players[socket.id]={name:String(name||"Player").slice(0,18),x:(Math.random()-.5)*5,y:1.7,z:8+Math.random()*5,yaw:0,health:100};
    socket.emit("room-joined",{code,host:false,state:room,players:publicPlayers(room)});
    io.to(code).emit("players-update",publicPlayers(room));
    socket.to(code).emit("system-message",`${room.players[socket.id].name} joined Site 09.`);
  });
  socket.on("player-state", data=>{
    const code=socket.data.room, room=rooms.get(code); if(!room||!room.players[socket.id])return;
    const p=room.players[socket.id];
    for(const k of ["x","y","z","yaw","health"]) if(Number.isFinite(data?.[k])) p[k]=data[k];
    socket.to(code).emit("player-moved",{id:socket.id,...p});
  });
  socket.on("world-action", data=>{
    const code=socket.data.room, room=rooms.get(code);if(!room)return;
    if(data?.type==="pickup" && ["water","food","med"].includes(data.item)) {
      if(!room.pickups[data.item])return;
      room.pickups[data.item]=false;
    }
    if(data?.type==="weather" && socket.data.host && ["CLEAR","RAIN","FOG","STORM"].includes(data.value))room.weather=data.value;
    if(data?.type==="time" && socket.data.host){room.time=(room.time+6)%24;if(room.time<6)room.day++;}
    if(data?.type==="friendly-fire" && socket.data.host)room.friendlyFire=!!data.value;
    if(data?.type==="entity" && socket.data.host)room.entities.push(data.entity);
    io.to(code).emit("world-update",{action:data,state:{pickups:room.pickups,weather:room.weather,day:room.day,time:room.time,friendlyFire:room.friendlyFire,entities:room.entities}});
  });
  socket.on("rtc-signal",({to,signal}={})=>{if(to&&signal)io.to(to).emit("rtc-signal",{from:socket.id,signal});});
  socket.on("voice-presence",({enabled}={})=>{const code=socket.data.room;if(code)socket.to(code).emit("voice-presence",{id:socket.id,enabled:!!enabled});});
  socket.on("leave-room",()=>leave(socket));
  socket.on("disconnect",()=>leave(socket));
});
function leave(socket){
  const code=socket.data.room;if(!code)return;
  const room=rooms.get(code);if(room){delete room.players[socket.id];socket.to(code).emit("player-left",socket.id);io.to(code).emit("players-update",publicPlayers(room));if(!Object.keys(room.players).length)rooms.delete(code);}
  socket.data.room=null;
}
server.listen(PORT,"0.0.0.0",()=>console.log(`THE BELOW multiplayer server live on ${PORT}`));

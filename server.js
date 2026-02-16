const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));


app.use(express.json());

// SQLite DB
const db = new sqlite3.Database("./database.db");

// Create tables
db.run(`
CREATE TABLE IF NOT EXISTS students (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 name TEXT,
 role TEXT,
 desc TEXT,
 photo TEXT
)
`);

db.run(`
CREATE TABLE IF NOT EXISTS memes (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 caption TEXT,
 author TEXT,
 image TEXT
)
`);

db.run(`
CREATE TABLE IF NOT EXISTS confessions (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 text TEXT,
 created DATETIME DEFAULT CURRENT_TIMESTAMP
)
`);

// ================= STUDENTS =================

app.get("/students", (req,res)=>{
 db.all("SELECT * FROM students",(err,rows)=>{
   res.json(rows);
 });
});

app.post("/students",(req,res)=>{
 const {name,role,desc,photo}=req.body;
 db.run(
   "INSERT INTO students(name,role,desc,photo) VALUES(?,?,?,?)",
   [name,role,desc,photo],
   ()=>res.json({success:true})
 );
});

// ================= MEMES =================

app.get("/memes",(req,res)=>{
 db.all("SELECT * FROM memes ORDER BY id DESC",(e,r)=>res.json(r));
});

app.post("/memes",(req,res)=>{
 const {caption,author,image}=req.body;
 db.run(
   "INSERT INTO memes(caption,author,image) VALUES(?,?,?)",
   [caption,author,image],
   ()=>res.json({success:true})
 );
});

// ================= CONFESSIONS =================

app.get("/confessions",(req,res)=>{
 db.all("SELECT * FROM confessions ORDER BY id DESC",(e,r)=>res.json(r));
});

app.post("/confessions",(req,res)=>{
 db.run(
   "INSERT INTO confessions(text) VALUES(?)",
   [req.body.text],
   ()=>res.json({success:true})
 );
});

app.listen(3000,()=>{
 console.log("Server running on port 3000");
});

app.get("/", (req,res)=>{
  res.sendFile(path.join(__dirname,"index.html"));
});

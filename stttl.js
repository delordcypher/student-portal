const express = require("express");
const path = require("path");
const db= require("./database");

const app = express();
app.set("view engine", "ejs");
app.use(express.urlencoded({extended:true}));
app.use(express.static("public"));
app.get("/", function(req, res){


 
res.render("login")});

app.get("/dashboard", function(req, res){


 
res.render("login")});


app.post("/login", function(req, res){

    var email=req.body.email;
    var password=req.body.password;
   const sql = `
            INSERT INTO students
            (email, password)

            VALUES (?, ?)
        `;

        db.execute(sql, [
            email,
            password

        ]);

 
});

app.listen(3000, ()=> {
    console.log("----------------------------");
    console.log("Student Portal Started");
    console.log("http://localhost:3000");
    console.log("--------------------------");
});
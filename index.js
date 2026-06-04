const { faker } = require('@faker-js/faker');
const mysql=require('mysql2');
const express=require("express");
const app=express();
const path=require("path");
const methodOverride=require("method-override");
const { v4: uuidv4 } = require("uuid");

app.use(methodOverride("_method"));
app.use(express.urlencoded({extended:true}));
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"/views"));

//DIFFRENT WAY TO RUBN THE MYSQL
//1ST WORKNBENCH IN MYSQL MY CHANGES IN SERVER
//USING 2ND MYSQL PACKAGE NODE.JS
const connection=mysql.createConnection({
    host:'localhost',
    user:'root',
    database:'delta_app',
    password:'Ayush@5002'
});

let getRandomUser=() =>{
  return [
    faker.string.uuid(),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
  ];
};


//CReating a routes
//homepage
//1st route
app.get("/",(req,res)=>{
    let q= `SELECT count(*) FROM user`;
    try{
    connection.query(q,(err,result)=>{
        if(err) throw err;
        let count=result[0]["count(*)"];
        res.render("home.ejs",{count});
    });
}catch(err){
    console.log(err);
    res.send("some error in DB");
}
});


//show route//////////////////
app.get("/user",(req,res)=>{
    let q=`SELECT * FROM user`;
    try{
    connection.query(q,(err,users)=>{
        if(err) throw err;
        // console.log(result);
        //res.send(result);
        res.render("showuser.ejs",{users});
    });
}catch(err){
    console.log(err);
    res.send("some error in DB");
}
});

//EDIT ROUTE---
app.get("/user/:id/edit", (req, res) => {
    let { id } = req.params;
    let q = `SELECT * FROM user WHERE id='${id}'`;
    try{
    connection.query(q,(err,result)=>{
        if(err) throw err;
        let user=result[0];
        // console.log(result);
        //res.send(result);
        res.render("edit.ejs",{user});
    });
}catch(err){
    console.log(err);
    res.send("some error in DB");
}
});


//update route (actual database)
app.patch("/user/:id", (req, res) => {
    let { id } = req.params;
    let { password: formPass, username: newUsername } = req.body;

    let q = `SELECT * FROM user WHERE id='${id}'`;

    try {
        connection.query(q, (err, result) => {
            if (err) throw err;

            let user = result[0];

            if (formPass != user.password) {
                res.send("WRONG password");
            } else {
                let q2 = `UPDATE user SET username='${newUsername}' WHERE id='${id}'`;

                connection.query(q2, (err, result) => {
                    if (err) throw err;

                    res.redirect("/user");
                });
            }
        });
    } catch (err) {
        console.log(err);
        res.send("some error in DB");
    }
});


app.listen("8080",()=>{
    console.log("server is listening to port 8080");
});



app.get("/user/new", (req, res) => {
  res.render("new.ejs");
});

app.post("/user/new", (req, res) => {
  let { username, email, password } = req.body;
  let id = uuidv4();
  //Query to Insert New User
  let q = `INSERT INTO user (id, username, email, password) VALUES ('${id}','${username}','${email}','${password}') `;

  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      console.log("added new user");
      res.redirect("/user");
    });
  } catch (err) {
    res.send("some error occurred");
  }
});

app.get("/user/:id/delete", (req, res) => {
  let { id } = req.params;
  let q = `SELECT * FROM user WHERE id='${id}'`;

  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0];
      res.render("delete.ejs", { user });
    });
  } catch (err) {
    res.send("some error with DB");
  }
});

app.delete("/user/:id", (req, res) => {
  let { id } = req.params;
  let { password } = req.body;
  let q = `SELECT * FROM user WHERE id='${id}'`;

  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0];

      if (user.password != password) {
        res.send("WRONG Password entered!");
      } else {
        let q2 = `DELETE FROM user WHERE id='${id}'`; //Query to Delete
        connection.query(q2, (err, result) => {
          if (err) throw err;
          else {
            console.log(result);
            console.log("deleted!");
            res.redirect("/user");
          }
        });
      }
    });
  } catch (err) {
    res.send("some error with DB");
  }
});




// //INSERTING NEW DATA

// let q="INSERT INTO user(id,username,email,password)VALUES ?";
// let data=[]
// for(let i=0;i<=100;i++){
//     data.push(getRandomUser());//100 fake users
// }



// try {
//     connection.query(q, [data], (err, result) => {
//         if (err) {
//             throw err;
//         }
//         console.log(result);
//         // console.log(result.length);
//         // console.log(result[0]);
//     });
// } catch (err) {
//     console.log(err);
// }

// connection.end();


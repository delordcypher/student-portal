
const express = require("express");
const path = require("path");
const db = require("./database");
const bcrypt = require("bcrypt");
const session = require("express-session");

const app = express();

// SETTINGS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// SESSION CONFIGURATION
app.use(session({
    secret: process.env.SESSION_SECRET || "student-portal-secret-change-this",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        maxAge: 1000 * 60 * 60
    }
}));

// CHECK LOGIN
function checkLogin(req, res, next) {

    if (!req.session.student) {
        return res.redirect("/login");
    }

    next();
}

// HOME
app.get("/", function(req, res) {
    res.redirect("/login");
});

// LOGIN PAGE
app.get("/login", function(req, res) {

    if (req.session.student) {
        return res.redirect("/dashboard");
    }

    res.render("login");
});

// REGISTER PAGE
app.get("/register", function(req, res) {
    res.render("register");
});

// LOGIN PROCESS
app.post("/login", function(req, res) {

    const email = req.body.email;
    const password = req.body.password;

    if (!email || !password) {
        return res.render("login", {
            message: "Please enter your email and password"
        });
    }

    const sql = `
        SELECT * FROM students
        WHERE email = ?
    `;

    db.execute(sql, [email], async function(error, students) {

        if (error) {
            console.log("Login database error:", error);
            return res.status(500).send("Login failed. Try again.");
        }

        console.log("Students found:", students.length);

        if (students.length === 0) {

            return res.render("login", {
                message: "Invalid email or password"
            });

        }

        const student = students[0];

        try {

            const validPassword = await bcrypt.compare(
                password,
                student.password
            );

            if (!validPassword) {

                console.log("Incorrect password");

                return res.render("login", {
                    message: "Invalid email or password"
                });

            }

            // CREATE NEW SESSION
            req.session.regenerate(function(error) {

                if (error) {
                    console.log("Session error:", error);
                    return res.status(500).send("Unable to create session");
                }

                // SAVE STUDENT INFORMATION
                req.session.student = {
                    id: student.id,
                    fullname: student.fullname,
                    email: student.email,
                    phone: student.phone,
                    course: student.course,
                    created_at: student.created_at
                };

                console.log("Login successful!");
                console.log("Student:", student.fullname);

                // SAVE SESSION BEFORE REDIRECTING
                req.session.save(function(error) {

                    if (error) {
                        console.log("Session save error:", error);
                        return res.status(500).send("Session could not be saved");
                    }

                    res.redirect("/dashboard");

                });

            });

        } catch (error) {

            console.log("Password verification error:", error);

            return res.status(500).send("Unable to verify password");

        }

    });

});

// DASHBOARD
app.get("/dashboard", checkLogin, function(req, res) {

    res.render("dashboard", {
        student: req.session.student
    });

});

// EXAM PAGE
app.get("/exam", checkLogin, function(req, res) {

    res.render("exam", {
        student: req.session.student
    });

});

// REGISTRATION PROCESS
app.post("/register", async function(req, res) {

    const fullname = req.body.fullname;
    const email = req.body.email;
    const phone = req.body.phone;
    const course = req.body.course;
    const password = req.body.password;

    if (!fullname || !email || !phone || !course || !password) {
        return res.render("register", {
            message: "Please complete all fields"
        });
    }

    try {

        // HASH PASSWORD
        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = `
            INSERT INTO students
            (fullname, email, phone, course, password)
            VALUES (?, ?, ?, ?, ?)
        `;

        db.execute(sql, [
            fullname,
            email,
            phone,
            course,
            hashedPassword

        ], function(error, result) {

            if (error) {

                console.log("Registration error:", error);

                if (error.code === "ER_DUP_ENTRY") {
                    return res.render("register", {
                        message: "This email is already registered"
                    });
                }

                return res.status(500).send("Registration failed");

            }

            console.log("Student registered successfully!");

            res.redirect("/login");

        });

    } catch (error) {

        console.log(error);

        res.status(500).send("Registration failed");

    }

});

// LOGOUT
app.get("/logout", function(req, res) {

    req.session.destroy(function(error) {

        if (error) {
            console.log("Logout error:", error);
            return res.status(500).send("Logout failed");
        }

        res.clearCookie("connect.sid");

        res.redirect("/login");

    });

});

// START SERVER
app.listen(3000, function() {

    console.log("--------------------------------");
    console.log("STUDENT PORTAL STARTED");
    console.log("http://localhost:3000");
    console.log("--------------------------------");

});

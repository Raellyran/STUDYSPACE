import {
    auth,
    db,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    doc,
    setDoc,
    getDoc
} from "./firebase.js";

const ADMIN_UID = "VhDtEMbUwVgcqjgjFLn6y8XLuuV2";

const authContainer = document.getElementById("authContainer");
const websiteContainer = document.getElementById("websiteContainer");

const studentDashboard = document.getElementById("studentDashboard");
const teacherDashboard = document.getElementById("teacherDashboard");
const adminPanel = document.getElementById("adminPanel");

const authMessage = document.getElementById("authMessage");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

function showMessage(message) {
    authMessage.textContent = message;
}

function getErrorMessage(error) {
    const code = error.code;

    if (code === "auth/email-already-in-use") {
        return "This email is already in use.";
    }

    if (code === "auth/invalid-email") {
        return "Please enter a valid email address.";
    }

    if (code === "auth/weak-password") {
        return "Password must be at least 6 characters.";
    }

    if (
        code === "auth/invalid-credential" ||
        code === "auth/wrong-password" ||
        code === "auth/user-not-found"
    ) {
        return "Incorrect email or password.";
    }

    return "Something went wrong. Please try again.";
}

// SHOW THE CORRECT DASHBOARD
async function showDashboard(user) {
    try {
        const userDocument = await getDoc(doc(db, "users", user.uid));

        if (!userDocument.exists()) {
            showMessage("Account information was not found.");
            await signOut(auth);
            return;
        }

        const userData = userDocument.data();
        const isAdmin = user.uid === ADMIN_UID;

        authContainer.style.display = "none";
        websiteContainer.style.display = "block";

        if (isAdmin || userData.role === "teacher") {
            studentDashboard.style.display = "none";
            teacherDashboard.style.display = "block";

            document.getElementById("teacherWelcome").textContent =
                "Welcome, " + userData.name + "!";

            if (adminPanel) {
                adminPanel.style.display = isAdmin ? "block" : "none";
            }

        } else if (userData.role === "student") {
            teacherDashboard.style.display = "none";
            studentDashboard.style.display = "block";

            if (adminPanel) {
                adminPanel.style.display = "none";
            }

            const welcome = document.querySelector(
                "#studentDashboard .welcome-banner h2"
            );

            if (welcome) {
                welcome.textContent = "Welcome, " + userData.name + "!";
            }

        } else {
            showMessage("This account does not have a valid role.");
            await signOut(auth);
        }

    } catch (error) {
        console.log("Dashboard loading error:", error);
        showMessage("Unable to load your account. Please try again.");
        await signOut(auth);
    }
}

// STUDENT SIGN UP
signupForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;

    if (name === "") {
        showMessage("Please enter your name.");
        return;
    }

    try {
        showMessage("Creating your account...");

        const result = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        await setDoc(doc(db, "users", result.user.uid), {
            name: name,
            email: email,
            role: "student",
            createdAt: new Date()
        });

        showMessage("Account created successfully.");

        await showDashboard(result.user);
} catch (error) {
        console.log("Sign up error:", error);
        showMessage(getErrorMessage(error));
    }
});

// LOGIN FOR STUDENTS, TEACHERS AND ADMIN
loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    try {
        showMessage("Logging in...");

        const result = await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        await showDashboard(result.user);

    } catch (error) {
        console.log("Login error:", error);
        showMessage(getErrorMessage(error));
    }
});

// CHECK LOGIN STATUS
onAuthStateChanged(auth, async function(user) {
    if (user) {
        await showDashboard(user);
    } else {
        authContainer.style.display = "flex";
        websiteContainer.style.display = "none";

        studentDashboard.style.display = "none";
        teacherDashboard.style.display = "none";

        if (adminPanel) {
            adminPanel.style.display = "none";
        }
    }
});

// LOGOUT
window.logoutUser = async function() {
    try {
        await signOut(auth);
    } catch (error) {
        console.log("Logout error:", error);
        alert("Unable to log out. Please try again.");
    }
};
import {
    auth,
    db,
    onAuthStateChanged,
    doc,
    getDoc,
    setDoc
} from "./firebase.js";

// Current User
let currentUser = null;
let dataLoaded = false;

// Default Data
let tasks = [];
let notes = [];
let schedules = [];

let profile = {
    name: "Student Name",
    studentID: "Your ID",
    university: "Your University",
    major: "Your Major",
    picture: ""
};


// Firebase Data Reference
function getDataReference() {
    return doc(db, "users", currentUser.uid, "data", "studyspace");
}


// Save Data to Firebase
async function saveData() {
    if (!currentUser || !dataLoaded) {
        return;
    }

    try {
        await setDoc(getDataReference(), {
            tasks: tasks,
            notes: notes,
            schedules: schedules,
            profile: profile
        });

    } catch (error) {
        console.log("Save error:", error);
        alert("Unable to save data. Please try again.");
    }
}


// Load Data from Firebase
async function loadData() {
    try {
        let document = await getDoc(getDataReference());

        if (document.exists()) {
            let data = document.data();

            tasks = data.tasks || [];
            notes = data.notes || [];
            schedules = data.schedules || [];

            if (data.profile) {
                profile = data.profile;
            }

        } else {
            tasks = [];
            notes = [];
            schedules = [];
        }

        dataLoaded = true;

        displayTasks();
        displayNotes();
        displaySchedules();
        displayProfile();

    } catch (error) {
        console.log("Load error:", error);
        alert("Unable to load your data. Please try again.");
    }
}


// Authentication State
onAuthStateChanged(auth, async function(user) {
    if (user) {
        currentUser = user;
        dataLoaded = false;
        await loadData();

    } else {
        currentUser = null;
        dataLoaded = false;

        tasks = [];
        notes = [];
        schedules = [];

        profile = {
            name: "Student Name",
            studentID: "Your ID",
            university: "Your University",
            major: "Your Major",
            picture: ""
        };
    }
});


// ==============================
// TASK MANAGER
// ==============================

function addTask() {
    let input = document.getElementById("taskInput");
    let task = input.value.trim();

    if (task === "") {
        alert("Please enter a task!");
        return;
    }

    tasks.push({
        name: task,
        completed: false
    });

    saveData();
    displayTasks();
    input.value = "";
}

function displayTasks() {
    let taskList = document.getElementById("taskList");

    if (!taskList) return;

    taskList.innerHTML = "";

    tasks.forEach(function(task, index) {
        let li = document.createElement("li");

        let checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        let span = document.createElement("span");
        span.textContent = task.name;

        if (task.completed) {
            span.style.textDecoration = "line-through";
        }

        checkbox.onchange = function() {
            tasks[index].completed = checkbox.checked;
            saveData();
            displayTasks();
        };

        let button = document.createElement("button");
        button.textContent = "Delete";

        button.onclick = function() {
            tasks.splice(index, 1);
            saveData();
            displayTasks();
        };

        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(button);

        taskList.appendChild(li);
    });

    updateStats();
}

function updateStats() {
    let total = tasks.length;

    let completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    let remaining = total - completed;

    document.getElementById("totalTasks").textContent =
        total + " Tasks";
document.getElementById("completedTasks").textContent =
        completed + " Tasks";

    document.getElementById("remainingTasks").textContent =
        remaining + " Tasks";
}


// ==============================
// STUDY TIMER
// ==============================

let timeLeft = 25 * 60;
let timerInterval = null;

function updateTimerDisplay() {
    let minutes = Math.floor(timeLeft / 60);
    let seconds = timeLeft % 60;

    document.getElementById("timer").textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

function startTimer() {
    if (timerInterval !== null) {
        return;
    }

    timerInterval = setInterval(function() {
        if (timeLeft > 0) {
            timeLeft--;
            updateTimerDisplay();
        } else {
            clearInterval(timerInterval);
            timerInterval = null;
            alert("Study session completed!");
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function resetTimer() {
    pauseTimer();
    timeLeft = 25 * 60;
    updateTimerDisplay();
}

updateTimerDisplay();


// ==============================
// MY NOTES
// ==============================

function addNote() {
    let input = document.getElementById("noteInput");
    let note = input.value.trim();

    if (note === "") {
        alert("Please write a note!");
        return;
    }

    notes.push(note);

    saveData();
    displayNotes();

    input.value = "";
}

function displayNotes() {
    let notesList = document.getElementById("notesList");

    if (!notesList) return;

    notesList.innerHTML = "";

    notes.forEach(function(note, index) {
        let div = document.createElement("div");

        let p = document.createElement("p");
        p.textContent = note;

        let button = document.createElement("button");
        button.textContent = "Delete";

        button.onclick = function() {
            notes.splice(index, 1);
            saveData();
            displayNotes();
        };

        div.appendChild(p);
        div.appendChild(button);

        notesList.appendChild(div);
    });
}


// ==============================
// CALENDAR
// ==============================

function addSchedule() {
    let dateInput = document.getElementById("scheduleDate");
    let scheduleInput = document.getElementById("scheduleInput");

    let date = dateInput.value;
    let schedule = scheduleInput.value.trim();

    if (date === "" || schedule === "") {
        alert("Please enter a date and schedule!");
        return;
    }

    schedules.push({
        date: date,
        name: schedule
    });

    saveData();
    displaySchedules();

    scheduleInput.value = "";
}

function displaySchedules() {
    let scheduleList = document.getElementById("scheduleList");

    if (!scheduleList) return;

    scheduleList.innerHTML = "";

    schedules.forEach(function(item, index) {
        let div = document.createElement("div");

        let p = document.createElement("p");
        p.textContent = item.date + " - " + item.name;

        let button = document.createElement("button");
        button.textContent = "Delete";

        button.onclick = function() {
            schedules.splice(index, 1);
            saveData();
            displaySchedules();
        };

        div.appendChild(p);
        div.appendChild(button);

        scheduleList.appendChild(div);
    });
}


// ==============================
// BREAK TIMER
// ==============================

let breakTimeLeft = 5 * 60;
let breakInterval = null;

function updateBreakDisplay() {
    let minutes = Math.floor(breakTimeLeft / 60);
    let seconds = breakTimeLeft % 60;

    document.getElementById("breakTimer").textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

function startBreak() {
    if (breakInterval !== null) {
        return;
    }
breakInterval = setInterval(function() {
        if (breakTimeLeft > 0) {
            breakTimeLeft--;
            updateBreakDisplay();
        } else {
            clearInterval(breakInterval);
            breakInterval = null;
            alert("Break time is over!");
        }
    }, 1000);
}

function pauseBreak() {
    clearInterval(breakInterval);
    breakInterval = null;
}

function resetBreak() {
    pauseBreak();
    breakTimeLeft = 5 * 60;
    updateBreakDisplay();
}

updateBreakDisplay();


// ==============================
// SIDEBAR ACTIVE LINK
// ==============================

let sidebarLinks = document.querySelectorAll(".sidebar a");

sidebarLinks.forEach(function(link) {
    link.addEventListener("click", function() {
        sidebarLinks.forEach(function(item) {
            item.classList.remove("active");
        });

        link.classList.add("active");
    });
});


// ==============================
// EDIT PROFILE
// ==============================

function displayProfile() {
    let profileName = document.querySelector(".profile-info h3");

    if (!profileName) return;

    profileName.textContent = profile.name;

    let profileDetails = document.querySelectorAll(".profile-info p");

    profileDetails[0].textContent = "Student ID: " + profile.studentID;
    profileDetails[1].textContent = "University: " + profile.university;
    profileDetails[2].textContent = "Major: " + profile.major;

    let avatar = document.getElementById("profileAvatar");

    if (profile.picture) {
        avatar.innerHTML = "";

        let img = document.createElement("img");
        img.src = profile.picture;
        img.alt = "Profile Picture";

        avatar.appendChild(img);

    } else {
        avatar.textContent = profile.name.charAt(0).toUpperCase();
    }
}

function editProfile() {
    let name = prompt("Enter your name:", profile.name);

    if (name === null || name.trim() === "") {
        return;
    }

    let studentID = prompt("Enter your Student ID:", profile.studentID);

    if (studentID === null) {
        return;
    }

    let university = prompt("Enter your University:", profile.university);

    if (university === null) {
        return;
    }

    let major = prompt("Enter your Major:", profile.major);

    if (major === null) {
        return;
    }

    profile.name = name.trim();
    profile.studentID = studentID.trim();
    profile.university = university.trim();
    profile.major = major.trim();

    saveData();
    displayProfile();
}


// ==============================
// CHANGE PROFILE PICTURE
// ==============================

function changeProfilePicture() {
    let input = document.getElementById("profileImageInput");
    let file = input.files[0];

    if (!file) {
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please select an image file!");
        input.value = "";
        return;
    }

    let reader = new FileReader();

    reader.onload = function() {
        profile.picture = reader.result;

        saveData();
        displayProfile();
    };

    reader.readAsDataURL(file);
}


// ==============================
// MAKE FUNCTIONS AVAILABLE TO HTML
// ==============================

window.addTask = addTask;
window.startTimer = startTimer;
window.pauseTimer = pauseTimer;
window.resetTimer = resetTimer;

window.addNote = addNote;

window.addSchedule = addSchedule;

window.startBreak = startBreak;
window.pauseBreak = pauseBreak;
window.resetBreak = resetBreak;

window.editProfile = editProfile;
window.changeProfilePicture = changeProfilePicture;
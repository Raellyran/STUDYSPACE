// Task Manager
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

displayTasks();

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

    saveTasks();
    displayTasks();
    input.value = "";
}

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function displayTasks() {
    let taskList = document.getElementById("taskList");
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
            saveTasks();
            displayTasks();
        };

        let button = document.createElement("button");
        button.textContent = "Delete";

        button.onclick = function() {
            tasks.splice(index, 1);
            saveTasks();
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


// Study Timer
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


// My Notes
let notes = JSON.parse(localStorage.getItem("notes")) || [];

displayNotes();

function addNote() {
    let input = document.getElementById("noteInput");
    let note = input.value.trim();

    if (note === "") {
        alert("Please write a note!");
        return;
    }

    notes.push(note);
    saveNotes();
    displayNotes();
    input.value = "";
}

function saveNotes() {
    localStorage.setItem("notes", JSON.stringify(notes));
}

function displayNotes() {
    let notesList = document.getElementById("notesList");
    notesList.innerHTML = "";

    notes.forEach(function(note, index) {
        let div = document.createElement("div");

        let p = document.createElement("p");
        p.textContent = note;

        let button = document.createElement("button");
        button.textContent = "Delete";

        button.onclick = function() {
            notes.splice(index, 1);
            saveNotes();
            displayNotes();
        };

        div.appendChild(p);
        div.appendChild(button);
        notesList.appendChild(div);
    });
}
// Calendar
let schedules = JSON.parse(localStorage.getItem("schedules")) || [];

displaySchedules();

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

    saveSchedules();
    displaySchedules();
    scheduleInput.value = "";
}

function saveSchedules() {
    localStorage.setItem("schedules", JSON.stringify(schedules));
}

function displaySchedules() {
    let scheduleList = document.getElementById("scheduleList");
    scheduleList.innerHTML = "";

    schedules.forEach(function(item, index) {
        let div = document.createElement("div");

        let p = document.createElement("p");
        p.textContent = item.date + " - " + item.name;

        let button = document.createElement("button");
        button.textContent = "Delete";

        button.onclick = function() {
            schedules.splice(index, 1);
            saveSchedules();
            displaySchedules();
        };

        div.appendChild(p);
        div.appendChild(button);
        scheduleList.appendChild(div);
    });
}


// Break Timer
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


// Sidebar Active Link
let sidebarLinks = document.querySelectorAll(".sidebar a");

sidebarLinks.forEach(function(link) {
    link.addEventListener("click", function() {
        sidebarLinks.forEach(function(item) {
            item.classList.remove("active");
        });

        link.classList.add("active");
    });
});


// Edit Profile
let profile = JSON.parse(localStorage.getItem("profile")) || {
    name: "Student Name",
    studentID: "Your ID",
    university: "Your University",
    major: "Your Major",
    picture: ""
};

displayProfile();

function displayProfile() {
    document.querySelector(".profile-info h3").textContent =
        profile.name;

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

    localStorage.setItem("profile", JSON.stringify(profile));

    displayProfile();
}


// Change Profile Picture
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

        try {
            localStorage.setItem("profile", JSON.stringify(profile));
            displayProfile();
        } catch (error) {
            alert("Image is too large. Please choose a smaller image.");
            profile.picture = "";
        }
    };

    reader.readAsDataURL(file);
}
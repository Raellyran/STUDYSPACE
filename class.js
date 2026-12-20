import {
    auth,
    db,
    doc,
    getDoc,
    setDoc,
    collection,
    getDocs,
    query,
    where
} from "./firebase.js";

// CREATE A CLASS
window.createClass = async function () {
    const nameInput = document.getElementById("classNameInput");
    const message = document.getElementById("teacherClassMessage");

    const className = nameInput.value.trim();

    if (!className) {
        message.textContent = "Please enter a class name.";
        return;
    }

    const user = auth.currentUser;

    if (!user) {
        message.textContent = "Please login first.";
        return;
    }

    try {
        message.textContent = "Creating class...";

        const classRef = doc(collection(db, "classes"));

        let joinCode = "";

        // Generate a unique join code
        for (let i = 0; i < 5; i++) {
            joinCode = Math.random().toString(36)
                .substring(2, 8).toUpperCase();

            const codeDoc = await getDoc(
                doc(db, "joinCodes", joinCode)
            );

            if (!codeDoc.exists()) {
                break;
            }
        }

        await setDoc(classRef, {
            className: className,
            teacherId: user.uid,
            createdAt: new Date()
        });

        await setDoc(doc(db, "joinCodes", joinCode), {
            classId: classRef.id,
            teacherId: user.uid,
            className: className,
            createdAt: new Date()
        });

        message.textContent =
            "Class created! Join Code: " + joinCode;

        nameInput.value = "";

        loadTeacherClasses();

    } catch (error) {
        console.error(error);
        message.textContent =
            "Could not create class: " + error.message;
    }
};


// LOAD TEACHER CLASSES
async function loadTeacherClasses() {
    const user = auth.currentUser;
    const container = document.getElementById("teacherClasses");

    if (!user || !container) return;

    try {
        const q = query(
            collection(db, "classes"),
            where("teacherId", "==", user.uid)
        );

        const result = await getDocs(q);

        container.innerHTML = "";

        if (result.empty) {
            container.textContent = "No classes created yet.";
            return;
        }

        for (const classDoc of result.docs) {
            const data = classDoc.data();

            const codeQuery = query(
                collection(db, "joinCodes"),
                where("classId", "==", classDoc.id)
            );

            const codeResult = await getDocs(codeQuery);

            let code = "Unavailable";

            if (!codeResult.empty) {
                code = codeResult.docs[0].id;
            }

            const card = document.createElement("div");
            card.className = "class-card";

            const heading = document.createElement("h3");
            heading.textContent = data.className;

            const codeText = document.createElement("p");
            codeText.textContent = "Join Code: " + code;

            const viewButton = document.createElement("button");
            viewButton.textContent = "View Students";

            viewButton.onclick = function () {
                loadClassStudents(classDoc.id);
            };

            card.appendChild(heading);
            card.appendChild(codeText);
            card.appendChild(viewButton);

            container.appendChild(card);
        }

    } catch (error) {
        console.error(error);
        container.textContent = "Could not load classes.";
    }
}


// JOIN A CLASS
window.joinClass = async function () {
    const input = document.getElementById("joinCodeInput");
    const message = document.getElementById("classMessage");

    const code = input.value.trim().toUpperCase();
    const user = auth.currentUser;

    if (!user) {
        message.textContent = "Please login first.";
        return;
    }

    if (!code) {
        message.textContent = "Please enter a join code.";
        return;
    }
try {
        message.textContent = "Joining class...";

        const codeRef = doc(db, "joinCodes", code);
        const codeDoc = await getDoc(codeRef);

        if (!codeDoc.exists()) {
            message.textContent = "Invalid join code.";
            return;
        }

        const classData = codeDoc.data();
        const classId = classData.classId;

        const memberRef = doc(
            db,
            "classes",
            classId,
            "members",
            user.uid
        );

        const memberDoc = await getDoc(memberRef);

        if (memberDoc.exists()) {
            message.textContent = "You already joined this class.";
            return;
        }

        const userRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userRef);

        const studentName = userDoc.exists()
            ? userDoc.data().name || user.email
            : user.email;

        await setDoc(memberRef, {
            studentId: user.uid,
            studentName: studentName,
            joinCode: code,
            joinedAt: new Date()
        });

        const userData = userDoc.exists() ? userDoc.data() : {};

        const joinedClasses = userData.joinedClasses || [];

        if (!joinedClasses.includes(classId)) {
            joinedClasses.push(classId);

            await setDoc(userRef, {
                joinedClasses: joinedClasses
            }, { merge: true });
        }

        message.textContent =
            "Successfully joined " + classData.className + "!";

        input.value = "";

        loadStudentClasses();

    } catch (error) {
        console.error(error);
        message.textContent =
            "Could not join class: " + error.message;
    }
};


// LOAD STUDENT CLASSES
async function loadStudentClasses() {
    const user = auth.currentUser;
    const container = document.getElementById("studentClasses");

    if (!user || !container) return;

    try {
        const userDoc = await getDoc(
            doc(db, "users", user.uid)
        );

        container.innerHTML = "";

        if (!userDoc.exists()) return;

        const joinedClasses = userDoc.data().joinedClasses || [];

        if (joinedClasses.length === 0) {
            container.textContent = "You have not joined any classes yet.";
            return;
        }

        for (const classId of joinedClasses) {
            const classDoc = await getDoc(
                doc(db, "classes", classId)
            );

            if (!classDoc.exists()) continue;

            const card = document.createElement("div");
            card.className = "class-card";

            const heading = document.createElement("h3");
            heading.textContent = classDoc.data().className;

            card.appendChild(heading);
            container.appendChild(card);
        }

    } catch (error) {
        console.error(error);
        container.textContent = "Could not load joined classes.";
    }
}


// LOAD STUDENTS IN A CLASS
async function loadClassStudents(classId) {
    const container = document.getElementById("classStudents");

    if (!container) return;

    try {
        container.innerHTML = "<h2>Student Progress</h2><p>Loading...</p>";

        const membersRef = collection(
            db,
            "classes",
            classId,
            "members"
        );

        const result = await getDocs(membersRef);

        if (result.empty) {
            container.innerHTML =
                "<h2>Student Progress</h2><p>No students have joined yet.</p>";
            return;
        }

        container.innerHTML = "<h2>Student Progress</h2>";

        for (const memberDoc of result.docs) {
            const student = memberDoc.data();

            const studentBox = document.createElement("div");
            studentBox.className = "class-card";

            const name = document.createElement("h3");
            name.textContent = student.studentName || "Student";
const progressText = document.createElement("p");
            progressText.textContent =
                "Progress information will appear here when study progress is connected.";

            studentBox.appendChild(name);
            studentBox.appendChild(progressText);

            container.appendChild(studentBox);
        }

    } catch (error) {
        console.error(error);
        container.innerHTML =
            "<h2>Student Progress</h2><p>Could not load students: " +
            error.message + "</p>";
    }
}


// LOAD CLASSES WHEN USER LOGS IN
auth.onAuthStateChanged((user) => {
    if (user) {
        loadTeacherClasses();
        loadStudentClasses();
    }
});
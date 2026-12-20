import {
    auth,
    db,
    onAuthStateChanged,
    collection,
    getDocs,
    doc,
    updateDoc
} from "./firebase.js";

const ADMIN_UID = "VhDtEMbUwVgcqjgjFLn6y8XLuuV2";

const adminPanel = document.getElementById("adminPanel");
const usersList = document.getElementById("adminUsersList");
const adminMessage = document.getElementById("adminMessage");

async function loadUsers() {
    if (!usersList) return;

    usersList.textContent = "Loading users...";

    try {
        const result = await getDocs(collection(db, "users"));

        usersList.innerHTML = "";

        if (result.empty) {
            usersList.textContent = "No users found.";
            return;
        }

        result.forEach(function(userDocument) {
            const user = userDocument.data();
            const isAdminAccount = userDocument.id === ADMIN_UID;

            const card = document.createElement("div");
            card.style.padding = "15px";
            card.style.marginBottom = "12px";
            card.style.border = "1px solid var(--border)";
            card.style.borderRadius = "10px";

            const name = document.createElement("p");
            name.textContent = "Name: " + (user.name || "Unknown");

            const email = document.createElement("p");
            email.textContent = "Email: " + (user.email || "No email");

            const role = document.createElement("p");
            role.textContent = "Current Role: " + (user.role || "Unknown");

            card.appendChild(name);
            card.appendChild(email);
            card.appendChild(role);

            if (isAdminAccount) {
                const adminLabel = document.createElement("p");
                adminLabel.textContent = "ADMIN ACCOUNT - Protected";
                adminLabel.style.fontWeight = "bold";

                card.appendChild(adminLabel);
            } else {
                const select = document.createElement("select");

                const studentOption = document.createElement("option");
                studentOption.value = "student";
                studentOption.textContent = "Student";

                const teacherOption = document.createElement("option");
                teacherOption.value = "teacher";
                teacherOption.textContent = "Teacher";

                select.appendChild(studentOption);
                select.appendChild(teacherOption);

                select.value =
                    user.role === "teacher" ? "teacher" : "student";

                const button = document.createElement("button");
                button.textContent = "Save Role";

                button.onclick = async function() {
                    const newRole = select.value;

                    if (!["student", "teacher"].includes(newRole)) {
                        return;
                    }

                    button.disabled = true;
                    button.textContent = "Saving...";

                    try {
                        await updateDoc(
                            doc(db, "users", userDocument.id),
                            { role: newRole }
                        );

                        role.textContent = "Current Role: " + newRole;

                        adminMessage.textContent =
                            "Updated " + (user.name || "user") +
                            " to " + newRole + ".";

                    } catch (error) {
                        console.log("Role update error:", error);

                        adminMessage.textContent =
                            "Unable to update role. Please try again.";

                    } finally {
                        button.disabled = false;
                        button.textContent = "Save Role";
                    }
                };

                card.appendChild(select);
                card.appendChild(button);
            }

            usersList.appendChild(card);
        });

    } catch (error) {
        console.log("Load users error:", error);
usersList.textContent =
            "Unable to load users. Check your Firestore Rules.";
    }
}

onAuthStateChanged(auth, function(user) {
    if (user && user.uid === ADMIN_UID) {
        if (adminPanel) {
            adminPanel.style.display = "block";
        }

        loadUsers();

    } else {
        if (adminPanel) {
            adminPanel.style.display = "none";
        }
    }
});
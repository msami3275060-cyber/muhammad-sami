
const token = sessionStorage.getItem("adminToken");

if (!token) {
    window.location.href = "admin.html";
}

const messagesTable = document.getElementById("messagesTable");
const totalMessages = document.getElementById("totalMessages");
const unreadMessages = document.getElementById("unreadMessages");
const messageStatus = document.getElementById("messageStatus");

let allMessages = [];

// DISPLAY MESSAGES
function displayMessages(messages) {
    messagesTable.innerHTML = "";

    if (messages.length === 0) {
        messageStatus.textContent = "No messages found.";
        return;
    }

    messageStatus.textContent = `${messages.length} message(s) found.`;

    messages.forEach((message) => {
        const row = document.createElement("tr");

        // MESSAGE DETAILS
        const values = [
            message.name,
            message.email,
            message.service || "Not specified",
            message.message,
            new Date(message.createdAt).toLocaleDateString()
        ];

        values.forEach((value) => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // READ / UNREAD STATUS
        const statusCell = document.createElement("td");

        statusCell.textContent = message.isRead ? "Read" : "Unread";
        statusCell.style.color = message.isRead ? "#b8ff35" : "#ffcc44";
        statusCell.style.fontWeight = "bold";

        row.appendChild(statusCell);

        // ACTION BUTTONS
        const actionCell = document.createElement("td");

        // MARK AS READ BUTTON
        if (!message.isRead) {
            const readBtn = document.createElement("button");

            readBtn.textContent = "Mark as Read";
            readBtn.style.background = "#b8ff35";
            readBtn.style.color = "#111311";
            readBtn.style.border = "none";
            readBtn.style.padding = "8px 12px";
            readBtn.style.borderRadius = "5px";
            readBtn.style.cursor = "pointer";

            readBtn.addEventListener("click", async () => {
                readBtn.disabled = true;
                readBtn.textContent = "Updating...";

                try {
                    const response = await fetch(
                        `http://localhost:5000/api/admin/messages/${message._id}/read`,
                        {
                            method: "PATCH",
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                    );

                    const result = await response.json();

                    if (!response.ok) {
                        throw new Error(result.message || "Update failed");
                    }

                    await loadMessages();

                } catch (error) {
                    alert(error.message);
                    readBtn.disabled = false;
                    readBtn.textContent = "Mark as Read";
                }
            });

            actionCell.appendChild(readBtn);

        } else {
            const readLabel = document.createElement("span");
            readLabel.textContent = "Already Read";
            readLabel.style.color = "#b8ff35";
            actionCell.appendChild(readLabel);
        }

        // DELETE BUTTON
        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";
        deleteBtn.style.background = "#ff4444";
        deleteBtn.style.color = "#ffffff";
        deleteBtn.style.border = "none";
        deleteBtn.style.padding = "8px 14px";
        deleteBtn.style.borderRadius = "5px";
        deleteBtn.style.cursor = "pointer";
        deleteBtn.style.marginLeft = "8px";

        deleteBtn.addEventListener("click", async () => {
            if (!confirm("Are you sure you want to delete this message?")) {
                return;
            }

            deleteBtn.disabled = true;
            deleteBtn.textContent = "Deleting...";

            try {
                const response = await fetch(
                    `http://localhost:5000/api/admin/messages/${message._id}`,
                    {
                        method: "DELETE",
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Delete failed");
                }

                await loadMessages();

            } catch (error) {
                alert(error.message);
                deleteBtn.disabled = false;
                deleteBtn.textContent = "Delete";
            }
        });

        actionCell.appendChild(deleteBtn);
        row.appendChild(actionCell);

        messagesTable.appendChild(row);
    });
}

// LOAD MESSAGES
async function loadMessages() {
    messageStatus.textContent = "Loading messages...";
    messagesTable.innerHTML = "";

    try {
        const response = await fetch(
            "http://localhost:5000/api/admin/messages",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load messages");
        }

        allMessages = data.messages;

        // UPDATE TOTAL MESSAGES
        totalMessages.textContent = data.count;

        // UPDATE UNREAD MESSAGES
        unreadMessages.textContent = allMessages.filter(
            message => !message.isRead
        ).length;

        displayMessages(allMessages);

    } catch (error) {
        messageStatus.textContent = error.message;
    }
}

// SEARCH MESSAGES
document.getElementById("searchMessages").addEventListener("input", (e) => {
    const searchValue = e.target.value.toLowerCase().trim();

    const filteredMessages = allMessages.filter((message) => {
        return (
            message.name.toLowerCase().includes(searchValue) ||
            message.email.toLowerCase().includes(searchValue) ||
            (message.service || "").toLowerCase().includes(searchValue)
        );
    });

    displayMessages(filteredMessages);
});

// REFRESH BUTTON
document.getElementById("refreshBtn").addEventListener("click", loadMessages);

// LOGOUT BUTTON
document.getElementById("logoutBtn").addEventListener("click", () => {
    sessionStorage.removeItem("adminToken");
    window.location.href = "admin.html";
});

// INITIAL LOAD
loadMessages();

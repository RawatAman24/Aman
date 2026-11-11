let rooms = JSON.parse(localStorage.getItem("pgRooms")) || [
    { id: 1, number: "101", capacity: 3 },
    { id: 2, number: "102", capacity: 2 },
    { id: 3, number: "103", capacity: 3 },
    { id: 4, number: "104", capacity: 2 }
];
let tenants = JSON.parse(localStorage.getItem("pgTenants")) || [
    { id: 1, name: "Rahul Patel", phone: "9876543210", room: 101, rent: 8000, paid: true },
    { id: 2, name: "Amit Shah", phone: "9876543211", room: 102, rent: 8000, paid: false },
    { id: 3, name: "Karan Mehta", phone: "9876543212", room: 101, rent: 8000, paid: true }
];
let complaints = JSON.parse(localStorage.getItem("pgComplaints")) || [];
function saveData() {
    localStorage.setItem("pgRooms", JSON.stringify(rooms));
    localStorage.setItem("pgTenants", JSON.stringify(tenants));
    localStorage.setItem("pgComplaints", JSON.stringify(complaints));
}
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}
// NAVIGATION
function showPage(page, element) {
    document.querySelectorAll(".page").forEach(p => {
        p.classList.add("hidden");
    });
    document.getElementById(page).classList.remove("hidden");
    document.querySelectorAll(".sidebar a").forEach(a => {
        a.classList.remove("active");
    });
    if (element) element.classList.add("active");
    renderAll();
}
// MODAL
function openModal(id) {
    document.getElementById(id).style.display = "flex";

    if (id === "tenantModal") updateRoomOptions();
    if (id === "complaintModal") updateTenantOptions();
}
function closeModal(id) {
    document.getElementById(id).style.display = "none";
}
// ROOM OCCUPANCY
function occupied(roomNumber) {
    return tenants.filter(t => Number(t.room) === Number(roomNumber)).length;
}
function available(room) {
    return room.capacity - occupied(room.number);
}
// UPDATE SELECT OPTIONS
function updateRoomOptions() {
    const select = document.getElementById("tRoom");
    const availableRooms = rooms.filter(r => available(r) > 0);
    select.innerHTML = availableRooms.length
        ? availableRooms.map(r =>
            `<option value="${r.number}">
                Room ${escapeHTML(r.number)} (${available(r)} beds available)
            </option>`
        ).join("")
        : '<option value="">No beds available</option>';
}
function updateTenantOptions() {
    document.getElementById("cTenant").innerHTML =
        tenants.length
        ? tenants.map(t =>
            `<option value="${t.id}">${escapeHTML(t.name)}</option>`
        ).join("")
        : '<option value="">No tenants available</option>';
}
// ADD TENANT
document.getElementById("tenantForm").addEventListener("submit", function(e) {
    e.preventDefault();
    const room = Number(document.getElementById("tRoom").value);
    const selectedRoom = rooms.find(r => Number(r.number) === room);
    if (!selectedRoom || available(selectedRoom) <= 0) {
        alert("This room has no available beds!");
        return;
    }
    tenants.push({
        id: Date.now(),
        name: document.getElementById("tName").value.trim(),
        phone: document.getElementById("tPhone").value.trim(),
        room: room,
        rent: Number(document.getElementById("tRent").value),
        paid: false
    });
    saveData();
    this.reset();
    closeModal("tenantModal");
    renderAll();
    alert("Tenant added successfully!");
});
// ADD ROOM
document.getElementById("roomForm").addEventListener("submit", function(e) {
    e.preventDefault();
    const number = document.getElementById("rNumber").value.trim();
    const capacity = Number(document.getElementById("rCapacity").value);
    if (rooms.some(r => String(r.number) === number)) {
        alert("Room number already exists!");
        return;
    }
    if (capacity < 1 || !Number.isInteger(capacity)) {
        alert("Enter a valid room capacity!");
        return;
    }
    rooms.push({
        id: Date.now(),
        number: number,
        capacity: capacity
    });
    saveData();
    this.reset();
    closeModal("roomModal");
    renderAll();
    alert("Room added successfully!");
});
// ADD COMPLAINT
document.getElementById("complaintForm").addEventListener("submit", function(e) {
    e.preventDefault();
    const tenantId = Number(document.getElementById("cTenant").value);
    if (!tenants.some(t => t.id === tenantId)) {
        alert("Please add a tenant first!");
        return;
    }
    complaints.push({
        id: Date.now(),
        tenantId: tenantId,
        message: document.getElementById("cMessage").value.trim(),
        status: "Pending"
    });
    saveData();
    this.reset();
    closeModal("complaintModal");
    renderAll();
    alert("Complaint submitted successfully!");
});
// DELETE TENANT
function deleteTenant(id) {
    if (!confirm("Are you sure you want to delete this tenant?")) return;
    tenants = tenants.filter(t => t.id !== id);
    saveData();
    renderAll();
}
// PAYMENT STATUS
function togglePayment(id) {
    const tenant = tenants.find(t => t.id === id);
    if (!tenant) return;
    tenant.paid = !tenant.paid;
    saveData();
    renderAll();
}
// DELETE ROOM
function deleteRoom(id) {
    const room = rooms.find(r => r.id === id);
    if (!room) return;
    if (tenants.some(t => Number(t.room) === Number(room.number))) {
        alert("Remove all tenants from this room first!");
        return;
    }
    if (!confirm("Delete this room?")) return;
    rooms = rooms.filter(r => r.id !== id);
    saveData();
    renderAll();
}
// UPDATE COMPLAINT
function resolveComplaint(id) {
    const complaint = complaints.find(c => c.id === id);
    if (!complaint) return;
    complaint.status = complaint.status === "Pending"
        ? "Resolved" : "Pending";
    saveData();
    renderAll();
}
// RENDER DASHBOARD
function renderDashboard() {
    const totalBeds = rooms.reduce((sum, r) => sum + r.capacity, 0);
    const occupiedBeds = tenants.length;
    document.getElementById("totalTenants").textContent = tenants.length;
    document.getElementById("totalRooms").textContent = rooms.length;
    document.getElementById("availableBeds").textContent =
        totalBeds - occupiedBeds;
    const revenue = tenants
        .filter(t => t.paid)
        .reduce((sum, t) => sum + t.rent, 0);
    document.getElementById("revenue").textContent =
        "₹" + revenue.toLocaleString("en-IN");
    document.getElementById("recentTenants").innerHTML =
        tenants.slice(-5).reverse().map(t => `
            <tr>
                <td>${escapeHTML(t.name)}</td>
                <td>${escapeHTML(t.room)}</td>
                <td>₹${t.rent.toLocaleString("en-IN")}</td>
                <td>
                    <span class="status ${t.paid ? "paid" : "pending"}">
                        ${t.paid ? "Paid" : "Pending"}
                    </span>
                </td>
            </tr>
        `).join("");
}
// RENDER TENANTS
function renderTenants() {
    const search = document.getElementById("tenantSearch").value.toLowerCase();

    document.getElementById("tenantList").innerHTML =
        tenants.filter(t => t.name.toLowerCase().includes(search))
        .map(t => `
            <tr>
                <td>${escapeHTML(t.name)}</td>
                <td>${escapeHTML(t.phone)}</td>
                <td>${escapeHTML(t.room)}</td>
                <td>₹${t.rent.toLocaleString("en-IN")}</td>
                <td>
                    <button class="delete"
                        onclick="deleteTenant(${t.id})">
                        Delete
                    </button>
                </td>
            </tr>
        `).join("");
}
// RENDER ROOMS
function renderRooms() {
    document.getElementById("roomList").innerHTML =
        rooms.map(r => `
            <div class="room-card">
                <i class="fa-solid fa-bed"></i>
                <h3>Room ${escapeHTML(r.number)}</h3>
                <p>Capacity: ${r.capacity}</p>
                <p>Occupied: ${occupied(r.number)}</p>
                <p>Available: ${available(r)}</p>
                <br>
                <span class="status ${available(r) > 0 ? "paid" : "pending"}">
                    ${available(r) > 0 ? "Available" : "Full"}
                </span>
                <br><br>
                <button class="delete" onclick="deleteRoom(${r.id})">
                    Delete Room
                </button>
            </div>
        `).join("");
}
// RENDER PAYMENTS
function renderPayments() {
    document.getElementById("paymentList").innerHTML =
        tenants.map(t => `
            <tr>
                <td>${escapeHTML(t.name)}</td>
                <td>${escapeHTML(t.room)}</td>
                <td>₹${t.rent.toLocaleString("en-IN")}</td>
                <td>
                    <span class="status ${t.paid ? "paid" : "pending"}">
                        ${t.paid ? "Paid" : "Pending"}
                    </span>
                </td>
                <td>
                    <button onclick="togglePayment(${t.id})">
                        ${t.paid ? "Mark Pending" : "Mark Paid"}
                    </button>
                </td>
            </tr>
        `).join("");
}
// RENDER COMPLAINTS
function renderComplaints() {
    document.getElementById("complaintList").innerHTML =
        complaints.map(c => {
            const tenant = tenants.find(t => t.id === c.tenantId);
            return `
                <tr>
                    <td>${tenant ? escapeHTML(tenant.name) : "Deleted Tenant"}</td>
                    <td>${escapeHTML(c.message)}</td>
                    <td>
                        <span class="status ${c.status === "Resolved" ? "paid" : "pending"}">
                            ${c.status}
                        </span>
                    </td>
                    <td>
                        <button onclick="resolveComplaint(${c.id})">
                            ${c.status === "Resolved" ? "Reopen" : "Resolve"}
                        </button>
                    </td>
                </tr>
            `;
        }).join("");
}
// RENDER EVERYTHING
function renderAll() {
    renderDashboard();
    renderTenants();
    renderRooms();
    renderPayments();
    renderComplaints();
}
renderAll();
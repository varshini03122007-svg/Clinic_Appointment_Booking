const departments = {
    "Dr. Arun Kumar": "Cardiology",
    "Dr. Priya": "Gynecology",
    "Dr. Rahul": "Pediatrics",
    "Dr. Meena": "Dermatology",
    "Dr. Karthik": "General Medicine"
};

const doctorDetails = {
    "Dr. Arun Kumar": {
        fee: 500,
        availability: "Monday, Wednesday, Friday - 10 AM to 1 PM"
    },

    "Dr. Priya": {
        fee: 400,
        availability: "Monday to Friday - 10 AM to 2 PM"
    },

    "Dr. Rahul": {
        fee: 350,
        availability: "Tuesday, Thursday, Saturday - 9 AM to 1 PM"
    },

    "Dr. Meena": {
        fee: 450,
        availability: "Monday to Saturday - 2 PM to 5 PM"
    },

    "Dr. Karthik": {
        fee: 300,
        availability: "Monday to Friday - 9 AM to 12 PM"
    }
};


// Get saved appointments

let appointments =
    JSON.parse(localStorage.getItem("appointments")) || [];


// Generate unique token numbers

let nextTokenNumber = Math.max(
    0,
    ...appointments.map(a => Number(a.tokenNumber) || 0)
) + 1;


// Add tokens to older saved appointments if needed

appointments.forEach(appointment => {
    if (!appointment.tokenNumber) {
        appointment.tokenNumber = nextTokenNumber++;
    }
});

localStorage.setItem("appointments", JSON.stringify(appointments));

let editIndex = -1;


// Token number format

function formatToken(number) {
    return "TOKEN-" + String(number).padStart(3, "0");
}


// Save appointments

function saveAppointments() {
    localStorage.setItem(
        "appointments",
        JSON.stringify(appointments)
    );
}


// Show sections

function showSection(sectionId) {

    document.querySelectorAll(".section").forEach(section => {
        section.classList.add("hidden");
    });

    document.getElementById(sectionId).classList.remove("hidden");

    updateDashboard();
    displayAppointments();
}


// Doctor fee and availability

document.getElementById("doctorName").addEventListener("change", function () {

    const doctor = this.value;

    if (doctor && doctorDetails[doctor]) {

        document.getElementById("consultingFee").value =
            "₹" + doctorDetails[doctor].fee;

        document.getElementById("doctorAvailability").value =
            doctorDetails[doctor].availability;

    } else {

        document.getElementById("consultingFee").value = "";
        document.getElementById("doctorAvailability").value = "";
    }

});


// Book and edit appointment

document.getElementById("appointmentForm")
.addEventListener("submit", function (event) {

    event.preventDefault();

    const patientName =
        document.getElementById("patientName").value.trim();

    const phone =
        document.getElementById("phone").value.trim();

    const doctorName =
        document.getElementById("doctorName").value;

    const appointmentType =
        document.getElementById("appointmentType").value;

    const date =
        document.getElementById("date").value;

    const time =
        document.getElementById("time").value;


    if (!doctorName || !doctorDetails[doctorName]) {
        alert("Please select a doctor.");
        return;
    }


    const tokenNumber = editIndex === -1
        ? nextTokenNumber++
        : appointments[editIndex].tokenNumber;


    const appointment = {

        tokenNumber: tokenNumber,

        patientName: patientName,

        phone: phone,

        doctorName: doctorName,

        department: departments[doctorName],

        consultingFee: doctorDetails[doctorName].fee,

        appointmentType: appointmentType,

        date: date,

        time: time,

        status: "Pending"
    };


    if (editIndex === -1) {

        appointments.push(appointment);

        alert(
            "Appointment booked successfully!\nYour Token Number is: " +
            formatToken(tokenNumber)
        );

    } else {

        // Preserve existing status

        appointment.status = appointments[editIndex].status;

        appointments[editIndex] = appointment;

        editIndex = -1;

        document.getElementById("submitButton").textContent =
            "Book Appointment";

        alert("Appointment updated successfully!");
    }


    saveAppointments();

    this.reset();

    document.getElementById("consultingFee").value = "";
    document.getElementById("doctorAvailability").value = "";

    displayAppointments();

    updateDashboard();

    showSection("appointments");

});


// Display appointments

function displayAppointments() {

    const table = document.getElementById("appointmentTable");

    table.innerHTML = "";


    appointments.forEach((appointment, index) => {

        const row = document.createElement("tr");


        // Appointment details

        const values = [

            formatToken(appointment.tokenNumber),

            appointment.patientName,

            appointment.phone,

            appointment.doctorName,

            appointment.department,

            appointment.date,

            appointment.time,

            "₹" + appointment.consultingFee,

            appointment.appointmentType

        ];


        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });


        // Status

        const statusCell = document.createElement("td");

        const statusBadge = document.createElement("span");

        statusBadge.textContent = appointment.status;

        statusBadge.className =
            "status " + appointment.status.toLowerCase();

        statusCell.appendChild(statusBadge);

        row.appendChild(statusCell);


        // Action buttons

        const actionCell = document.createElement("td");


        // Edit button

        if (appointment.status !== "Completed" &&
            appointment.status !== "Cancelled") {

            const editButton = document.createElement("button");

            editButton.textContent = "Edit";

            editButton.onclick = () => editAppointment(index);

            actionCell.appendChild(editButton);
        }


        // Confirm button

        if (appointment.status === "Pending") {

            const confirmButton = document.createElement("button");

            confirmButton.textContent = "Confirm";

            confirmButton.onclick = () => confirmAppointment(index);

            actionCell.appendChild(confirmButton);
        }


        // Complete button

        if (appointment.status === "Confirmed") {

            const completeButton = document.createElement("button");

            completeButton.textContent = "Complete";

            completeButton.onclick = () => completeAppointment(index);

            actionCell.appendChild(completeButton);
        }


        // Cancel button

        if (appointment.status !== "Completed" &&
            appointment.status !== "Cancelled") {

            const cancelButton = document.createElement("button");

            cancelButton.textContent = "Cancel";

            cancelButton.onclick = () => cancelAppointment(index);

            actionCell.appendChild(cancelButton);
        }


        // Print button after completion

        if (appointment.status === "Completed") {

            const printButton = document.createElement("button");

            printButton.textContent = "Print Slip";

            printButton.onclick = () => printAppointment(index);

            actionCell.appendChild(printButton);
        }


        row.appendChild(actionCell);

        table.appendChild(row);

    });

}


// Confirm appointment

function confirmAppointment(index) {

    appointments[index].status = "Confirmed";

    saveAppointments();

    displayAppointments();

    updateDashboard();

    alert("Appointment confirmed successfully!");

}


// Complete appointment

function completeAppointment(index) {

    const result = confirm(
        "Has the doctor's check-up been completed?"
    );

    if (result) {

        appointments[index].status = "Completed";

        saveAppointments();

        displayAppointments();

        updateDashboard();

        alert(
            "Appointment completed successfully!\n" +
            "Print Slip is now available."
        );

    }

}


// Cancel appointment

function cancelAppointment(index) {

    if (confirm("Are you sure you want to cancel this appointment?")) {

        appointments[index].status = "Cancelled";

        saveAppointments();

        displayAppointments();

        updateDashboard();

        alert("Appointment cancelled successfully!");

    }

}


// Edit appointment

function editAppointment(index) {

    const appointment = appointments[index];

    document.getElementById("patientName").value =
        appointment.patientName;

    document.getElementById("phone").value =
        appointment.phone;

    document.getElementById("doctorName").value =
        appointment.doctorName;

    document.getElementById("doctorName").dispatchEvent(
        new Event("change")
    );

    document.getElementById("appointmentType").value =
        appointment.appointmentType;

    document.getElementById("date").value =
        appointment.date;

    document.getElementById("time").value =
        appointment.time;

    editIndex = index;

    document.getElementById("submitButton").textContent =
        "Update Appointment";

    showSection("booking");

}


// Prevent HTML injection in printed details

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}


// Print appointment completion slip

function printAppointment(index) {

    const appointment = appointments[index];

    if (appointment.status !== "Completed") {

        alert("Print is available only after completion.");

        return;
    }


    const printWindow = window.open("", "_blank");

    if (!printWindow) {

        alert("Please allow pop-ups to print the appointment slip.");

        return;
    }


    printWindow.document.write(`

        <!DOCTYPE html>

        <html>

        <head>

            <title>Appointment Completion Slip</title>

            <style>

                body {
                    font-family: Arial, sans-serif;
                    padding: 30px;
                }

                .slip {
                    max-width: 550px;
                    margin: auto;
                    border: 1px solid #333;
                    padding: 25px;
                }

                h2, h3 {
                    text-align: center;
                }

                p {
                    padding: 5px;
                }

                .token {
                    text-align: center;
                    font-size: 25px;
                    font-weight: bold;
                    color: #1769aa;
                    margin: 20px;
                }

                .completed {
                    color: green;
                    font-weight: bold;
                }

                @media print {
                    button {
                        display: none;
                    }
                }

            </style>

        </head>

        <body>

            <div class="slip">

                <h2>MediCare Clinic</h2>

                <h3>Appointment Completion Slip</h3>

                <hr>

                <div class="token">
                    ${formatToken(appointment.tokenNumber)}
                </div>

                <p>
                    <b>Patient Name:</b>
                    ${escapeHTML(appointment.patientName)}
                </p>

                <p>
                    <b>Phone Number:</b>
                    ${escapeHTML(appointment.phone)}
                </p>

                <p>
                    <b>Doctor Name:</b>
                    ${escapeHTML(appointment.doctorName)}
                </p>

                <p>
                    <b>Department:</b>
                    ${escapeHTML(appointment.department)}
                </p>

                <p>
                    <b>Appointment Date:</b>
                    ${escapeHTML(appointment.date)}
                </p>

                <p>
                    <b>Appointment Time:</b>
                    ${escapeHTML(appointment.time)}
                </p>

                <p>
                    <b>Consulting Fee:</b>
                    ₹${appointment.consultingFee}
                </p>

                <p>
                    <b>Appointment Type:</b>
                    ${escapeHTML(appointment.appointmentType)}
                </p>

                <p>
                    <b>Status:</b>
                    <span class="completed">Completed</span>
                </p>

                <hr>

                <p style="text-align:center;">
                    Thank you for visiting MediCare Clinic.
                </p>

                <button onclick="window.print()">
                    Print Slip
                </button>

            </div>

        </body>

        </html>

    `);

    printWindow.document.close();

}


// Dashboard counts

function updateDashboard() {

    document.getElementById("totalAppointments").textContent =
        appointments.length;

    document.getElementById("confirmedAppointments").textContent =
        appointments.filter(a => a.status === "Confirmed").length;

    document.getElementById("pendingAppointments").textContent =
        appointments.filter(a => a.status === "Pending").length;

}


// Initial display

displayAppointments();

updateDashboard();
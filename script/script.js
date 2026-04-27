// Phone Book Application using Fetch API
const API_URL ="https://api-mockforge.onrender.com/api/databases/69ec9a08bb2ae288fdbda9cc/resources/Contacts";

// DOM selecting Elements
// section selecting elements
const contactForm = document.getElementById("contactForm");
const searchInput = document.getElementById("searchInput");
const contactList = document.getElementById("contactList");

// input selecting elements
const phoneInput = document.getElementById("phoneNumber");
const nameInput = document.getElementById("contactName");
const emailInput = document.getElementById("emailId");

// selecting element on button
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");

let editId = null;
let contacts = [];

// Fetch All Contacts
async function fetchContacts() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error("Failed to load contacts");
        }
        const data = await response.json();
        contacts = data.data?.items || data.data || [];
        displayContacts(contacts);
    } catch (error) {
        showMessage(error.message, "error");
    }
}

// Display contacts
function displayContacts(contactArray) {
    contactList.innerHTML = "";
    if (contactArray.length === 0) {
        contactList.innerHTML = `
        <div class="col-12">
        <div class="alert alert-info text-center">
                No Contacts Found
        </div>
        </div>
        `;
    return;
}
    contactArray.forEach((contact) => {
    const card = document.createElement("div");
    // Important: Bootstrap grid column
    card.className = "col-md-6 col-lg-4";
        card.innerHTML = `
        <div class="card shadow h-100">
            <div class="card-body">
                <h4 class="card-title text-primary">
                    ${contact.name}
                </h4>
                <p class="card-text">
                    📞 ${contact.phone}
                </p>
                <p class="card-text">
                    ✉️ ${contact.email}
                </p>
                <div class="d-flex gap-2">
                    <button
                    class="btn btn-warning w-100"
                        onclick="editContact('${contact._id}')"
                    >
                        Edit
                    </button>
                    <button
                        class="btn btn-danger w-100"
                        onclick="deleteContact('${contact._id}')"
                    >
                        Delete
                    </button>
                    </div>
                </div>
            </div>
        `;

    contactList.appendChild(card);
    });
}
console.log(displayContacts("contactArray"))
// Add or Update Contact
contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const contact = {
        name: nameInput.value.trim(),
        phone: phoneInput.value.trim(),
        email: emailInput.value.trim()
    };
    if (!validateForm(contact)) return;
    try {
        let response;
        if (editId) {
            response = await fetch(`${API_URL}/${editId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(contact)
            });
            if (!response.ok) {
                throw new Error("Failed to update contact");
            }
            showMessage("Contact updated successfully!", "success");
        } else {
            response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(contact)
            });
            if (!response.ok) {
                throw new Error("Failed to add contact");
            }
            showMessage("Contact added successfully!", "success");
        }
        resetForm();
         fetchContacts();
        } catch (error) {
            showMessage(error.message, "error");
        }
});

// Edit contacts
function editContact(id) {
const contact = contacts.find(
    (item) => item._id === id
);
if (!contact) return;
nameInput.value = contact.name;
phoneInput.value = contact.phone;
emailInput.value = contact.email;
editId = id;
saveBtn.textContent = "Update Contact";
window.scrollTo({
    top: 0,
    behavior: "smooth"
});
 }

// delete contacts
async function deleteContact(id) {
    if (!confirm("Are you sure you want to delete this contact?")) {
        return;
    }
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });
        if (!response.ok) {
            throw new Error("Failed to delete contact");
        }
        showMessage("Contact deleted successfully!", "success");
        fetchContacts();
    } catch (error) {
        showMessage(error.message, "error");
    }
}


// Search Contacts

searchInput.addEventListener("input", () => {
    const keyword = searchInput.value
    .toLowerCase()
    .trim();
    const filtered = contacts.filter((contact) =>
        contact.name.toLowerCase().includes(keyword)
);
displayContacts(filtered);
});

// cancel button
cancelBtn.addEventListener("click", resetForm);

// form validation
function validateForm(contact) {
    const phoneRegex = /^[6-9]\d{9}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!contact.name || !contact.phone || !contact.email) {
        showMessage("All fields are required.", "error");
        return false;
    }
    if (!phoneRegex.test(contact.phone)) {
        showMessage(
            "Enter a valid 10-digit mobile number.",
            "error"
        );
        return false;
    }
    if (!emailRegex.test(contact.email)) {
        showMessage(
        "Enter a valid email address.",
        "error"
        );
        return false;
    }
    return true;
}

// Reset Form

function resetForm() {
    contactForm.reset();
    editId = null;
    saveBtn.textContent = "Save Contact";
}

// Show Alert Message

function showMessage(message, type) {
    const existingAlert =
    document.querySelector(".custom-alert");
    if (existingAlert) {
        existingAlert.remove();
    }
    const alert = document.createElement("div");
    alert.className = `custom-alert ${type}`;
    alert.textContent = message;
    document.body.appendChild(alert);
    setTimeout(() => {
        alert.remove();
    }, 3000);
}

// Load Contacts on Page Load
document.addEventListener("DOMContentLoaded",fetchContacts);
const contactForm = document.getElementById("contactForm");
const alertOverlay = document.getElementById("alertOverlay");
const closeAlert = document.getElementById("closeAlert");

contactForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const message = document.getElementById("message").value.trim();

    if (!name || !email || !subject || !message) {
        return;
    }

    alertOverlay.style.display = "flex";

    // Save message in Local Storage
    const contactDetails = {
        name: name,
        email: email,
        subject: subject,
        message: message,
        date: new Date().toLocaleString()
    };

    let messages = JSON.parse(localStorage.getItem("contactMessages")) || [];

    messages.push(contactDetails);

    localStorage.setItem("contactMessages", JSON.stringify(messages));

    contactForm.reset();
});

closeAlert.addEventListener("click", function() {
    alertOverlay.style.display = "none";
});

// Close alert when clicking outside
alertOverlay.addEventListener("click", function(event) {
    if (event.target === alertOverlay) {
        alertOverlay.style.display = "none";
    }
});
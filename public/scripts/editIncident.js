const form = document.getElementById('editIncidentForm');
const formMessage = document.getElementById('formMessage');
const incidentId = form.dataset.id;

form.addEventListener('submit', async function (event) {
    event.preventDefault();

    try {
        const response = await fetch(`/api/incidents/${incidentId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: document.getElementById('title').value.trim(),
                category: document.getElementById('category').value,
                description: document.getElementById('description').value.trim(),
                severity: document.getElementById('severity').value,
                status: document.getElementById('status').value
            })
        });

        const result = await response.json();

        if (response.ok) {
            formMessage.className = 'mt-3 mb-0 text-success';
            formMessage.textContent = result.message;
            window.location.href = '/dashboard';
        } else {
            formMessage.className = 'mt-3 mb-0 text-danger';
            formMessage.textContent = result.message;
        }
    } catch (error) {
        formMessage.className = 'mt-3 mb-0 text-danger';
        formMessage.textContent = 'Unable to update the incident right now.';
    }
});

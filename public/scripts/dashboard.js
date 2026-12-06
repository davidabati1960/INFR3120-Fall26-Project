document.addEventListener('DOMContentLoaded', loadIncidents);

async function loadIncidents() {
    const tableBody = document.getElementById('incidentTableBody');

    try {
        const response = await fetch('/api/incidents');

        if (!response.ok) {
            throw new Error('Failed to retrieve incidents');
        }

        const incidents = await response.json();

        // Create category summary
        const categoryCounts = {};

        incidents.forEach(incident => {
            categoryCounts[incident.category] =
                (categoryCounts[incident.category] || 0) + 1;
        });

        const summary = document.getElementById('categorySummary');

        summary.innerHTML = '';

        if (Object.keys(categoryCounts).length === 0) {
            summary.innerHTML = `
                <div class="col-12">
                    <p>No incidents reported yet.</p>
                </div>
            `;
        } else {
            Object.entries(categoryCounts).forEach(([category, count]) => {
                summary.innerHTML += `
                    <div class="col-md-4 mb-3">
                        <div class="card shadow-sm h-100">
                            <div class="card-body">
                                <h5 class="card-title">${category}</h5>
                                <h2>${count}</h2>
                                <p class="text-muted mb-0">
                                    ${count === 1 ? 'Incident' : 'Incidents'}
                                </p>
                            </div>
                        </div>
                    </div>
                `;
            });
        }

        tableBody.innerHTML = '';

        if (incidents.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6">No incidents have been reported.</td>
                </tr>
            `;
            return;
        }

        incidents.forEach(incident => {
            const row = document.createElement('tr');

            row.innerHTML = `
                <td>${incident._id}</td>
                <td>${incident.title}</td>
                <td>${incident.category}</td>
                <td>${incident.severity}</td>
                <td>${incident.status}</td>
                <td>
                    <a href="/incident/edit/${incident._id}" class="btn btn-sm btn-warning me-1">
                        Edit
                    </a>
                     <button type="button" class="btn btn-sm btn-danger" onclick="deleteIncident('${incident._id}')">
                        Delete
                    </button>
                </td>
            `;

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error('Failed to load incidents:', error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="6">Unable to load incidents.</td>
            </tr>
        `;
    }
}


// Confirm and delete an incident from MongoDB
async function deleteIncident(id) {
    const confirmed = confirm('Are you sure you want to delete this incident?');

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`/api/incidents/${id}`, {
            method: 'DELETE'
        });

        if (response.status === 401) {
            window.location.href = '/login';
            return;
        }

        const result = await response.json();

        if (response.ok) {
            loadIncidents();
        } else {
            alert(result.message || 'Unable to delete incident.');
        }
    } catch (error) {
        console.error('Failed to delete incident:', error);
        alert('Unable to delete incident right now.');
    }
}

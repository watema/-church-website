// Admin Dashboard JavaScript
class AdminDashboard {
  constructor() {
    this.baseURL = window.location.origin;
    this.init();
  }

  async init() {
    await this.loadAllData();
    this.setupAutoRefresh();
  }

  async loadAllData() {
    await Promise.all([
      this.loadContacts(),
      this.loadPrayerRequests(),
      this.loadDonations(),
      this.loadEventRegistrations(),
      this.loadEvents(),
      this.updateStatistics()
    ]);
  }

  async loadContacts() {
    try {
      this.showLoading('contacts');
      const response = await fetch(`${this.baseURL}/api/admin/contacts`);
      const data = await response.json();
      
      if (data.success) {
        this.displayContacts(data.contacts);
        this.hideLoading('contacts');
      } else {
        throw new Error(data.message || 'Failed to load contacts');
      }
    } catch (error) {
      this.showError('contacts', error.message);
    }
  }

  async loadPrayerRequests() {
    try {
      this.showLoading('prayers');
      const response = await fetch(`${this.baseURL}/api/admin/prayer-requests`);
      const data = await response.json();
      
      if (data.success) {
        this.displayPrayerRequests(data.requests);
        this.hideLoading('prayers');
      } else {
        throw new Error(data.message || 'Failed to load prayer requests');
      }
    } catch (error) {
      this.showError('prayers', error.message);
    }
  }

  async loadDonations() {
    try {
      this.showLoading('donations');
      const response = await fetch(`${this.baseURL}/api/admin/donations`);
      const data = await response.json();
      
      if (data.success) {
        this.displayDonations(data.donations);
        this.hideLoading('donations');
      } else {
        throw new Error(data.message || 'Failed to load donations');
      }
    } catch (error) {
      this.showError('donations', error.message);
    }
  }

  async loadEventRegistrations() {
    try {
      this.showLoading('registrations');
      const response = await fetch(`${this.baseURL}/api/admin/event-registrations`);
      const data = await response.json();
      
      if (data.success) {
        this.displayEventRegistrations(data.registrations);
        this.hideLoading('registrations');
      } else {
        throw new Error(data.message || 'Failed to load event registrations');
      }
    } catch (error) {
      this.showError('registrations', error.message);
    }
  }

  async loadEvents() {
    try {
      const response = await fetch(`${this.baseURL}/api/events`);
      const data = await response.json();
      
      if (data.success) {
        document.getElementById('totalEvents').textContent = data.events.length;
      }
    } catch (error) {
      console.error('Failed to load events:', error);
    }
  }

  async updateStatistics() {
    try {
      // Get counts from displayed data or API calls
      const contactsResponse = await fetch(`${this.baseURL}/api/admin/contacts`);
      const contactsData = await contactsResponse.json();
      
      const prayersResponse = await fetch(`${this.baseURL}/api/admin/prayer-requests`);
      const prayersData = await prayersResponse.json();
      
      const donationsResponse = await fetch(`${this.baseURL}/api/admin/donations`);
      const donationsData = await donationsResponse.json();
      
      const registrationsResponse = await fetch(`${this.baseURL}/api/admin/event-registrations`);
      const registrationsData = await registrationsResponse.json();

      // Update statistics
      document.getElementById('totalContacts').textContent = contactsData.contacts?.length || 0;
      document.getElementById('totalPrayers').textContent = prayersData.requests?.length || 0;
      document.getElementById('totalDonations').textContent = donationsData.donations?.length || 0;
      document.getElementById('totalRegistrations').textContent = registrationsData.registrations?.length || 0;

      // Calculate total donation amount
      const totalAmount = donationsData.donations?.reduce((sum, donation) => {
        return sum + parseFloat(donation.amount || 0);
      }, 0) || 0;
      
      // Update users count (placeholder for now)
      document.getElementById('totalUsers').textContent = '0';
      
    } catch (error) {
      console.error('Failed to update statistics:', error);
    }
  }

  displayContacts(contacts) {
    const tbody = document.getElementById('contactsBody');
    tbody.innerHTML = '';
    
    contacts.slice(0, 10).forEach(contact => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${contact.name}</td>
        <td>${contact.email}</td>
        <td>${contact.subject}</td>
        <td><span class="status-badge status-${contact.status}">${contact.status}</span></td>
        <td>${new Date(contact.created_at).toLocaleDateString()}</td>
      `;
      tbody.appendChild(row);
    });
    
    document.getElementById('contactsTable').style.display = 'block';
  }

  displayPrayerRequests(requests) {
    const tbody = document.getElementById('prayersBody');
    tbody.innerHTML = '';
    
    requests.slice(0, 10).forEach(request => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${request.name}</td>
        <td>${request.category}</td>
        <td>${request.request.substring(0, 100)}${request.request.length > 100 ? '...' : ''}</td>
        <td><span class="status-badge status-${request.status}">${request.status}</span></td>
        <td>${new Date(request.created_at).toLocaleDateString()}</td>
      `;
      tbody.appendChild(row);
    });
    
    document.getElementById('prayersTable').style.display = 'block';
  }

  displayDonations(donations) {
    const tbody = document.getElementById('donationsBody');
    tbody.innerHTML = '';
    
    donations.slice(0, 10).forEach(donation => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${donation.donor_name}</td>
        <td>$${parseFloat(donation.amount).toFixed(2)}</td>
        <td>${donation.donation_type}</td>
        <td>${donation.payment_method}</td>
        <td><span class="status-badge status-${donation.status}">${donation.status}</span></td>
        <td>${new Date(donation.created_at).toLocaleDateString()}</td>
      `;
      tbody.appendChild(row);
    });
    
    document.getElementById('donationsTable').style.display = 'block';
  }

  displayEventRegistrations(registrations) {
    const tbody = document.getElementById('registrationsBody');
    tbody.innerHTML = '';
    
    registrations.slice(0, 10).forEach(registration => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${registration.name}</td>
        <td>${registration.title || 'N/A'}</td>
        <td>${registration.email}</td>
        <td><span class="status-badge status-${registration.status}">${registration.status}</span></td>
        <td>${new Date(registration.created_at).toLocaleDateString()}</td>
      `;
      tbody.appendChild(row);
    });
    
    document.getElementById('registrationsTable').style.display = 'block';
  }

  showLoading(section) {
    document.getElementById(`${section}Loading`).style.display = 'block';
    document.getElementById(`${section}Error`).style.display = 'none';
    document.getElementById(`${section}Table`).style.display = 'none';
  }

  hideLoading(section) {
    document.getElementById(`${section}Loading`).style.display = 'none';
  }

  showError(section, message) {
    document.getElementById(`${section}Loading`).style.display = 'none';
    document.getElementById(`${section}Error`).style.display = 'block';
    document.getElementById(`${section}Error`).textContent = message;
  }

  setupAutoRefresh() {
    // Refresh data every 30 seconds
    setInterval(() => {
      this.loadAllData();
    }, 30000);
  }

  async refreshAllData() {
    await this.loadAllData();
  }
}

// Global functions for button onclick handlers
window.refreshAllData = async function() {
  if (window.dashboard) {
    await window.dashboard.refreshAllData();
  }
};

window.loadContacts = async function() {
  if (window.dashboard) {
    await window.dashboard.loadContacts();
  }
};

window.loadPrayerRequests = async function() {
  if (window.dashboard) {
    await window.dashboard.loadPrayerRequests();
  }
};

window.loadDonations = async function() {
  if (window.dashboard) {
    await window.dashboard.loadDonations();
  }
};

window.loadEventRegistrations = async function() {
  if (window.dashboard) {
    await window.dashboard.loadEventRegistrations();
  }
};

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', () => {
  window.dashboard = new AdminDashboard();
});

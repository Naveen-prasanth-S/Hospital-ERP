import { useState } from 'react';
import { useDB } from '../../db/DBContext';

/**
 * useAdministrationController
 * MVC Controller hook for the System Administration & Governance module.
 * Manages user account list, add-user form state, and audit log writing.
 */
export function useAdministrationController(role) {
  const { auditLogs, setAuditLogs } = useDB();

  // Mock users list (local state — would be API-backed in production)
  const [users, setUsers] = useState([
    { username: 'admin_user', name: 'System Admin', role: 'Admin', status: 'Active', lastLogin: '2026-06-12 05:30 PM' },
    { username: 'manager_1', name: 'Ravi Verma', role: 'Pharmacy Manager', status: 'Active', lastLogin: '2026-06-12 04:15 PM' },
    { username: 'pharmacist_1', name: 'Dr. Neha Sen', role: 'Pharmacist', status: 'Active', lastLogin: '2026-06-12 11:20 AM' },
    { username: 'inventory_staff', name: 'Karan Singh', role: 'Inventory Staff', status: 'Active', lastLogin: '2026-06-12 08:30 AM' },
    { username: 'purchase_manager', name: 'Vikram Seth', role: 'Purchase Manager', status: 'Active', lastLogin: '2026-06-11 06:10 PM' },
    { username: 'billing_desk1', name: 'Pooja Roy', role: 'Billing Staff', status: 'Active', lastLogin: '2026-06-12 12:45 PM' }
  ]);

  // New User Form State
  const [newUsername, setNewUsername] = useState('');
  const [newName, setNewName] = useState('');
  const [newUserRole, setNewUserRole] = useState('Pharmacist');

  const handleAddUser = (e) => {
    e.preventDefault();
    if (!newUsername.trim() || !newName.trim()) {
      alert('Please fill out all fields.'); return;
    }
    const newUserObj = {
      username: newUsername.trim().toLowerCase(),
      name: newName.trim(),
      role: newUserRole,
      status: 'Active',
      lastLogin: 'Never'
    };
    setUsers([...users, newUserObj]);
    setAuditLogs([{
      id: `LOG-${Date.now().toString().slice(-3)}`,
      timestamp: new Date().toLocaleString(),
      user: 'Admin',
      action: 'User Account Created',
      details: `Created new system user ${newUserObj.name} with role ${newUserObj.role}`
    }, ...auditLogs]);
    alert(`User ${newUserObj.name} registered successfully.`);
    setNewUsername(''); setNewName(''); setNewUserRole('Pharmacist');
  };

  return {
    users,
    newUsername, setNewUsername,
    newName, setNewName,
    newUserRole, setNewUserRole,
    handleAddUser
  };
}

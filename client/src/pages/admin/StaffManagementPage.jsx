import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Plus, Shield, UserCheck, UserX } from 'lucide-react';
import { Badge, Button, Card, CardBody, Input, Loader, Modal, Select } from '../../components';
import { showToast } from '../../redux/slices/uiSlice';
import { authService } from '../../services/authService';

export default function StaffManagementPage() {
  const dispatch = useDispatch();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'waiter' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadStaff = async () => {
    setLoading(true);
    try {
      const res = await authService.listStaff();
      setStaff(res.data || []);
    } catch (err) {
      dispatch(showToast(err.message, 'info'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await authService.createStaff(form);
      setStaff((prev) => [res.data, ...prev]);
      dispatch(showToast(`Created ${res.data.role} account for ${res.data.name}`));
      setForm({ name: '', email: '', password: '', role: 'waiter' });
      setModalOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (member) => {
    try {
      const res = await authService.updateStaff(member._id, { isActive: !member.isActive });
      setStaff((prev) => prev.map((s) => (s._id === member._id ? res.data : s)));
      dispatch(showToast(`${member.name} marked ${res.data.isActive ? 'Active' : 'Inactive'}`));
    } catch (err) {
      dispatch(showToast(err.message, 'info'));
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900">Staff Management</h1>
          <p className="text-sm text-espresso-600 mt-1">
            Create and manage Admin, Kitchen, and Waiter accounts.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Add Staff Member
        </Button>
      </div>

      {loading ? (
        <Loader label="Loading staff accounts..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {staff.map((member) => (
            <Card key={member._id} interactive>
              <CardBody className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-brand-50 text-brand-500 grid place-items-center">
                      <Shield size={18} />
                    </span>
                    <div>
                      <div className="font-bold text-espresso-900">{member.name}</div>
                      <div className="text-xs text-espresso-600">{member.email}</div>
                    </div>
                  </div>
                  <Badge variant="primary" className="capitalize">
                    {member.role}
                  </Badge>
                </div>

                <div className="pt-3 border-t border-sand-200 flex items-center justify-between">
                  <Badge variant={member.isActive ? 'success' : 'neutral'}>
                    {member.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleActive(member)}
                  >
                    {member.isActive ? (
                      <>
                        <UserX size={14} /> Deactivate
                      </>
                    ) : (
                      <>
                        <UserCheck size={14} /> Activate
                      </>
                    )}
                  </Button>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Staff Account"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="staff-form" loading={saving}>
              Create Account
            </Button>
          </>
        }
      >
        <form id="staff-form" onSubmit={handleCreate} className="flex flex-col gap-4">
          {error && (
            <div className="p-3 rounded-xl bg-crimson-50 text-xs font-semibold text-crimson-600">
              {error}
            </div>
          )}
          <Input
            label="Full Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            required
          />
          <Input
            label="Password (min 6 chars)"
            type="password"
            minLength={6}
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            required
          />
          <Select
            label="Role"
            value={form.role}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
            options={[
              { value: 'waiter', label: 'Waiter' },
              { value: 'kitchen', label: 'Kitchen Staff' },
              { value: 'admin', label: 'Admin' },
            ]}
          />
        </form>
      </Modal>
    </div>
  );
}

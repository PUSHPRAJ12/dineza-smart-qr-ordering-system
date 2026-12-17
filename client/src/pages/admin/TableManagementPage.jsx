import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import QRCode from 'qrcode';
import { Copy, Download, ExternalLink, Pencil, Plus, QrCode, Trash2 } from 'lucide-react';
import { Badge, Button, Card, CardBody, Input, Loader, Modal, Select } from '../../components';
import { showToast } from '../../redux/slices/uiSlice';
import { authService } from '../../services/authService';
import { fetchHealthStatus } from '../../services/healthService';
import { tableService } from '../../services/tableService';

const emptyTable = { tableNumber: '', seats: 4, area: 'Main Hall', status: 'active', assignedWaiterId: '' };

const getDefaultBaseUrl = (network) => {
  if (import.meta.env.VITE_PUBLIC_URL) {
    return import.meta.env.VITE_PUBLIC_URL;
  }
  if (network?.publicUrl) {
    return network.publicUrl;
  }
  const { protocol, hostname, port, origin } = window.location;
  if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
    return origin;
  }
  if (network?.lanIp && network.lanIp !== 'localhost') {
    const activePort = port || network.port || '5000';
    return `${protocol}//${network.lanIp}:${activePort}`;
  }
  return origin;
};

export default function TableManagementPage() {
  const dispatch = useDispatch();
  const [tables, setTables] = useState([]);
  const [waiters, setWaiters] = useState([]);
  const [networkInfo, setNetworkInfo] = useState(null);
  const [qrBaseUrl, setQrBaseUrl] = useState(() => getDefaultBaseUrl());
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyTable);
  const [qrModal, setQrModal] = useState({ open: false, table: null });

  const buildTableUrl = (table, base = qrBaseUrl) =>
    `${base.replace(/\/$/, '')}/table/${encodeURIComponent(String(table.tableNumber).toUpperCase())}?token=${encodeURIComponent(table.qrToken || '')}`;

  const attachQrImages = async (list, base = qrBaseUrl) => {
    return Promise.all(
      list.map(async (table) => {
        try {
          const qrCodeDataUrl = await QRCode.toDataURL(buildTableUrl(table, base), {
            width: 360,
            margin: 2,
            errorCorrectionLevel: 'M',
            color: { dark: '#000000', light: '#FFFFFF' },
          });
          return { ...table, qrCodeDataUrl };
        } catch {
          return table;
        }
      })
    );
  };

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const [res, waiterRes, healthRes] = await Promise.all([
          tableService.list(),
          authService.listStaff('waiter').catch(() => ({ data: [] })),
          fetchHealthStatus().catch(() => ({ data: null })),
        ]);
        const net = healthRes?.data?.network || null;
        const resolvedBase = getDefaultBaseUrl(net);
        const withQr = await attachQrImages(res.data || [], resolvedBase);
        if (mounted) {
          setNetworkInfo(net);
          setQrBaseUrl(resolvedBase);
          setTables(withQr);
          setWaiters(waiterRes.data || []);
        }
      } catch {
        if (mounted) dispatch(showToast('Could not load tables from MongoDB', 'info'));
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const handleBaseUrlChange = async (nextBase) => {
    setQrBaseUrl(nextBase);
    const updated = await attachQrImages(tables, nextBase);
    setTables(updated);
    if (qrModal.open && qrModal.table) {
      const match = updated.find((t) => t._id === qrModal.table._id);
      if (match) setQrModal({ open: true, table: match });
    }
  };

  const toggleTableStatus = async (table) => {
    const nextStatus = table.status === 'active' ? 'inactive' : 'active';
    setTables((prev) =>
      prev.map((t) => (t._id === table._id ? { ...t, status: nextStatus } : t))
    );
    try {
      await tableService.update(table._id, { status: nextStatus });
      dispatch(showToast(`Table ${table.tableNumber} marked ${nextStatus}`));
    } catch {
      dispatch(showToast('Failed to update table status', 'info'));
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyTable);
    setModalOpen(true);
  };

  const openEdit = (table) => {
    setEditing(table);
    setForm({
      tableNumber: table.tableNumber || '',
      seats: table.seats ?? 4,
      area: table.area || 'Main Hall',
      status: table.status || 'active',
      assignedWaiterId: table.assignedWaiterId?._id || table.assignedWaiterId || '',
    });
    setModalOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.tableNumber.trim()) return;
    const code = form.tableNumber.trim().toUpperCase();
    const payload = {
      tableNumber: code,
      seats: Number(form.seats) || 2,
      area: form.area,
      status: form.status,
      assignedWaiterId: form.assignedWaiterId || null,
    };

    try {
      if (editing) {
        const res = await tableService.update(editing._id, payload);
        const [withQr] = await attachQrImages([res.data], qrBaseUrl);
        setTables((prev) => prev.map((t) => (t._id === editing._id ? withQr : t)));
        dispatch(showToast(`Table ${code} updated`));
      } else {
        const res = await tableService.create(payload);
        const [withQr] = await attachQrImages([res.data], qrBaseUrl);
        setTables((prev) => [...prev, withQr]);
        dispatch(showToast(`Table ${code} & QR saved to MongoDB`));
      }
      setModalOpen(false);
    } catch {
      dispatch(showToast('Failed to save table', 'info'));
    }
  };

  const copyLink = async (table) => {
    const url = buildTableUrl(table);
    try {
      await navigator.clipboard.writeText(url);
      dispatch(showToast(`Copied link for Table ${table.tableNumber}`));
    } catch {
      window.prompt('Copy table link:', url);
    }
  };

  const downloadQr = (table) => {
    if (!table.qrCodeDataUrl) return;
    const a = document.createElement('a');
    a.href = table.qrCodeDataUrl;
    a.download = `dineza-${table.tableNumber}.png`;
    a.click();
    dispatch(showToast(`Downloaded QR for Table ${table.tableNumber}`));
  };

  const activeTablesCount = tables.filter((t) => t.status === 'active').length;

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900">
              Tables &amp; QR Codes
            </h1>
            <Badge variant="success">
              {activeTablesCount}/{tables.length} Active
            </Badge>
          </div>
          <p className="text-sm text-espresso-600 mt-1">
            Toggle tables Active/Inactive, generate QR standees, and download PNGs.
          </p>
        </div>

        <Button onClick={openCreate}>
          <Plus size={16} /> Add Table
        </Button>
      </div>

      <Card>
        <CardBody className="p-4 flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="flex-1">
              <Input
                label="Mobile QR Base URL (Auto-synced from Server Tunnel / Wi-Fi LAN)"
                value={qrBaseUrl}
                onChange={(e) => handleBaseUrlChange(e.target.value)}
                hint={
                  /^https?:\/\/(localhost|127\.0\.0\.1)/i.test(qrBaseUrl)
                    ? "Warning: Phones cannot open 'localhost'. Switch to the Live HTTPS Tunnel or Wi-Fi LAN IP button."
                    : 'QR codes automatically encode this URL so any phone camera opens your table menu directly.'
                }
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {networkInfo?.publicUrl && (
                <Button
                  size="sm"
                  variant={qrBaseUrl === networkInfo.publicUrl ? 'primary' : 'outline'}
                  onClick={() => handleBaseUrlChange(networkInfo.publicUrl)}
                >
                  HTTPS Tunnel (Any Network)
                </Button>
              )}
              {networkInfo?.lanIp && networkInfo.lanIp !== 'localhost' && (
                <Button
                  size="sm"
                  variant={
                    qrBaseUrl.includes(networkInfo.lanIp) ? 'primary' : 'outline'
                  }
                  onClick={() =>
                    handleBaseUrlChange(
                      `http://${networkInfo.lanIp}:${window.location.port || networkInfo.port || '5000'}`
                    )
                  }
                >
                  Wi-Fi LAN ({networkInfo.lanIp})
                </Button>
              )}
            </div>
          </div>
        </CardBody>
      </Card>

      {loading ? (
        <Loader label="Loading tables & generating QR codes..." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5 items-stretch">
          {tables.map((table) => {
            const link = buildTableUrl(table);
            const isActive = table.status === 'active';
            return (
              <Card
                key={table._id}
                interactive
                className={`h-full flex flex-col ${!isActive ? 'opacity-75' : ''}`}
              >
                <CardBody className="flex-1 flex flex-col gap-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-2xl font-heading font-extrabold grid place-items-center shrink-0 ${
                          isActive
                            ? 'bg-brand-50 text-brand-600'
                            : 'bg-cream-100 text-espresso-600'
                        }`}
                      >
                        {table.tableNumber}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-extrabold text-espresso-900 truncate">
                          Table {table.tableNumber}
                        </h3>
                        <p className="text-xs text-espresso-600 truncate">
                          {table.seats} seats &bull; {table.area}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleTableStatus(table)}
                      className="inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                      title="Toggle Active / Inactive"
                    >
                      <span
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                          isActive ? 'bg-basil-600 justify-end' : 'bg-sand-300 justify-start'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          isActive ? 'text-basil-600' : 'text-espresso-600'
                        }`}
                      >
                        {isActive ? 'Active' : 'Inactive'}
                      </span>
                    </button>
                  </div>

                  <div className="p-4 rounded-2xl bg-cream-50 border border-sand-200 flex flex-col items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setQrModal({ open: true, table })}
                      className="w-36 h-36 rounded-2xl bg-white border border-sand-200 grid place-items-center text-espresso-900 shrink-0 cursor-pointer hover:border-brand-500 hover:shadow-sm transition-all overflow-hidden p-2"
                      title="Tap to Enlarge QR"
                    >
                      {table.qrCodeDataUrl ? (
                        <img
                          src={table.qrCodeDataUrl}
                          alt={`QR ${table.tableNumber}`}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <QrCode size={48} />
                      )}
                    </button>
                    <div className="w-full text-center">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-espresso-400">
                        Customer QR Route
                      </div>
                      <p className="text-xs text-espresso-600 truncate mt-0.5" title={link}>
                        {link}
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto pt-3 border-t border-sand-200 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => downloadQr(table)}
                        disabled={!table.qrCodeDataUrl}
                      >
                        <Download size={13} /> PNG
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => copyLink(table)}>
                        <Copy size={13} /> Copy
                      </Button>
                      <a
                        href={link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-sand-300 text-xs font-semibold text-espresso-900 hover:bg-cream-100"
                      >
                        <ExternalLink size={13} /> Open
                      </a>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="outline" size="sm" onClick={() => openEdit(table)} aria-label={`Edit ${table.tableNumber}`}>
                        <Pencil size={13} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-crimson-600"
                        aria-label={`Delete ${table.tableNumber}`}
                        onClick={async () => {
                          try {
                            await tableService.remove(table._id);
                            setTables((prev) => prev.filter((t) => t._id !== table._id));
                            dispatch(showToast(`Removed Table ${table.tableNumber}`, 'info'));
                          } catch {
                            dispatch(showToast('Could not delete table', 'info'));
                          }
                        }}
                      >
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Table' : 'Add Table'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="table-form">
              {editing ? 'Save Changes' : 'Create Table'}
            </Button>
          </>
        }
      >
        <form id="table-form" onSubmit={submit} className="flex flex-col gap-4">
          <Input
            label="Table Number"
            placeholder="e.g., T-08"
            value={form.tableNumber}
            onChange={(e) => setForm((f) => ({ ...f, tableNumber: e.target.value }))}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Seats"
              type="number"
              min="1"
              value={form.seats}
              onChange={(e) => setForm((f) => ({ ...f, seats: e.target.value }))}
            />
            <Input
              label="Area"
              value={form.area}
              onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))}
            />
          </div>
          <Select
            label="Status"
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            options={[
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ]}
          />
          <Select
            label="Assigned Waiter"
            value={form.assignedWaiterId}
            onChange={(e) => setForm((f) => ({ ...f, assignedWaiterId: e.target.value }))}
            options={[
              { value: '', label: 'Unassigned' },
              ...waiters.map((w) => ({ value: w._id, label: w.name })),
            ]}
          />
        </form>
      </Modal>

      <Modal
        isOpen={qrModal.open}
        onClose={() => setQrModal({ open: false, table: null })}
        title={qrModal.table ? `Table ${qrModal.table.tableNumber} QR Code` : 'QR Code'}
        footer={
          qrModal.table && (
            <>
              <Button variant="outline" onClick={() => downloadQr(qrModal.table)}>
                <Download size={15} /> Download PNG
              </Button>
              <Button onClick={() => copyLink(qrModal.table)}>
                <Copy size={15} /> Copy Link
              </Button>
            </>
          )
        }
      >
        {qrModal.table && (
          <div className="text-center flex flex-col items-center gap-3">
            <div className="p-4 rounded-2xl border border-sand-200 bg-cream-50">
              {qrModal.table.qrCodeDataUrl ? (
                <img
                  src={qrModal.table.qrCodeDataUrl}
                  alt={`QR for Table ${qrModal.table.tableNumber}`}
                  className="w-56 h-56 object-contain"
                />
              ) : (
                <QrCode size={140} className="text-espresso-900" />
              )}
            </div>
            <p className="font-bold text-espresso-900">
              Scan to order at Table {qrModal.table.tableNumber}
            </p>
            <p className="text-xs text-espresso-600 break-all bg-cream-100 px-3 py-2 rounded-xl w-full">
              {buildTableUrl(qrModal.table)}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}

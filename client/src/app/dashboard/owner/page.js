'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  Building2,
  CalendarClock,
  Check,
  Edit3,
  Eye,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '@/lib/api';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  AMENITIES_LIST,
  BHK_OPTIONS,
  FURNISHING_OPTIONS,
  GENDER_OPTIONS,
  INDORE_AREAS,
  PROPERTY_TYPES,
  formatINR,
} from '@/lib/constants';
import ImageWithFallback from '@/components/listings/ImageWithFallback';

const LocationPickerMap = dynamic(
  () => import('@/components/listings/LocationPickerMap'),
  { ssr: false }
);

const INITIAL_FORM = {
  title: '',
  description: '',
  propertyType: 'Flat',
  bhk: '1 BHK',
  rent: 10000,
  deposit: 15000,
  maintenance: 500,
  electricityIncluded: false,
  brokerage: 0,
  furnishing: 'Furnished',
  genderAllowed: 'Any',
  area: 'Park Road',
  address: '',
  location: { lat: 22.7244, lng: 75.8719 },
  amenities: ['WiFi', 'Water Purifier'],
  imagesText:
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80',
};

export default function OwnerDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [listings, setListings] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      const [listRes, visitRes] = await Promise.all([
        api.get('/listings/mine'),
        api.get('/visits/owner'),
      ]);
      setListings(listRes.data.listings || []);
      setVisits(visitRes.data.visits || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user || !['owner', 'admin'].includes(user.role)) {
      setLoading(false);
      return;
    }
    fetchData();
  }, [user, authLoading]);

  const openCreate = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title,
      description: item.description,
      propertyType: item.propertyType,
      bhk: item.bhk || '1 BHK',
      rent: item.rent,
      deposit: item.deposit || 0,
      maintenance: item.maintenance || 0,
      electricityIncluded: Boolean(item.electricityIncluded),
      brokerage: item.brokerage || 0,
      furnishing: item.furnishing,
      genderAllowed: item.genderAllowed || 'Any',
      area: item.area,
      address: item.address,
      location: item.location || { lat: 22.7244, lng: 75.8719 },
      amenities: item.amenities || [],
      imagesText: (item.images || []).join('\n'),
    });
    setFormOpen(true);
  };

  const toggleAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleSaveListing = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        rent: Number(form.rent),
        deposit: Number(form.deposit),
        maintenance: Number(form.maintenance),
        brokerage: Number(form.brokerage || 0),
        images: form.imagesText
          .split(/\n|,/)
          .map((u) => u.trim())
          .filter(Boolean),
      };
      delete payload.imagesText;

      if (editingId) {
        const { data } = await api.put(`/listings/${editingId}`, payload);
        setListings((prev) => prev.map((l) => (l._id === editingId ? data.listing : l)));
        toast.success('Listing updated!');
      } else {
        const { data } = await api.post('/listings', payload);
        setListings((prev) => [data.listing, ...prev]);
        toast.success('Listing published!');
      }
      setFormOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/listings/${id}`);
      setListings((prev) => prev.filter((l) => l._id !== id));
      toast.success('Listing removed');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleVisitStatus = async (visitId, status) => {
    try {
      const { data } = await api.patch(`/visits/${visitId}`, { status });
      setVisits((prev) => prev.map((v) => (v._id === visitId ? data.visit : v)));
      toast.success(`Visit marked as ${status}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (!authLoading && (!user || !['owner', 'admin'].includes(user.role))) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold">Owner access required</h1>
        <p className="mt-2 text-sm text-slate-500">
          Log in with an Owner account (e.g. owner1@rentindore.com / Owner@123) to manage listings.
        </p>
        <Link href="/login" className="mt-4 inline-block rounded-xl bg-[#0F5257] px-6 py-2.5 text-sm font-bold text-white">
          Sign In as Owner
        </Link>
      </div>
    );
  }

  const totalViews = listings.reduce((sum, l) => sum + (l.views || 0), 0);
  const pendingVisits = visits.filter((v) => v.status === 'pending').length;
  const previewImages = form.imagesText
    .split(/\n|,/)
    .map((u) => u.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6]">
            Owner Portal
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0B2545] dark:text-white sm:text-3xl">
            Manage Your Properties
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F5257] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#0B3E42] dark:bg-[#14B8A6] dark:text-[#07141A]"
        >
          <Plus className="h-4 w-4" />
          Add New Listing
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Total Properties', value: listings.length, icon: Building2 },
          { label: 'Total Listing Views', value: totalViews, icon: Eye },
          { label: 'Pending Visit Requests', value: pendingVisits, icon: CalendarClock },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-[#0D2029]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0F5257]/10 text-[#0F5257] dark:bg-[#14B8A6]/15 dark:text-[#2DD4BF]">
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-[#0B2545] dark:text-white">
                  {stat.value}
                </div>
                <div className="text-xs font-semibold text-slate-500">{stat.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Form Drawer */}
      {formOpen && (
        <div className="rounded-2xl border border-[#14B8A6]/40 bg-white p-6 shadow-soft dark:border-slate-700 dark:bg-[#0D2029]">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <h2 className="text-lg font-extrabold text-[#0B2545] dark:text-white">
              {editingId ? 'Edit Property Listing' : 'Publish New Property Listing'}
            </h2>
            <button type="button" onClick={() => setFormOpen(false)}>
              <X className="h-5 w-5 text-slate-400" />
            </button>
          </div>

          <form onSubmit={handleSaveListing} className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold">Property Title</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., SGSITS Walkable Scholars 1BHK"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#07141A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold">Property Type</label>
              <select
                value={form.propertyType}
                onChange={(e) => setForm({ ...form, propertyType: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#07141A]"
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold">BHK / Sharing</label>
              <select
                value={form.bhk}
                onChange={(e) => setForm({ ...form, bhk: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#07141A]"
              >
                {BHK_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold">Monthly Rent (₹)</label>
              <input
                type="number"
                required
                min={1000}
                value={form.rent}
                onChange={(e) => setForm({ ...form, rent: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#07141A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold">Security Deposit (₹)</label>
              <input
                type="number"
                min={0}
                value={form.deposit}
                onChange={(e) => setForm({ ...form, deposit: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#07141A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold">Monthly Maintenance (₹)</label>
              <input
                type="number"
                min={0}
                value={form.maintenance}
                onChange={(e) => setForm({ ...form, maintenance: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#07141A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold">Furnishing</label>
              <select
                value={form.furnishing}
                onChange={(e) => setForm({ ...form, furnishing: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#07141A]"
              >
                {FURNISHING_OPTIONS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold">Area / Locality</label>
              <select
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#07141A]"
              >
                {INDORE_AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold">Gender Allowed</label>
              <select
                value={form.genderAllowed}
                onChange={(e) => setForm({ ...form, genderAllowed: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#07141A]"
              >
                {GENDER_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold">Full Street Address</label>
              <input
                type="text"
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="e.g., 14 Park Road, Near SGSITS Main Gate, Indore"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#07141A]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold">Description</label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Highlight nearby landmarks, room ventilation, water supply, and rules..."
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#07141A]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={form.electricityIncluded}
                  onChange={(e) => setForm({ ...form, electricityIncluded: e.target.checked })}
                  className="h-4 w-4 accent-[#0F5257]"
                />
                Electricity Bill Included in Rent
              </label>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold">Amenities</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {AMENITIES_LIST.map((amenity) => {
                  const active = form.amenities.includes(amenity);
                  return (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => toggleAmenity(amenity)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        active
                          ? 'bg-[#0F5257] text-white dark:bg-[#14B8A6] dark:text-[#07141A]'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {amenity}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold">
                Click Map to Pin Exact Coordinates ({form.location.lat}, {form.location.lng})
              </label>
              <div className="mt-2">
                <LocationPickerMap
                  lat={form.location.lat}
                  lng={form.location.lng}
                  onChange={(loc) => setForm({ ...form, location: loc })}
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold">Image URLs (one per line)</label>
              <textarea
                rows={3}
                value={form.imagesText}
                onChange={(e) => setForm({ ...form, imagesText: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono dark:border-slate-700 dark:bg-[#07141A]"
              />
              {previewImages.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {previewImages.slice(0, 4).map((url, idx) => (
                    <div key={idx} className="h-16 w-24 overflow-hidden rounded-lg border border-slate-200">
                      <ImageWithFallback src={url} alt={`Preview ${idx + 1}`} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 md:col-span-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#0F5257] px-5 py-2 text-xs font-extrabold text-white dark:bg-[#14B8A6] dark:text-[#07141A]"
              >
                {saving ? 'Saving...' : editingId ? 'Update Listing' : 'Publish Listing'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Owner's Listings */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#0D2029]">
        <h2 className="text-lg font-extrabold text-[#0B2545] dark:text-white">
          My Published Listings ({listings.length})
        </h2>
        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {loading ? (
            <p className="py-6 text-sm text-slate-500">Loading your properties...</p>
          ) : listings.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">No properties yet. Click &ldquo;Add New Listing&rdquo; above.</p>
          ) : (
            listings.map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3.5">
                  <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl">
                    <ImageWithFallback src={item.images?.[0]} alt={item.title} />
                  </div>
                  <div>
                    <Link
                      href={`/listings/${item._id}`}
                      className="text-sm font-extrabold text-[#0B2545] hover:text-[#14B8A6] dark:text-white"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {item.area} · {formatINR(item.rent)}/mo · {item.views || 0} views ·{' '}
                      <span className={item.verified ? 'font-bold text-emerald-600' : 'text-amber-600'}>
                        {item.verified ? 'Verified' : 'Pending Verification'}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-[#0B2545] hover:border-[#14B8A6] dark:border-slate-700 dark:text-white"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item._id)}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 dark:bg-rose-950/40 dark:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Incoming Visit Requests */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-[#0D2029]">
        <h2 className="text-lg font-extrabold text-[#0B2545] dark:text-white">
          Incoming Visit Requests ({visits.length})
        </h2>
        <div className="mt-4 space-y-3">
          {visits.length === 0 ? (
            <p className="text-sm text-slate-500">No incoming visit requests yet.</p>
          ) : (
            visits.map((v) => (
              <div
                key={v._id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-100 bg-[#F4F9F9] p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#07141A]"
              >
                <div>
                  <div className="text-sm font-extrabold text-[#0B2545] dark:text-white">
                    {v.seeker?.name || 'Seeker'} wants to visit {v.listing?.title}
                  </div>
                  <div className="text-xs text-slate-500">
                    Date: {new Date(v.preferredDate).toLocaleDateString('en-IN')} · Phone:{' '}
                    {v.seeker?.phone || 'N/A'}
                  </div>
                  {v.message && (
                    <p className="mt-1 text-xs italic text-slate-600 dark:text-slate-300">
                      &ldquo;{v.message}&rdquo;
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {v.status === 'pending' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleVisitStatus(v._id, 'accepted')}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVisitStatus(v._id, 'rejected')}
                        className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </>
                  ) : (
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-extrabold uppercase ${
                        v.status === 'accepted'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {v.status}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

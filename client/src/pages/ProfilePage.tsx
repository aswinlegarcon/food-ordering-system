import { FormEvent, useEffect, useState } from "react";
import api from "../services/api";
import { Address } from "../types";

interface Profile {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
}

const ProfilePage = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [newAddress, setNewAddress] = useState({
    label: "Home",
    addressLine: "",
    city: "",
    state: "",
    postalCode: "",
    isDefault: false
  });

  const loadData = async () => {
    const [profileRes, addressesRes] = await Promise.all([
      api.get<Profile>("/users/profile"),
      api.get<Address[]>("/users/addresses")
    ]);
    setProfile(profileRes.data);
    setAddresses(addressesRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) {
      return;
    }
    await api.put("/users/profile", { name: profile.name, phone: profile.phone });
    await loadData();
  };

  const addAddress = async (e: FormEvent) => {
    e.preventDefault();
    await api.post("/users/addresses", newAddress);
    setNewAddress({
      label: "Home",
      addressLine: "",
      city: "",
      state: "",
      postalCode: "",
      isDefault: false
    });
    await loadData();
  };

  if (!profile) {
    return <main className="page">Loading profile...</main>;
  }

  return (
    <main className="page">
      <section className="panel">
        <h2>User Profile</h2>
        <form className="stack-form" onSubmit={updateProfile}>
          <input
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            placeholder="Name"
          />
          <input value={profile.email} disabled />
          <input
            value={profile.phone || ""}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            placeholder="Phone"
          />
          <button type="submit" className="btn-primary">Update Profile</button>
        </form>
      </section>

      <section className="panel">
        <h3>Saved Addresses</h3>
        <div className="order-list">
          {addresses.map((address) => (
            <article className="order-item" key={address.id}>
              <p>{address.label}</p>
              <p>{address.address_line}</p>
              <p>{address.city}, {address.state} - {address.postal_code}</p>
              {address.is_default === 1 && <p className="chip">Default</p>}
            </article>
          ))}
        </div>

        <h4>Add Address</h4>
        <form className="stack-form" onSubmit={addAddress}>
          <input
            placeholder="Label"
            value={newAddress.label}
            onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
          />
          <input
            placeholder="Address Line"
            value={newAddress.addressLine}
            onChange={(e) => setNewAddress({ ...newAddress, addressLine: e.target.value })}
          />
          <input
            placeholder="City"
            value={newAddress.city}
            onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
          />
          <input
            placeholder="State"
            value={newAddress.state}
            onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
          />
          <input
            placeholder="Postal Code"
            value={newAddress.postalCode}
            onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
          />
          <label>
            <input
              type="checkbox"
              checked={newAddress.isDefault}
              onChange={(e) => setNewAddress({ ...newAddress, isDefault: e.target.checked })}
            />
            Set as default
          </label>
          <button type="submit" className="btn-secondary">Add Address</button>
        </form>
      </section>
    </main>
  );
};

export default ProfilePage;
